"use client";
import Link from "next/link";
import { FiPlus, FiUsers } from "react-icons/fi";
import { PlaySummary } from "@/types";
import { formatSigned, sumBalance } from "@/lib/balance";
import { averageBorderDiff } from "@/lib/machine";
import { Adjustment, sumAdjustments } from "@/lib/noriuchi";

type Props = {
  userId: string | null;
  plays?: PlaySummary[];
  adjustments: Adjustment[]; // 合計に含めるノリ打ちの精算
  handleCreate: () => void;
};

// 回転数は台によって基準が違うため、そのままの平均ではなくボーダーとの差で比べる
const DIFF_COLORS = {
  above: "text-emerald-600",
  even: "text-slate-900",
  below: "text-rose-600",
};

export default function PlayListHeader({
  userId,
  plays = [],
  adjustments,
  handleCreate,
}: Props) {
  const borderDiff = averageBorderDiff(plays);
  const { balance: ownBalance, count: balanceCount } = sumBalance(plays);
  const hasNoriuchi = adjustments.length > 0;
  const balance = hasNoriuchi
    ? (ownBalance ?? 0) + sumAdjustments(adjustments)
    : ownBalance;

  return (
    <div className="space-y-3 sm:space-y-5">
      <div className="flex items-center justify-between gap-2 sm:items-end">
        <div>
          <p className="eyebrow">
            History
          </p>
          <h1 className="page-title">
            遊技履歴
          </h1>
        </div>
        {userId && (
          <div className="flex gap-2">
            <Link href="/noriuchi" className="btn btn-secondary px-3 sm:px-4">
              <FiUsers className="hidden h-4 w-4 min-[360px]:block" aria-hidden />
              ノリ打ち
            </Link>
            <button
              type="button"
              className="btn btn-primary px-3 sm:px-4"
              onClick={handleCreate}
            >
              <FiPlus className="hidden h-4 w-4 min-[360px]:block" />
              新しい記録
            </button>
          </div>
        )}
      </div>

      {userId && (
        // 横1列に並べる。入りきらない桁数になったときは折り返す
        <dl className="card flex flex-wrap justify-between gap-x-4 gap-y-1 px-3 py-2 sm:px-5 sm:py-4">
          <Stat label="記録数" value={plays.length} unit="件" />
          <Stat
            label={`ボーダー差の平均${borderDiff ? `（${borderDiff.count}件）` : ""}`}
            value={borderDiff?.diff ?? "—"}
            unit="回"
            className={borderDiff ? DIFF_COLORS[borderDiff.level] : undefined}
          />
          {balance !== null && (
            <Stat
              label={
                hasNoriuchi ? "収支合計（精算込み）" : `収支合計（${balanceCount}件）`
              }
              value={formatSigned(balance)}
              unit="円"
              className={balance < 0 ? "text-rose-600" : undefined}
            />
          )}
        </dl>
      )}
    </div>
  );
}

type StatProps = {
  label: string;
  value: string | number;
  unit: string;
  className?: string;
};

function Stat({ label, value, unit, className = "text-slate-900" }: StatProps) {
  return (
    <div>
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd
        className={`text-lg font-bold leading-6 tabular-nums sm:mt-1 sm:text-2xl ${className}`}
      >
        {value}
        <span className="ml-0.5 text-xs font-medium text-slate-400 sm:ml-1 sm:text-sm">
          {unit}
        </span>
      </dd>
    </div>
  );
}
