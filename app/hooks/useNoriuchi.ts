import { useCallback, useEffect, useRef, useState } from "react";
import type { NoriuchiView } from "@/lib/noriuchi";
import { send } from "../components/noriuchi/send";

// ノリ打ちの詳細の状態。操作の応答で最新の内容が届くので、画面の再取得は待たない
export const useNoriuchi = (initial: NoriuchiView) => {
  const [view, setView] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const running = useRef(false); // 操作中に届いた古い内容で上書きしないためのフラグ
  const endpoint = `/api/noriuchi/${initial.id}`;

  // 最新の内容にする（ほかの参加者の入力を反映する）
  const reload = useCallback(async () => {
    if (running.current) return;
    const { data } = await send<NoriuchiView>(endpoint);
    if (data && !running.current) setView(data);
  }, [endpoint]);

  // 記録画面や別のアプリから戻ったときに、最新の内容にする
  useEffect(() => {
    const onShow = () => {
      if (document.visibilityState === "visible") void reload();
    };
    document.addEventListener("visibilitychange", onShow);
    return () => document.removeEventListener("visibilitychange", onShow);
  }, [reload]);

  // 操作を送る。成功したら null、失敗したら理由を返す
  const request = async (path: string, method: string, body: unknown) => {
    if (running.current) return "処理中です。もう一度お試しください。";
    running.current = true;
    setIsBusy(true);
    const { data, error } = await send<NoriuchiView>(endpoint + path, method, body);
    running.current = false;
    setIsBusy(false);
    // 応答が詳細ではない操作（参加をやめる、削除）は、呼び出し側で画面を移動する
    if (data && "members" in data) setView(data);
    return error ?? null;
  };

  // 失敗を画面の上に表示する操作
  const run = async (path: string, method: string, body: unknown) => {
    setError(null);
    const message = await request(path, method, body);
    setError(message);
    if (message) void reload();
    return message === null;
  };

  return { view, error, isBusy, reload, request, run };
};
