import { useCallback, useEffect, useState } from "react";
import type { PlayNoriuchi } from "@/lib/noriuchi";
import { send } from "../components/noriuchi/send";
import { whenPlayCreated } from "../components/play/playCreation";

type Response = { noriuchi: PlayNoriuchi };

// 記録とノリ打ちの関係。initial が undefined なら（新しい記録）、作成を待って取得する
export const usePlayNoriuchi = (
  playId: string,
  initial: PlayNoriuchi | undefined
) => {
  const [noriuchi, setNoriuchi] = useState<PlayNoriuchi>(initial ?? null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endpoint = `/api/play/${playId}/noriuchi`;
  const isNew = initial === undefined;

  const reload = useCallback(async () => {
    await whenPlayCreated(playId);
    const { data } = await send<Response>(endpoint);
    if (data) setNoriuchi(data.noriuchi);
  }, [playId, endpoint]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 応答が届いてから更新する
    if (isNew) void reload();
  }, [isNew, reload]);

  // ノリ打ちに含める・外す
  const toggle = async (included: boolean) => {
    if (!noriuchi) return;
    setIsSaving(true);
    const { data, error } = await send<Response>(endpoint, "PUT", {
      noriuchiId: included ? noriuchi.id : null,
    });
    if (data) setNoriuchi(data.noriuchi);
    else await reload();
    setError(error ?? null);
    setIsSaving(false);
  };

  return {
    noriuchi,
    isLocked: noriuchi !== null && noriuchi.included && noriuchi.isSettled,
    isSaving,
    error,
    toggle,
    reload,
  };
};

export type PlayNoriuchiState = ReturnType<typeof usePlayNoriuchi>;
