import { useState } from "react";
import { jstDateKey } from "@/lib/date";

const fetchCsv = async () => {
  const res = await fetch("/api/export");
  // ログインが切れていると、ログイン画面の HTML が返る
  if (!res.ok || !res.headers.get("Content-Type")?.startsWith("text/csv")) {
    throw new Error("CSV を取得できませんでした");
  }
  return new File(
    [await res.blob()],
    `パチンコ記録_${jstDateKey(Date.now())}.csv`,
    { type: "text/csv" }
  );
};

const download = (file: File) => {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

// スマホでは共有の画面から保存や送信を選ぶ。
// ホーム画面のアプリでファイルを直接開くと、元の画面に戻れなくなるため
const canShare = (file: File) =>
  window.matchMedia("(pointer: coarse)").matches &&
  !!navigator.canShare?.({ files: [file] });

// 遊技の記録を CSV で保存する
export const useCsvExport = () => {
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  // 取得に時間がかかると、共有の画面は押し直さないと開けない。その間、取得したものを持っておく
  const [ready, setReady] = useState<File | null>(null);

  const save = async () => {
    setIsBusy(true);
    setMessage(null);
    try {
      const file = ready ?? (await fetchCsv());
      setReady(null);
      if (!canShare(file)) {
        download(file);
        setMessage("CSV をダウンロードしました。");
        return;
      }
      try {
        await navigator.share({ files: [file] });
      } catch (err) {
        const { name } = err as Error;
        if (name === "AbortError") return; // 共有の画面を閉じただけ
        if (name !== "NotAllowedError") throw err;
        setReady(file);
        setMessage("準備ができました。もう一度押すと、保存先を選べます。");
      }
    } catch (err) {
      console.error("CSV の保存に失敗しました:", err);
      setMessage("CSV を保存できませんでした。もう一度お試しください。");
    } finally {
      setIsBusy(false);
    }
  };

  return { save, isBusy, message };
};
