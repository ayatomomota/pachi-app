import { useState } from "react";
import { PlaySummary } from "@/types";

// 遊戯記録一覧の状態（初期データはサーバーから受け取る）
export const usePlayList = (initialPlays: PlaySummary[]) => {
  const [plays, setPlays] = useState<PlaySummary[]>(initialPlays);

  const handleDelete = async (playId: string) => {
    try {
      const res = await fetch("/api/plays", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playId }),
      });
      if (res.ok) {
        setPlays((prevPlays) => prevPlays.filter((p) => p.id !== playId));
      } else {
        console.error("削除に失敗しました。");
      }
    } catch (error) {
      console.error("削除中にエラーが発生しました:", error);
    }
  };

  return { plays, handleDelete };
};
