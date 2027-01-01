import { startTransition, useOptimistic, useState } from "react";
import type { RecordSource } from "@prisma/client";
import { Record, Play } from "@/types";
import {
  isValidRestart,
  restartInvalidMessage,
  rotationTooSmallMessage,
  USUAL_DIFF_MAX,
} from "@/lib/rotation";
import { whenPlayCreated } from "../components/play/playCreation";
import { setPlayEdit } from "../components/play/playEdits";
import { usePlayAutosave } from "./usePlayAutosave";

// 保存中の変更（サーバーの応答を待たずに画面へ反映する）
type PendingChange =
  | { type: "add"; record: Record; savedCount: number } // savedCount: 追加する前の件数
  | { type: "delete"; recordId: string };

// 保存中の記録に付ける仮の ID
const PENDING_ID = "pending";

const applyChange = (records: Record[], change: PendingChange) => {
  if (change.type === "delete") {
    return records.filter((r) => r.id !== change.recordId);
  }
  // 保存が済んで本物の記録が入っていれば、仮の記録は重ねない
  return records.length > change.savedCount
    ? records
    : [...records, change.record];
};

// 平均回転数（小数第2位まで。サーバーの計算と同じ）
const averageOf = (records: Record[]) => {
  const diffs = records.flatMap((r) => r.diff ?? []); // 大当たり後の再開は含めない
  if (diffs.length === 0) return 0;
  const sum = diffs.reduce((total, diff) => total + diff, 0);
  return Math.round((sum / diffs.length) * 100) / 100;
};

// RotationTableコンポーネントのロジックを管理するカスタムフック
export const useRotationData = (
  playId: string,
  initialPlay: Play,
  initialRecords: Record[]
) => {
  // 状態変数
  const [records, setRecords] = useState<Record[]>(initialRecords); // 遊技記録のリスト
  const [play, setPlay] = useState<Play>(initialPlay); // 現在のプレイ情報
  const [inputTotal, setInputTotal] = useState<number | "">(""); // 累計回転数入力値
  const startSave = usePlayAutosave(playId, { startCount: initialPlay.startCount });
  const [startCount, setStartCount] = useState<number | null>(startSave.initial.startCount); // 遊技開始回転数
  // 何で打った分を追加するか。最後の記録から引き継ぐ
  const [source, setSource] = useState<RecordSource>(
    initialRecords.findLast((r) => r.diff !== null)?.source ?? "CASH"
  );
  const [average, setAverage] = useState<number | null>(initialPlay.average); // 平均回転数
  const [error, setError] = useState<string | null>(null); // エラーメッセージ
  const [deleted, setDeleted] = useState<Record[]>([]); // この画面で削除した記録（元に戻せるもの。最後が直前の分）
  const [confirming, setConfirming] = useState<{ total: number; diff: number } | null>(null); // 打ち間違いかどうかの確認中

  // 保存中だけ画面に反映する状態。保存に失敗すると自動で元に戻る
  const [shownRecords, applyPending] = useOptimistic(records, applyChange);
  const [isSaving, setIsSaving] = useOptimistic(false);

  const last = records.at(-1);
  const prevTotal = last?.total ?? startCount; // 次の回転数を計算する起点

  // 遊技開始回転数を変える。入力が止まると自動で保存する（保存できない値の間は保存しない）
  const changeStartCount = (value: number | null) => {
    setStartCount(value);
    if (value !== null && !isValidRestart(value)) return startSave.cancel();
    startSave.update({ startCount: value });
  };

  // 応答を待たずに画面へ反映してから、記録を DB に追加する。成功したかどうかを返す
  // （遊技開始回転数の変更と平均回転数の保存もサーバー側でまとめて行う）
  const saveRecord = async (
    total: number,
    diff: number | null,
    usedSource: RecordSource = source
  ) => {
    setIsSaving(true);
    applyPending({
      type: "add",
      record: { id: PENDING_ID, total, diff, playId, source: usedSource },
      savedCount: records.length,
    });

    // keepalive: 保存中に画面を離れても送信を続ける
    await whenPlayCreated(playId);
    const res = await fetch("/api/records", {
      method: "POST",
      keepalive: true,
      body: JSON.stringify({
        totalRotation: total,
        playId,
        restart: diff === null ? true : undefined,
        source: usedSource,
        startCount:
          startCount !== null && play.startCount !== startCount
            ? startCount
            : undefined,
      }),
    }).catch(() => null);

    if (!res?.ok) {
      // 入力内容の問題（400）はサーバーのメッセージをそのまま表示する
      const message =
        res?.status === 400
          ? await res.text()
          : "保存に失敗しました。もう一度お試しください。";
      startTransition(() => setError(message));
      return false;
    }

    const { record, average: newAverage } = await res.json();
    setPlayEdit(playId, { average: newAverage }); // 一覧にも反映する
    startTransition(() => {
      setPlay((prev) => ({ ...prev, startCount }));
      setRecords([...records, record]); // stateを更新
      setAverage(newAverage); // 平均回転数を更新
    });
    return true;
  };

  // レコードを追加するハンドラ
  const handleAdd = async () => {
    setError(null); // エラーをリセット
    // 入力値のバリデーション
    if (prevTotal === null || inputTotal === "") {
      setError(
        prevTotal === null
          ? "遊技開始回転数と累計回転数を入力してください"
          : "累計回転数を入力してください"
      );
      return;
    }

    // 累計回転数は起点（前回、大当たり後、遊技開始時の回転数）より大きい必要がある
    if (inputTotal <= prevTotal) {
      setError(rotationTooSmallMessage(prevTotal, last));
      return;
    }

    const total = Math.trunc(inputTotal);
    const diff = total - prevTotal;
    if (diff > USUAL_DIFF_MAX) {
      setConfirming({ total, diff });
      return;
    }
    await addRecord(total, diff);
  };

  // 新しい記録を追加する。追加すると、削除した記録は元に戻せなくなる
  const addRecord = async (total: number, diff: number | null) => {
    const ok = await saveRecord(total, diff);
    if (ok) {
      startTransition(() => {
        setInputTotal((current) => (current === inputTotal ? "" : current)); // 保存中に次の値が入力されていなければクリア
        setDeleted([]);
      });
    }
    return ok;
  };

  // 確認した回転数で、そのまま追加する
  const handleConfirm = async () => {
    if (!confirming) return;
    await addRecord(confirming.total, confirming.diff);
  };

  // 大当たり後の回転数から記録を続けるハンドラ
  const handleRestart = async (total: number | "") => {
    setError(null);
    if (!isValidRestart(total)) {
      setError(restartInvalidMessage);
      return false;
    }
    return addRecord(total, null);
  };

  // 指定したレコードを削除するハンドラ
  const handleDelete = async (record: Record) => {
    const recordId = record.id;
    setError(null); // エラーをリセット
    setIsSaving(true);
    applyPending({ type: "delete", recordId });

    const res = await fetch("/api/records", {
      method: "DELETE",
      keepalive: true,
      body: JSON.stringify({ recordId }),
    }).catch(() => null);

    if (!res?.ok) {
      startTransition(() =>
        setError("削除に失敗しました。もう一度お試しください。")
      );
      return;
    }

    const { average: newAverage } = await res.json();
    setPlayEdit(playId, { average: newAverage }); // 一覧にも反映する
    startTransition(() => {
      setRecords(records.filter((r) => r.id !== recordId)); // stateを更新
      setDeleted((prev) => [...prev, record]);
      setAverage(newAverage); // 平均回転数を更新
    });
  };

  // 一番下のレコードを削除するハンドラ
  const handleDeleteLast = async () => {
    if (records.length === 0) return; // レコードがない場合は何もしない
    await handleDelete(records[records.length - 1]); // 最後のレコードを削除
  };

  // 直前に削除した記録を、同じ内容でもう一度追加する
  const handleUndo = async () => {
    const record = deleted.at(-1);
    if (!record) return;
    setError(null);
    const diff =
      record.diff === null ? null : record.total - (prevTotal ?? record.total - record.diff);
    if (await saveRecord(record.total, diff, record.source)) {
      startTransition(() => setDeleted((prev) => prev.slice(0, -1)));
    }
  };

  // カスタムフックが提供する値
  return {
    records: shownRecords, // 全ての遊技記録（保存中の変更を含む）
    isSaving, // 記録の追加・削除を保存中かどうか
    play, // 現在のプレイ情報
    inputTotal, // 累計回転数の入力値
    setInputTotal, // 累計回転数入力値を設定する関数
    source, // 何で打った分を追加するか
    setSource,
    startCount, // 遊技開始回転数
    changeStartCount, // 遊技開始回転数を変える関数（自動で保存する）
    saveStartCount: startSave.flush, // 遊技開始回転数をすぐに保存する関数
    startCountFailed: startSave.status === "failed", // 遊技開始回転数を保存できなかったか
    confirming, // 確認中の記録（なければ null）
    cancelConfirm: () => setConfirming(null),
    handleConfirm,
    lastDeleted: deleted.at(-1), // 元に戻せる記録
    handleUndo,
    average: isSaving ? averageOf(shownRecords) : average, // 平均回転数
    error, // エラーメッセージ
    handleAdd, // レコード追加ハンドラ
    handleRestart, // 大当たり後の再開ハンドラ
    handleDeleteLast, // 一番下のレコード削除ハンドラ
  };
};
