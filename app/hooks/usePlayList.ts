import { useState } from "react";
import { PlaySummary } from "@/types";
import { whenPlayCreated } from "../components/play/playCreation";

// 遊戯記録一覧の状態（初期データはサーバーから受け取る）
export const usePlayList = (serverPlays: PlaySummary[]) => {
  const [addedPlays, setAddedPlays] = useState<PlaySummary[]>([]); // この画面で作成した記録
  const [deletedIds, setDeletedIds] = useState<string[]>([]);

  // サーバーの一覧に含まれるまでは、作成した記録を最後に補う
  const plays = [
    ...serverPlays,
    ...addedPlays.filter((a) => !serverPlays.some((p) => p.id === a.id)),
  ].filter((p) => !deletedIds.includes(p.id));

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
