"use client";
import { FiPlus } from "react-icons/fi";
import { PlaySummary } from "@/types";
import { formatSigned, sumBalance } from "@/lib/balance";

type Props = {
  userId: string | null;
  plays?: PlaySummary[];
  handleCreate: () => void;
};

export default function PlayListHeader({
  userId,
  plays = [],
  handleCreate,
}: Props) {
  const averages = plays
    .map((p) => p.average)
    .filter((a): a is number => typeof a === "number" && a > 0);
  const { balance, count: balanceCount } = sumBalance(plays);
  const overallAverage =
    averages.length > 0
      ? (averages.reduce((sum, a) => sum + a, 0) / averages.length).toFixed(1)
      : "—";

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            History
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            遊戯履歴
          </h1>
        </div>
        {userId && (
          <button type="button" className="btn btn-primary" onClick={handleCreate}>
            <FiPlus className="h-4 w-4" />
            新しい記録
          </button>
        )}
      </div>

      {userId && (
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
          {balance !== null && (
            <div className="card col-span-2 flex items-baseline justify-between gap-3 px-5 py-4">
              <p className="text-xs font-medium text-slate-500">
                収支合計（{balanceCount}件）
              </p>
              <p
                className={`text-2xl font-bold tabular-nums ${
                  balance < 0 ? "text-rose-600" : "text-slate-900"
                }`}
              >
                {formatSigned(balance)}
                <span className="ml-1 text-sm font-medium text-slate-400">円</span>
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
