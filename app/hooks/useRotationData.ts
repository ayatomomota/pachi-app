import { startTransition, useOptimistic, useState } from "react";
import { Record, Play } from "@/types";
import { rotationTooSmallMessage } from "@/lib/rotation";
import { whenPlayCreated } from "../components/play/playCreation";

// 保存中の変更（サーバーの応答を待たずに画面へ反映する）
type PendingChange =
  | { type: "add"; record: Record }
  | { type: "delete"; recordId: string };

// 保存中の記録に付ける仮の ID
const PENDING_ID = "pending";

const applyChange = (records: Record[], change: PendingChange) => {
  if (change.type === "delete") {
    return records.filter((r) => r.id !== change.recordId);
  }
  // 保存が済んで本物の記録が入っていれば、仮の記録は重ねない
  const last = records[records.length - 1];
  return last && last.total >= change.record.total
    ? records
    : [...records, change.record];
};

// 平均回転数（小数第2位まで。サーバーの計算と同じ）
const averageOf = (records: Record[]) =>
  records.length === 0
    ? 0
    : Math.round(
        (records.reduce((sum, r) => sum + r.diff, 0) / records.length) * 100
      ) / 100;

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
  const [startCount, setStartCount] = useState<number | null>(initialPlay.startCount); // 遊技開始回転数
  const [average, setAverage] = useState<number | null>(initialPlay.average); // 平均回転数
  const [error, setError] = useState<string | null>(null); // エラーメッセージ
  const [isLoadingRecords, setIsLoadingRecords] = useState<boolean>(false); // レコードのロード中かどうかの状態

  // 保存中だけ画面に反映する状態。保存に失敗すると自動で元に戻る
  const [shownRecords, applyPending] = useOptimistic(records, applyChange);
  const [isSaving, setIsSaving] = useOptimistic(false);

  // レコードを追加するハンドラ
  const handleAdd = async () => {
    setError(null); // エラーをリセット
    // 入力値のバリデーション
    if (startCount === null || inputTotal === "") {
      setError("遊戯開始回転数と累計回転数を入力してください");
      return;
    }

    // 累計回転数は前回（最初の記録では遊戯開始回転数）より大きい必要がある
    const prevTotal =
      records.length === 0 ? startCount : records[records.length - 1].total;
    if (inputTotal <= prevTotal) {
      setError(rotationTooSmallMessage(prevTotal, records.length > 0));
      return;
    }

    // 応答を待たずに画面へ反映する
    const total = Math.trunc(inputTotal);
    setIsSaving(true);
    applyPending({
      type: "add",
      record: { id: PENDING_ID, total, diff: total - prevTotal, playId },
    });

    // 新しいレコードをDBに追加（遊戯開始回転数の変更と平均回転数の保存もサーバー側でまとめて行う）
    // keepalive: 保存中に画面を離れても送信を続ける
    await whenPlayCreated(playId);
    const res = await fetch("/api/records", {
      method: "POST",
      keepalive: true,
      body: JSON.stringify({
        totalRotation: Number(inputTotal),
        playId: playId,
        startCount: play.startCount !== startCount ? startCount : undefined,
      }),
    }).catch(() => null);

    if (!res?.ok) {
      // 入力内容の問題（400）はサーバーのメッセージをそのまま表示する
      const message =
        res?.status === 400
          ? await res.text()
          : "保存に失敗しました。もう一度お試しください。";
      startTransition(() => setError(message));
      return;
    }

    const { record, average: newAverage } = await res.json();
    startTransition(() => {
      setPlay((prev) => ({ ...prev, startCount }));
      setRecords([...records, record]); // stateを更新
      setInputTotal((current) => (current === inputTotal ? "" : current)); // 保存中に次の値が入力されていなければクリア
      setAverage(newAverage); // 平均回転数を更新
    });
  };

  // 指定したレコードを削除するハンドラ
  const handleDelete = async (recordId: string) => {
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
    startTransition(() => {
      setRecords(records.filter((r) => r.id !== recordId)); // stateを更新
      setAverage(newAverage); // 平均回転数を更新
    });
  };

  // 一番下のレコードを削除するハンドラ
  const handleDeleteLast = async () => {
    if (records.length === 0) return; // レコードがない場合は何もしない
    const lastRecordId = records[records.length - 1].id;
    await handleDelete(lastRecordId); // 最後のレコードを削除
  };

  // カスタムフックが提供する値
  return {
    records: shownRecords, // 全ての遊技記録（保存中の変更を含む）
    isSaving, // 記録の追加・削除を保存中かどうか
    play, // 現在のプレイ情報
    inputTotal, // 累計回転数の入力値
    setInputTotal, // 累計回転数入力値を設定する関数
    startCount, // 遊戯開始回転数
    setStartCount, // 遊技開始回転数を設定する関数
    average: isSaving ? averageOf(shownRecords) : average, // 平均回転数
    error, // エラーメッセージ
    isLoadingRecords, // レコードがロード中かどうかの状態
    handleAdd, // レコード追加ハンドラ
    handleDeleteLast, // 一番下のレコード削除ハンドラ
  };
};
