"use client";
import { useSearchParams } from "next/navigation";
import {
  buildSummary,
  buildTrend,
  buildYearMonths,
  buildYearRange,
  buildYearReview,
  filterByYear,
  parseYear,
  PlayStat,
  totalBalance,
} from "@/app/mypage/stats";
import { balanceOf } from "@/lib/balance";
import { Adjustment, sumAdjustments } from "@/lib/noriuchi";
import BalanceOverview from "./BalanceOverview";
import MonthlyBalance from "./MonthlyBalance";
import PlaceStats from "./PlaceStats";
import YearReview from "./YearReview";
import YearStepper from "./YearStepper";

type Props = {
  plays: PlayStat[];
  adjustments: Adjustment[]; // ノリ打ちの精算
  today: string; // 日本時間の今日（YYYY-MM-DD）
};

// 1 年ごとの成績。年を切り替えると、すべての集計とグラフが変わる
export default function YearStats({
  plays: allPlays,
  adjustments: allAdjustments,
  today,
}: Props) {
  // 再読み込みしても残るよう、年は URL に持つ
  const searchParams = useSearchParams();
  const range = buildYearRange([...allPlays, ...allAdjustments], today);
  const year = parseYear(searchParams.get("year"), range);
  const setYear = (next: number) =>
    window.history.replaceState(null, "", `?year=${next}`);

  const plays = filterByYear(allPlays, year);
  const adjustments = filterByYear(allAdjustments, year);
  const summary = buildSummary(plays);
  const { balance } = totalBalance(plays, adjustments);

  return (
    <div className="space-y-3 sm:space-y-6">
      <YearStepper year={year} range={range} onChange={setYear} />
      {plays.length === 0 && adjustments.length === 0 ? (
        <p className="card px-6 py-10 text-center text-sm text-slate-500">
          {year}年の記録がありません。
        </p>
      ) : (
        <>
          <YearReview
            year={year}
            balance={balance}
            summary={summary}
            review={buildYearReview(plays, adjustments)}
          />
          <BalanceOverview
            key={year}
            summary={summary}
            balance={balance}
            adjustment={
              adjustments.length > 0 ? sumAdjustments(adjustments) : null
            }
            trend={buildTrend(plays, balanceOf, adjustments)}
            previous={{
              label: "前年",
              money: totalBalance(
                filterByYear(allPlays, year - 1),
                filterByYear(allAdjustments, year - 1)
              ),
            }}
          />
          <MonthlyBalance
            months={buildYearMonths(plays, adjustments, year, today)}
            description={`${year}年`}
          />
          <PlaceStats plays={plays} />
        </>
      )}
    </div>
  );
}
