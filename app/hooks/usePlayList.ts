import { useEffect, useState, useSyncExternalStore } from "react";
import { PlaySummary } from "@/types";
import {
  clearMoneyEdits,
  getMoneyEdits,
  isSameMoney,
  NO_EDITS,
  subscribeMoneyEdits,
} from "../components/play/moneyEdits";
import { whenPlayCreated } from "../components/play/playCreation";
import { sortPlays } from "../components/play/playFilter";

// 遊技記録一覧の状態（初期データはサーバーから受け取る）
export const usePlayList = (serverPlays: PlaySummary[]) => {
  const [addedPlays, setAddedPlays] = useState<PlaySummary[]>([]); // この画面で作成した記録
  const [deletedIds, setDeletedIds] = useState<string[]>([]);

  const moneyEdits = useSyncExternalStore(
    subscribeMoneyEdits,
    getMoneyEdits,
    () => NO_EDITS
  );

  // サーバーの一覧に同じ値が届いたら、以後はサーバーの値を使う
  useEffect(() => {
    clearMoneyEdits(
      serverPlays
        .filter((p) => {
          const edit = moneyEdits.get(p.id);
          return edit && isSameMoney(edit, p);
        })
        .map((p) => p.id)
    );
  }, [serverPlays, moneyEdits]);

  // サーバーの一覧に含まれるまでは、作成した記録を補う
  const plays = sortPlays(
    [
      ...serverPlays,
      ...addedPlays.filter((a) => !serverPlays.some((p) => p.id === a.id)),
    ]
      .filter((p) => !deletedIds.includes(p.id))
      .map((p) => ({ ...p, ...moneyEdits.get(p.id) }))
  );

  const addPlay = (play: PlaySummary) =>
    setAddedPlays((prev) => [...prev, play]);

  const handleDelete = async (playId: string) => {
    try {
      await whenPlayCreated(playId);
      const res = await fetch("/api/plays", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playId }),
      });
      if (res.ok) {
        setDeletedIds((prev) => [...prev, playId]);
      } else {
        console.error("削除に失敗しました。");
      }
    } catch (error) {
      console.error("削除中にエラーが発生しました:", error);
    }
  };

  return { plays, addPlay, handleDelete };
};
