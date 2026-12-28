"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FiBarChart2 } from "react-icons/fi";
import {
  buildExpected,
  buildMachineStats,
  buildMonthly,
  buildStoreStats,
  buildSummary,
  buildTrend,
  buildWeekdays,
  DEFAULT_PERIOD,
  filterByPeriod,
  latestPlays,
  parsePeriod,
  Period,
  PERIODS,
  PlayStat,
  totalBalance,
} from "@/app/mypage/stats";
import { balanceOf, formatSigned } from "@/lib/balance";
import { Adjustment, sumAdjustments } from "@/lib/noriuchi";
import BalanceOverview from "./BalanceOverview";
import { yenAxisLabel } from "./chartScale";
import ColumnChart from "./ColumnChart";
import ExpectedValue from "./ExpectedValue";
import GroupStats from "./GroupStats";
import Highlights from "./Highlights";
import RecentPlays from "./RecentPlays";
import StatTiles from "./StatTiles";

type Props = {
  plays: PlayStat[]; // 作成の新しい順
  adjustments: Adjustment[]; // ノリ打ちの精算
  today: string; // 日本時間の今日（YYYY-MM-DD）
};

const formatYen = (yen: number) => `${formatSigned(yen)}円`;

// 遊技の成績。選んだ期間に合わせて、すべての集計とグラフを切り替える
export default function Dashboard({
  plays: allPlays,
  adjustments: allAdjustments,
  today,
}: Props) {
  // 記録を開いて戻ったときや再読み込みのあとも残るよう、期間は URL に持つ
  const searchParams = useSearchParams();
  const period = parsePeriod(searchParams.get("period"));

  const setPeriod = (next: Period) => {
    const params = new URLSearchParams(searchParams);
    if (next === DEFAULT_PERIOD) params.delete("period");
    else params.set("period", next);
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : location.pathname);
  };

  const plays = filterByPeriod(allPlays, period, today);
  const adjustments = filterByPeriod(allAdjustments, period, today);
  const { previousLabel } = PERIODS.find((p) => p.value === period)!;
  const summary = buildSummary(plays);
  const months = buildMonthly(plays, adjustments, period, today);
  const monthsText =
    period === "year" ? "今年の1月から" : `直近${months.length}か月`;
  const { balance } = totalBalance(plays, adjustments);

  return (
    <div className="space-y-3 sm:space-y-6">
      <div
        role="group"
        aria-label="集計する期間"
        className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1"
      >
        {PERIODS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === period}
            onClick={() => setPeriod(value)}
            className={`rounded-lg py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              value === period
                ? "bg-surface text-indigo-600 shadow-sm dark:text-indigo-400"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {plays.length === 0 && adjustments.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 px-6 py-10 text-center">
          <FiBarChart2 className="h-6 w-6 text-slate-400" aria-hidden />
          <p className="text-sm text-slate-500">
            {allPlays.length === 0
              ? "遊技を記録すると、ここに集計が表示されます。"
              : "この期間の記録がありません。"}
          </p>
          <Link href="/play" className="btn btn-secondary btn-sm">
            遊技履歴を開く
          </Link>
        </div>
      ) : (
        <>
          <BalanceOverview
            key={period}
            summary={summary}
            balance={balance}
            adjustment={
              adjustments.length > 0 ? sumAdjustments(adjustments) : null
            }
            trend={buildTrend(plays, balanceOf, adjustments)}
            previous={
              previousLabel && {
                label: previousLabel,
                money: totalBalance(
                  filterByPeriod(allPlays, period, today, true),
                  filterByPeriod(allAdjustments, period, today, true)
                ),
              }
            }
          />
          <StatTiles summary={summary} />
          <ExpectedValue key={`expected-${period}`} stat={buildExpected(plays)} />
          <Highlights plays={plays} />

          {/* グラフが奇数個なら、最後の 1 つを横いっぱいに広げる */}
          <div className="grid grid-cols-1 gap-3 sm:gap-6 lg:grid-cols-2 lg:[&>*:last-child:nth-child(odd)]:col-span-2">
            {months.some((m) => m.balance !== null) && (
              <ColumnChart
                title="月別の収支"
                description={`${monthsText}・単位は円`}
                columns={months.map((m) => ({
                  ...m,
                  value: m.balance,
                  note: `${m.balanceCount}件`,
                }))}
                format={formatYen}
                axisLabel={yenAxisLabel}
                tableHeaders={["月", "収支", "件数"]}
              />
            )}
            {months.some((m) => m.average !== null) && (
              <ColumnChart
                title="月別の平均回転数"
                description={`${monthsText}・1,000円あたり`}
                columns={months.map((m) => ({
                  ...m,
                  value: m.average,
                  note: `${m.playCount}回遊技`,
                }))}
                format={(v) => `${v}回`}
                axisLabel={String}
                reference={
                  summary.average === null
                    ? undefined
                    : { label: "期間の平均", value: summary.average }
                }
                tableHeaders={["月", "平均", "遊技回数"]}
              />
            )}
            {balance !== null && (
              <ColumnChart
                title="曜日別の収支"
                description="遊技した曜日ごとの合計・単位は円"
                columns={buildWeekdays(plays, adjustments).map((d) => ({
                  key: d.label,
                  label: d.label,
                  fullLabel: `${d.label}曜日`,
                  value: d.balance,
                  note:
                    d.winRate === null
                      ? `${d.count}件`
                      : `${d.count}件・勝率${d.winRate}%`,
                }))}
                format={formatYen}
                axisLabel={yenAxisLabel}
                tableHeaders={["曜日", "収支", "件数・勝率"]}
              />
            )}
          </div>

          <div className="grid grid-cols-1 items-start gap-3 sm:gap-6 lg:grid-cols-2">
            <GroupStats
              title="遊技台別の成績"
              groups={buildMachineStats(plays)}
              notSetLabel="遊技台 未設定"
              emptyText=""
            />
            <GroupStats
              title="店舗別の成績"
              groups={buildStoreStats(plays)}
              notSetLabel="店舗 未設定"
              emptyText="記録画面で店舗を選ぶと、ここに集計が表示されます。"
            />
          </div>

          <RecentPlays plays={latestPlays(plays, 5)} />
        </>
      )}
    </div>
  );
}
