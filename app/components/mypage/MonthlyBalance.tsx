import type { MonthStat } from "@/app/mypage/stats";
import { formatSigned } from "@/lib/balance";
import { yenAxisLabel } from "./chartScale";
import ColumnChart from "./ColumnChart";

type Props = { months: MonthStat[]; description: string };

// 月別の収支のグラフ（収支がなければ表示しない）
export default function MonthlyBalance({ months, description }: Props) {
  if (months.every((m) => m.balance === null)) return null;

  return (
    <ColumnChart
      title="月別の収支"
      description={`${description}・単位は円`}
      columns={months.map((m) => ({
        ...m,
        value: m.balance,
        note: `${m.balanceCount}件`,
      }))}
      format={(yen) => `${formatSigned(yen)}円`}
      axisLabel={yenAxisLabel}
      tableHeaders={["月", "収支", "件数"]}
    />
  );
}
