import { Summary, TrendPoint } from "@/app/mypage/stats";
import { formatSigned } from "@/lib/balance";
import TrendChart from "./TrendChart";

type Props = {
  summary: Summary;
  balance: number | null; // ノリ打ちの精算を含めた収支
  adjustment: number | null; // ノリ打ちの精算（なければ null）
  trend: TrendPoint[];
  previous: {
    label: string;
    money: { balance: number | null; count: number };
  } | null;
};

const amountColor = (yen: number) =>
  yen < 0 ? "text-rose-600" : "text-slate-900";

// 収支のまとめ（投資と回収の両方を入力した遊技だけを集計する）
export default function BalanceOverview({
  summary,
  balance,
  adjustment,
  trend,
  previous,
}: Props) {
  const { investment, payout, count } = summary.money;

  return (
    <section className="card card-pad" aria-labelledby="balance-title">
      <h2 id="balance-title" className="card-title">
        収支
      </h2>
      <p className="mt-0.5 text-xs text-slate-500">
        投資と回収の両方を入力した遊技の合計{count > 0 && `・${count}件`}
      </p>
      {balance === null ? (
        <p className="py-6 text-center text-sm text-slate-500">
          記録画面で投資と回収を入力すると、ここに集計が表示されます。
        </p>
      ) : (
        <>
          <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-4">
            <p
              className={`text-3xl font-bold tracking-tight sm:text-4xl ${amountColor(balance)}`}
            >
              {formatSigned(balance)}
              <span className="ml-1 text-sm font-medium text-slate-500">円</span>
            </p>
            {previous && previous.money.balance !== null && (
              <p className="text-xs text-slate-500">
                {previous.label}は{" "}
                <span className="font-semibold tabular-nums text-slate-700">
                  {formatSigned(previous.money.balance)}円
                </span>
                （{previous.money.count}件）
              </p>
            )}
          </div>
          <dl className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {[
              ["投資", investment.toLocaleString("ja-JP"), "円"],
              ["回収", payout.toLocaleString("ja-JP"), "円"],
              ["回収率", summary.returnRate?.toLocaleString("ja-JP") ?? "—", "%"],
              // 投資と回収は自分が打った分なので、合計との差をここで示す
              ...(adjustment === null
                ? []
                : [["ノリ打ちの精算", formatSigned(adjustment), "円"]]),
            ].map(([label, value, unit]) => (
              <div key={label} className="flex items-baseline gap-1.5">
                <dt className="text-xs text-slate-500">{label}</dt>
                <dd className="font-semibold tabular-nums text-slate-700">
                  {value}
                  <span className="ml-0.5 text-xs font-medium text-slate-500">
                    {unit}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          {/* 1 日分だけでは推移にならない */}
          {trend.length > 1 && (
            <TrendChart
              title="収支の推移"
              series={[{ label: "収支", color: "#6366f1", points: trend }]}
            />
          )}
        </>
      )}
    </section>
  );
}
