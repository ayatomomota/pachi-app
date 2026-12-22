"use client";
import { User } from "@supabase/supabase-js";
import { FiPlus } from "react-icons/fi";
import { handleAddPlay } from "@/app/components/play/actions";
import { Play } from "@/types";
import PlaySubmitButton from "./PlaySubmitButton";

type Props = {
  user: User | null;
  plays?: Play[];
};

export default function PlayListHeader({ user, plays = [] }: Props) {
  const averages = plays
    .map((p) => p.average)
    .filter((a): a is number => typeof a === "number" && a > 0);
  const overallAverage =
    averages.length > 0
      ? (averages.reduce((sum, a) => sum + a, 0) / averages.length).toFixed(1)
      : "—";

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            History
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            遊戯履歴
          </h1>
        </div>
        <form>
          {user && (
            <PlaySubmitButton
              text="新しい記録"
              loadingText="作成中..."
              icon={<FiPlus className="h-4 w-4" />}
              formAction={() => handleAddPlay(user.id)}
            />
          )}
        </form>
      </div>

      {user && (
        <div className="grid grid-cols-2 gap-3">
          <div className="card px-5 py-4">
            <p className="text-xs font-medium text-slate-500">記録数</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
              {plays.length}
              <span className="ml-1 text-sm font-medium text-slate-400">件</span>
            </p>
          </div>
          <div className="card px-5 py-4">
            <p className="text-xs font-medium text-slate-500">平均回転数</p>
            <p className="mt-1 text-2xl font-bold tabular-nums gradient-text">
              {overallAverage}
              <span className="ml-1 text-sm font-medium text-slate-400">回</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
