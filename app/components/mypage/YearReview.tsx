import type { Summary, YearReview as Review } from "@/app/mypage/stats";
import { formatSigned } from "@/lib/balance";

type Props = {
  year: number;
  balance: number | null; // ノリ打ちの精算を含めた収支
  summary: Summary;
  review: Review;
};

const formatYen = (yen: number) => `${formatSigned(yen)}円`;

// 1 年の成績を 1 枚にまとめる
export default function YearReview({ year, balance, summary, review }: Props) {
  const { bestMonth, worstMonth, mostPlayedMachine, topMachine, mostVisitedStore } =
    review;
  const totals = [
    {
      label: "年間収支",
      value: balance === null ? "—" : formatYen(balance),
      color: balance !== null && balance < 0 ? "text-rose-600" : "text-slate-900",
    },
    {
      label: "勝率",
      value: summary.winRate === null ? "—" : `${summary.winRate}%`,
      color: "text-slate-900",
    },
    {
      label: "遊技した日",
      value: `${review.playDays}日`,
      color: "text-slate-900",
    },
  ];
  const rows = [
    bestMonth && {
      label: "最高の月",
      name: bestMonth.label,
      value: formatYen(bestMonth.balance),
    },
    worstMonth && {
      label: "最低の月",
      name: worstMonth.label,
      value: formatYen(worstMonth.balance),
    },
    mostPlayedMachine && {
      label: "よく打った台",
      name: mostPlayedMachine.name,
      value: `${mostPlayedMachine.playCount}回`,
    },
    topMachine && {
      label: "一番勝った台",
      name: topMachine.name,
      value: formatYen(topMachine.balance ?? 0),
    },
    mostVisitedStore && {
      label: "よく行った店",
      name: mostVisitedStore.name,
      value: `${mostVisitedStore.playCount}回`,
    },
  ].filter((row) => row !== null);

  return (
    <section className="card card-pad" aria-labelledby="year-review-title">
      <h2 id="year-review-title" className="card-title">
        {year}年のまとめ
      </h2>
      <dl className="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1">
        {totals.map(({ label, value, color }) => (
          <div key={label}>
            <dt className="text-xs text-slate-500">{label}</dt>
            <dd className={`whitespace-nowrap text-lg font-bold tabular-nums ${color}`}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {rows.length > 0 && (
        <dl className="mt-2 divide-y divide-slate-100 border-t border-slate-100">
          {rows.map(({ label, name, value }) => (
            <div key={label} className="flex items-center gap-3 py-2 text-sm">
              <dt className="w-20 shrink-0 text-xs font-medium text-slate-500">
                {label}
              </dt>
              <dd className="flex min-w-0 flex-1 items-center gap-3">
                <span className="line-clamp-2 min-w-0 flex-1 font-medium text-slate-900">
                  {name}
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-slate-900">
                  {value}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
