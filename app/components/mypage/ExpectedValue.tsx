import { ExpectedStat } from "@/app/mypage/stats";
import { formatSigned } from "@/lib/balance";
import TrendChart from "./TrendChart";

// 期待値と実際の収支の比較
export default function ExpectedValue({ stat }: { stat: ExpectedStat }) {
  const { count, expected, balance, diff, expectedTrend, balanceTrend } = stat;

  return (
    <section className="card card-pad" aria-labelledby="expected-title">
      <h2 id="expected-title" className="card-title">
        期待値との比較
      </h2>
      {count === 0 ? (
        <p className="mt-1 text-sm text-slate-500">
          ボーダーを登録した遊技台で回転数を記録し、投資と回収を入力すると、ここに比較が表示されます。
        </p>
      ) : (
        <>
          <p className="mt-0.5 text-xs text-slate-500">
            ボーダーのある遊技台で、収支を入力した遊技の合計・{count}件
          </p>
          <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
            {[
              { label: "期待値", yen: expected },
              { label: "実際の収支", yen: balance },
              { label: "差", yen: diff },
            ].map(({ label, yen }) => (
              <div key={label}>
                <dt className="text-xs text-slate-500">{label}</dt>
                <dd
                  className={`whitespace-nowrap text-base font-bold tabular-nums sm:text-xl ${
                    yen < 0 ? "text-rose-600" : "text-slate-900"
                  }`}
                >
                  {formatSigned(yen)}
                  <span className="ml-0.5 text-xs font-medium text-slate-500">
                    円
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          {/* 1 日分だけでは推移にならない */}
          {expectedTrend.length > 1 && (
            <TrendChart
              title="期待値と収支の推移"
              series={[
                { label: "期待値", color: "#d97706", points: expectedTrend },
                { label: "収支", color: "#6366f1", points: balanceTrend },
              ]}
            />
          )}
        </>
      )}
    </section>
  );
}
