import Link from "next/link";
import { FiChevronRight } from "react-icons/fi";
import {
  buildHighlights,
  formatDate,
  PlayStat,
  weightedAverage,
} from "@/app/mypage/stats";
import { balanceOf, formatSigned } from "@/lib/balance";

// 最高・最低の収支と、最高の平均回転数（押すと記録を開く）
export default function Highlights({ plays }: { plays: PlayStat[] }) {
  const { bestBalance, worstBalance, bestAverage } = buildHighlights(plays);
  const yen = (p: PlayStat) => `${formatSigned(balanceOf(p)!)}円`;
  const rows = [
    { label: "最高収支", play: bestBalance, value: yen },
    { label: "最低収支", play: worstBalance, value: yen },
    {
      label: "最高平均",
      play: bestAverage,
      value: (p: PlayStat) => `${weightedAverage([p])}回`,
    },
  ];
  if (rows.every((r) => !r.play)) return null;

  return (
    <section className="card overflow-hidden" aria-labelledby="highlight-title">
      <h2 id="highlight-title" className="card-title px-3 pt-3 sm:px-5 sm:pt-5">
        ハイライト
      </h2>
      <ul className="mt-1 divide-y divide-slate-100">
        {rows.map(
          ({ label, play, value }) =>
            play && (
              <li key={label}>
                <Link
                  href={`/play/${play.id}`}
                  className="flex items-center gap-3 px-3 py-2 transition-colors hover:bg-indigo-50/40 sm:px-5"
                >
                  <span className="w-14 shrink-0 text-xs font-medium text-slate-500">
                    {label}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-slate-900">
                      {play.machine?.name ?? "遊技台 未設定"}
                    </span>
                    <span className="block truncate text-xs text-slate-500">
                      {formatDate(play.dateKey)}
                      {play.store && `・${play.store.name}`}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-900">
                    {value(play)}
                  </span>
                  <FiChevronRight className="h-4 w-4 shrink-0 text-slate-300" aria-hidden />
                </Link>
              </li>
            )
        )}
      </ul>
    </section>
  );
}
