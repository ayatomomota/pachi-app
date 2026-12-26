import { MonthStat } from "@/app/mypage/stats";

type Props = {
  months: MonthStat[];
  overallAverage: number | null;
};

const PLOT_HEIGHT = 160;

// 目盛りをきりのよい数値にする（1, 2, 5 × 10^n 刻みで 4 本前後）
const niceScale = (max: number) => {
  if (max <= 0) return { top: 10, ticks: [0, 5, 10] };
  const raw = max / 4;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw)!;
  const top = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let t = 0; t <= top + 1e-9; t += step) ticks.push(Math.round(t * 10) / 10);
  return { top, ticks };
};

export default function MonthlyChart({ months, overallAverage }: Props) {
  const values = months.map((m) => m.average ?? 0);
  const max = Math.max(...values, overallAverage ?? 0);
  const { top, ticks } = niceScale(max);
  const hasData = months.some((m) => m.average !== null);
  const peak = hasData
    ? months.reduce((a, b) => ((b.average ?? -1) > (a.average ?? -1) ? b : a))
    : null;
  const y = (v: number) => (v / top) * PLOT_HEIGHT;

  return (
    <section className="card card-pad">
      <div className="mb-5">
        <h2 className="card-title">月別の平均回転数</h2>
        <p className="mt-0.5 text-xs text-slate-500">直近6か月・記録単位の平均</p>
        {hasData && overallAverage !== null && (
          <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
            <span className="w-5 border-t-[1.5px] border-dashed border-slate-400" aria-hidden />
            通算平均 <span className="font-semibold tabular-nums text-slate-700">{overallAverage}</span> 回
          </p>
        )}
      </div>

      {!hasData ? (
        <p className="py-16 text-center text-sm text-slate-400">
          直近6か月の記録がありません。
        </p>
      ) : (
        <>
          <div className="flex gap-2">
            {/* Y軸 */}
            <div
              className="relative w-8 shrink-0 text-right text-[10px] tabular-nums text-slate-400"
              style={{ height: PLOT_HEIGHT }}
              aria-hidden
            >
              {ticks.map((t) => (
                <span
                  key={t}
                  className="absolute right-0 -translate-y-1/2"
                  style={{ bottom: y(t) - 0 }}
                >
                  {t}
                </span>
              ))}
            </div>

            {/* プロット */}
            <div className="relative flex-1" style={{ height: PLOT_HEIGHT }}>
              {ticks.map((t) => (
                <div
                  key={t}
                  className={`absolute inset-x-0 h-px ${t === 0 ? "bg-slate-300" : "bg-slate-100"}`}
                  style={{ bottom: y(t) }}
                  aria-hidden
                />
              ))}

              {/* 通算平均の参照線 */}
              {overallAverage !== null && (
                <div
                  className="absolute inset-x-0 z-10 border-t-[1.5px] border-dashed border-slate-400"
                  style={{ bottom: y(overallAverage) }}
                  aria-hidden
                />
              )}

              <div className="absolute inset-0 flex items-end justify-around">
                {months.map((m) => (
                  <div
                    key={m.key}
                    tabIndex={0}
                    className="group relative flex h-full flex-1 items-end justify-center outline-none"
                    aria-label={`${m.yearLabel} 平均 ${m.average ?? "記録なし"}`}
                  >
                    {m.average !== null && (
                      <>
                        {m.key === peak?.key && (
                          <span
                            className="absolute text-[11px] font-semibold tabular-nums text-slate-700"
                            style={{ bottom: y(m.average) + 4 }}
                          >
                            {m.average}
                          </span>
                        )}
                        <div
                          className="w-full max-w-6 rounded-t bg-indigo-500 transition-colors group-hover:bg-indigo-600 group-focus-visible:bg-indigo-600 dark:group-hover:bg-indigo-400 dark:group-focus-visible:bg-indigo-400"
                          style={{ height: Math.max(y(m.average), 2) }}
                        />
                      </>
                    )}
                    {/* ツールチップ */}
                    <div className="pointer-events-none absolute bottom-full z-20 mb-1 hidden w-max tooltip group-hover:block group-focus-visible:block">
                      <p className="font-semibold">{m.yearLabel}</p>
                      <p className="text-white/70">
                        {m.average !== null
                          ? `平均 ${m.average} 回 ・ ${m.playCount} 回遊技`
                          : "記録なし"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* X軸 */}
          <div className="ml-10 mt-2 flex justify-around text-[11px] text-slate-500">
            {months.map((m) => (
              <span key={m.key} className="flex-1 text-center">
                {m.label}
              </span>
            ))}
          </div>

          {/* 表での表示 */}
          <details className="mt-2 text-sm sm:mt-4">
            <summary className="cursor-pointer text-xs font-medium text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400">
              表で表示
            </summary>
            <table className="mt-2 w-full text-left text-xs">
              <thead className="text-slate-500">
                <tr>
                  <th className="py-1.5 font-medium">月</th>
                  <th className="py-1.5 text-right font-medium">遊技回数</th>
                  <th className="py-1.5 text-right font-medium">平均回転数</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums text-slate-700">
                {months.map((m) => (
                  <tr key={m.key}>
                    <td className="py-1.5">{m.yearLabel}</td>
                    <td className="py-1.5 text-right">{m.playCount}</td>
                    <td className="py-1.5 text-right">{m.average ?? "—"}</td>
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
