"use client";
import { useId, useState } from "react";
import { GroupSort, GroupStat, sortGroups } from "@/app/mypage/stats";
import { formatSigned } from "@/lib/balance";
import { compareWithBorder } from "@/lib/machine";
import { BORDER_LEVELS } from "../play/borderLevels";

type Props = {
  title: string;
  groups: GroupStat[];
  notSetLabel: string; // 未設定の遊技をまとめた行の名前
  emptyText: string;
};

const LIMIT = 5;

const SORTS: { value: GroupSort; label: string }[] = [
  { value: "balance", label: "収支順" },
  { value: "average", label: "平均順" },
  { value: "playCount", label: "回数順" },
];

// 遊技台別、店舗別の成績（遊技回数、平均回転数、収支）
export default function GroupStats({
  title,
  groups,
  notSetLabel,
  emptyText,
}: Props) {
  const id = useId();
  const [sort, setSort] = useState<GroupSort>("balance");
  const [showsAll, setShowsAll] = useState(false);
  const sorted = sortGroups(groups, sort);
  const shown = showsAll ? sorted : sorted.slice(0, LIMIT);

  return (
    <section className="card card-pad" aria-labelledby={`${id}-title`}>
      <div className="flex items-center justify-between gap-3">
        <h2 id={`${id}-title`} className="card-title">
          {title}
        </h2>
        {groups.length > 1 && (
          <select
            aria-label={`${title}の並び順`}
            className="input w-auto py-1"
            value={sort}
            onChange={(e) => setSort(e.target.value as GroupSort)}
          >
            {SORTS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        )}
      </div>
      {groups.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">{emptyText}</p>
      ) : (
        <ul className="mt-1 divide-y divide-slate-100">
          {shown.map((g) => {
            const border = compareWithBorder(g.average, g.border);
            return (
              <li key={g.id ?? "none"} className="flex items-center gap-3 py-1.5 text-sm sm:py-2.5">
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate font-medium ${g.name ? "text-slate-700" : "text-slate-500"}`}
                  >
                    {g.name ?? notSetLabel}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs tabular-nums text-slate-500">
                    {g.playCount}回遊技・平均 {g.average ?? "—"} 回
                    {border && (
                      <span className={`badge px-1.5 ${BORDER_LEVELS[border.level].badge}`}>
                        <span className="sr-only">ボーダーとの差</span>
                        {border.diff}
                      </span>
                    )}
                  </p>
                </div>
                <span
                  className={`shrink-0 text-right font-semibold tabular-nums ${
                    g.balance !== null && g.balance < 0
                      ? "text-rose-600"
                      : "text-slate-900"
                  }`}
                >
                  {g.balance === null ? (
                    <span className="text-xs font-medium text-slate-500">
                      収支なし
                    </span>
                  ) : (
                    `${formatSigned(g.balance)}円`
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {groups.length > LIMIT && (
        <button
          type="button"
          className="btn btn-ghost btn-sm mt-1 w-full"
          aria-expanded={showsAll}
          onClick={() => setShowsAll(!showsAll)}
        >
          {showsAll ? "上位だけを表示" : `すべて表示（${groups.length}件）`}
        </button>
      )}
    </section>
  );
}
