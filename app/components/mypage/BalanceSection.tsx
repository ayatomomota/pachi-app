import { MachineBalance, MonthStat, Summary } from "@/app/mypage/stats";
import { formatSigned } from "@/lib/balance";
import BalanceChart from "./BalanceChart";

type Props = {
  summary: Summary;
  months: MonthStat[];
  machines: MachineBalance[];
};

const amountColor = (yen: number) =>
  yen < 0 ? "text-rose-600" : "text-slate-900";

// 収支のまとめ（投資と回収の両方を入力した遊技だけを集計する）
export default function BalanceSection({ summary, months, machines }: Props) {
  const { balance, investment, payout, count } = summary.money;

  return (
    <section className="space-y-3 sm:space-y-4" aria-labelledby="balance-title">
      <div className="card card-pad">
        <h2 id="balance-title" className="card-title">
          収支
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          投資と回収の両方を入力した遊技の合計{count > 0 && `・${count}件`}
        </p>
        {balance === null ? (
          <p className="py-8 text-center text-sm text-slate-400">
            記録画面で投資と回収を入力すると、ここに集計が表示されます。
          </p>
        ) : (
          <dl className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-1 sm:mt-4 sm:gap-x-8 sm:gap-y-3">
            <div>
              <dt className="text-xs font-medium text-slate-500">収支合計</dt>
              <dd
                className={`text-2xl font-bold tabular-nums tracking-tight sm:mt-1 sm:text-3xl ${amountColor(balance)}`}
              >
                {formatSigned(balance)}
                <span className="ml-1 text-sm font-medium text-slate-500">円</span>
              </dd>
            </div>
            {[
              ["投資", investment],
              ["回収", payout],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-medium text-slate-500">{label}</dt>
                <dd className="text-base font-semibold tabular-nums sm:mt-1 sm:text-lg text-slate-700">
                  {value.toLocaleString("ja-JP")}
                  <span className="ml-1 text-xs font-medium text-slate-500">円</span>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {balance !== null && (
        <div className="grid grid-cols-1 gap-3 sm:gap-6 lg:grid-cols-2">
          <BalanceChart months={months} />
          <section className="card card-pad">
            <h2 className="card-title">遊技台別の収支</h2>
            <p className="mt-0.5 text-xs text-slate-500">収支の高い順</p>
            <ul
              className="mt-2 max-h-72 sm:mt-4 divide-y divide-slate-100 overflow-y-auto"
              tabIndex={0}
              aria-label="遊技台別の収支"
            >
              {machines.map((m) => (
                <li
                  key={m.id ?? "none"}
                  className="flex items-baseline gap-3 py-1.5 text-sm sm:py-2.5"
                >
                  <span className="min-w-0 flex-1 truncate font-medium text-slate-700">
                    {m.name ?? <span className="text-slate-500">遊技台 未設定</span>}
                  </span>
                  <span className="shrink-0 text-xs text-slate-500">
                    {m.count}件
                  </span>
                  <span
                    className={`w-28 shrink-0 text-right font-semibold tabular-nums ${amountColor(m.balance)}`}
                  >
                    {formatSigned(m.balance)}円
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </section>
  );
}
