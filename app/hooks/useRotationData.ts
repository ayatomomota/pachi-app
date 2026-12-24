import { useState } from "react";
import { Record, Play } from "@/types";
import { rotationTooSmallMessage } from "@/lib/rotation";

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

    // 新しいレコードをDBに追加（遊戯開始回転数の変更と平均回転数の保存もサーバー側でまとめて行う）
    const res = await fetch("/api/records", {
      method: "POST",
      body: JSON.stringify({
        totalRotation: Number(inputTotal),
        playId: playId,
        startCount: play.startCount !== startCount ? startCount : undefined,
      }),
    });

    if (!res.ok) {
      // 入力内容の問題（400）はサーバーのメッセージをそのまま表示する
      setError(
        res.status === 400
          ? await res.text()
          : "保存に失敗しました。もう一度お試しください。"
      );
      return;
    }

    const { record, average: newAverage } = await res.json();
    setPlay((prev) => ({ ...prev, startCount }));
    setRecords([...records, record]); // stateを更新
    setInputTotal(""); // 入力値をクリア
    setAverage(newAverage); // 平均回転数を更新
  };

  // 指定したレコードを削除するハンドラ
  const handleDelete = async (recordId: string) => {
    const res = await fetch("/api/records", {
      method: "DELETE",
      body: JSON.stringify({ recordId }),
    });

    if (!res.ok) {
      setError("削除に失敗しました。もう一度お試しください。");
      return;
    }

    const { average: newAverage } = await res.json();
    setRecords(records.filter((r) => r.id !== recordId)); // stateを更新
    setAverage(newAverage); // 平均回転数を更新
  };

  // 一番下のレコードを削除するハンドラ
  const handleDeleteLast = async () => {
    if (records.length === 0) return; // レコードがない場合は何もしない
    const lastRecordId = records[records.length - 1].id;
    await handleDelete(lastRecordId); // 最後のレコードを削除
  };

  // カスタムフックが提供する値
  return {
    records, // 全ての遊技記録
    play, // 現在のプレイ情報
    inputTotal, // 累計回転数の入力値
    setInputTotal, // 累計回転数入力値を設定する関数
    startCount, // 遊戯開始回転数
    setStartCount, // 遊技開始回転数を設定する関数
    average, // 平均回転数
    error, // エラーメッセージ
    isLoadingRecords, // レコードがロード中かどうかの状態
    handleAdd, // レコード追加ハンドラ
    handleDeleteLast, // 一番下のレコード削除ハンドラ
  };
};
