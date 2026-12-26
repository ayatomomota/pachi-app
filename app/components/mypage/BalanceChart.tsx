import { MonthStat } from "@/app/mypage/stats";
import { formatSigned } from "@/lib/balance";

const PLOT_HEIGHT = 176;

// 0 を必ず含み、きりのよい刻み（1, 2, 5 × 10^n）で 4 本前後の目盛りを作る
const signedScale = (values: number[]) => {
  const max = Math.max(0, ...values);
  const min = Math.min(0, ...values);
  const raw = Math.max((max - min) / 4, 1);
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw)!;
  const low = Math.floor(min / step);
  const high = Math.max(Math.ceil(max / step), low + 1);
  return Array.from({ length: high - low + 1 }, (_, i) => (low + i) * step);
};

// 軸の目盛り（1 万円以上は「万」で表す）
const axisLabel = (yen: number) => {
  const sign = yen < 0 ? "−" : "";
  const abs = Math.abs(yen);
  return abs >= 10_000
    ? `${sign}${(abs / 10_000).toLocaleString("ja-JP")}万`
    : `${sign}${abs.toLocaleString("ja-JP")}`;
};

// 月別の収支。0 の線から上がプラス、下がマイナス
export default function BalanceChart({ months }: { months: MonthStat[] }) {
  const settled = months.filter((m) => m.balance !== null);
  const values = settled.map((m) => m.balance!);
  const ticks = signedScale(values);
  const low = ticks[0];
  const high = ticks[ticks.length - 1];
  const y = (v: number) => ((v - low) / (high - low)) * PLOT_HEIGHT;
  // 数値を直接書くのは最高と最低の月だけにする
  const labeled = new Set([
    settled.find((m) => m.balance === Math.max(...values))?.key,
    settled.find((m) => m.balance === Math.min(...values))?.key,
  ]);

  return (
    <section className="card card-pad">
      <div className="mb-7">
        <h2 className="card-title">月別の収支</h2>
        <p className="mt-0.5 text-xs text-slate-500">直近6か月・単位は円</p>
      </div>

      {settled.length === 0 ? (
        <p className="py-16 text-center text-sm text-slate-400">
          直近6か月の収支がありません。
        </p>
      ) : (
        <>
          <div className="flex gap-2">
            <div
              className="relative w-11 shrink-0 text-right text-[10px] tabular-nums text-slate-500"
              style={{ height: PLOT_HEIGHT }}
              aria-hidden
            >
              {ticks.map((t) => (
                <span
                  key={t}
                  className="absolute right-0 translate-y-1/2 leading-none"
                  style={{ bottom: y(t) }}
                >
                  {axisLabel(t)}
                </span>
              ))}
            </div>

            <div className="relative flex-1" style={{ height: PLOT_HEIGHT }}>
              {ticks.map((t) => (
                <div
                  key={t}
                  className={`absolute inset-x-0 h-px ${t === 0 ? "bg-slate-400" : "bg-slate-100"}`}
                  style={{ bottom: y(t) }}
                  aria-hidden
                />
              ))}
              <div className="absolute inset-0 flex justify-around">
                {months.map((m) => {
                  const value = m.balance;
                  const isLoss = value !== null && value < 0;
                  return (
                    <div
                      key={m.key}
                      tabIndex={0}
                      role="img"
                      className="group relative flex h-full flex-1 justify-center rounded outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      aria-label={`${m.yearLabel} ${value === null ? "収支の記録なし" : `収支 ${formatSigned(value)}円 ${m.balanceCount}件`}`}
                    >
                      {value !== null && value !== 0 && (
                        <div
                          className={`absolute w-full max-w-6 transition-opacity group-hover:opacity-80 ${
                            isLoss ? "rounded-b bg-[#e11d48]" : "rounded-t bg-[#6366f1]"
                          }`}
                          style={{
                            bottom: isLoss ? y(value) : y(0),
                            height: Math.max(Math.abs(y(value) - y(0)), 2),
                          }}
                        />
                      )}
                      {value !== null && labeled.has(m.key) && (
                        <span
                          className="absolute whitespace-nowrap text-[11px] font-semibold leading-none tabular-nums text-slate-700"
                          style={{ bottom: isLoss ? y(value) - 15 : y(value) + 5 }}
                        >
                          {formatSigned(value)}
                        </span>
                      )}
                      <div className="pointer-events-none absolute bottom-full z-20 mb-1 hidden w-max tooltip group-hover:block group-focus-visible:block">
                        <p className="font-semibold">{m.yearLabel}</p>
                        <p className="text-white/70">
                          {value === null
                            ? "収支の記録なし"
                            : `${formatSigned(value)}円 ・ ${m.balanceCount}件`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="ml-13 mt-6 flex justify-around text-[11px] text-slate-500">
            {months.map((m) => (
              <span key={m.key} className="flex-1 text-center">
                {m.label}
              </span>
            ))}
          </div>

          <details className="mt-2 text-sm sm:mt-4">
            <summary className="cursor-pointer text-xs font-medium text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400">
              表で表示
            </summary>
            <table className="mt-2 w-full text-left text-xs">
              <thead className="text-slate-500">
                <tr>
                  <th className="py-1.5 font-medium">月</th>
                  <th className="py-1.5 text-right font-medium">件数</th>
                  <th className="py-1.5 text-right font-medium">収支（円）</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums text-slate-700">
                {months.map((m) => (
                  <tr key={m.key}>
                    <td className="py-1.5">{m.yearLabel}</td>
                    <td className="py-1.5 text-right">{m.balanceCount}</td>
                    <td className="py-1.5 text-right">
                      {m.balance === null ? "—" : formatSigned(m.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}
