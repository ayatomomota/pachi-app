import type { DayStat } from "@/app/admin/dashboard";

const PLOT_HEIGHT = 160;

// 件数用の目盛り（1, 2, 5 × 10^n の整数刻みで 4 本前後）
const countScale = (max: number) => {
  const raw = Math.max(max / 4, 1);
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw)!;
  const count = Math.max(Math.ceil(max / step), 1);
  return {
    top: count * step,
    ticks: Array.from({ length: count + 1 }, (_, i) => i * step),
  };
};

export default function ActivityChart({ days }: { days: DayStat[] }) {
  const max = Math.max(...days.map((d) => d.records));
  const { top, ticks } = countScale(max);
  const y = (v: number) => (v / top) * PLOT_HEIGHT;
  const peakKey = days.find((d) => d.records === max)?.key;
  const hasData = days.some((d) => d.records > 0 || d.activeUsers > 0);

  return (
    <section className="card card-pad">
      <div className="mb-6">
        <h2 className="card-title">日別の記録件数</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          直近{days.length}日・全ユーザーの合計（日本時間）
        </p>
      </div>

      {!hasData ? (
        <p className="py-16 text-center text-sm text-slate-400">
          直近{days.length}日の利用はありません。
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
                  className="absolute right-0 translate-y-1/2"
                  style={{ bottom: y(t) }}
                >
                  {t.toLocaleString()}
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
              <div className="absolute inset-0 flex items-end">
                {days.map((d) => (
                  <div
                    key={d.key}
                    tabIndex={0}
                    role="img"
                    className="group relative flex h-full min-w-0 flex-1 items-end justify-center px-px outline-none"
                    aria-label={`${d.label} 記録 ${d.records} 件、アクティブユーザー ${d.activeUsers} 人`}
                  >
                    {d.records > 0 && (
                      <>
                        {d.key === peakKey && (
                          <span
                            className="absolute text-[11px] font-semibold tabular-nums text-slate-700"
                            style={{ bottom: y(d.records) + 4 }}
                          >
                            {d.records.toLocaleString()}
                          </span>
                        )}
                        <div
                          className="w-full max-w-6 rounded-t bg-indigo-500 transition-colors group-hover:bg-indigo-600 group-focus-visible:bg-indigo-600 dark:group-hover:bg-indigo-400 dark:group-focus-visible:bg-indigo-400"
                          style={{ height: Math.max(y(d.records), 2) }}
                        />
                      </>
                    )}
                    {/* ツールチップ */}
                    <div className="pointer-events-none absolute bottom-full z-20 mb-1 hidden w-max tooltip group-hover:block group-focus-visible:block">
                      <p className="font-semibold">{d.label}</p>
                      <p className="text-white/70">記録 {d.records} 件</p>
                      <p className="text-white/70">
                        アクティブ {d.activeUsers} 人
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* X軸（狭い画面では 1 日おきに表示し、最終日は必ず出す） */}
          <div className="ml-10 mt-2 flex text-[11px] tabular-nums text-slate-500">
            {days.map((d, i) => (
              <span
                key={d.key}
                className={`min-w-0 flex-1 whitespace-nowrap text-center ${
                  (days.length - 1 - i) % 2 ? "invisible sm:visible" : ""
                }`}
              >
                {d.label}
              </span>
            ))}
          </div>

          {/* 表での表示 */}
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-xs font-medium text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400">
              表で表示
            </summary>
            <table className="mt-2 w-full text-left text-xs">
              <thead className="text-slate-500">
                <tr>
                  <th className="py-1.5 font-medium">日付</th>
                  <th className="py-1.5 text-right font-medium">記録件数</th>
                  <th className="py-1.5 text-right font-medium">
                    アクティブユーザー
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums text-slate-700">
                {days.map((d) => (
                  <tr key={d.key}>
                    <td className="py-1.5">{d.label}</td>
                    <td className="py-1.5 text-right">{d.records}</td>
                    <td className="py-1.5 text-right">{d.activeUsers}</td>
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
