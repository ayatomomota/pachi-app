"use client";
import { FiInbox } from "react-icons/fi";
import { PlaySummary } from "@/types";
import PlayListItem from "./PlayListItem";

type Props = {
  plays: PlaySummary[];
  hasOthers: boolean; // 絞り込みで隠れている記録があるか
  handleDelete: (playId: string) => Promise<void>;
};

export default function PlayList({
  plays,
  hasOthers,
  handleDelete,
}: Props) {
  if (plays.length === 0) {
    return (
      <div className="card flex flex-col items-center gap-3 border-2 border-dashed border-slate-200 px-6 py-14 text-center shadow-none ring-0">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <FiInbox className="h-6 w-6" />
        </span>
        <p className="text-sm font-medium text-slate-600">
          {hasOthers
            ? "条件に合う記録がありません"
            : "まだ遊技記録がありません"}
        </p>
        <p className="text-xs text-slate-400">
          {hasOthers
            ? "絞り込みの条件を変えてください。"
            : "「新しい記録」から最初の記録を作成しましょう。"}
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-2 sm:space-y-3">
      {plays.map((play) => (
        <PlayListItem key={play.id} play={play} handleDelete={handleDelete} />
      ))}
    </ul>
  );
}
