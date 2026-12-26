import { MachineStat } from "@/app/mypage/stats";

const LIMIT = 8;

export default function MachineStats({ machines }: { machines: MachineStat[] }) {
  const shown = machines.slice(0, LIMIT);
  const max = Math.max(...shown.map((m) => m.average), 1);

  return (
    <section className="card card-pad">
      <div className="mb-3 sm:mb-5">
        <h2 className="card-title">遊技台別の平均回転数</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          平均の高い順{machines.length > LIMIT && `・上位${LIMIT}台`}
        </p>
      </div>

      {shown.length === 0 ? (
        <p className="py-16 text-center text-sm text-slate-400">
          遊技台を設定した記録がありません。
        </p>
      ) : (
        <ul className="space-y-2 sm:space-y-3.5">
          {shown.map((m) => (
            <li
              key={m.name}
              tabIndex={0}
              className="group relative outline-none"
              aria-label={`${m.name} 平均 ${m.average} 回 ${m.playCount} 回遊技`}
            >
              <div className="flex sm:mb-1 items-baseline justify-between gap-2 text-xs">
                <span className="truncate font-medium text-slate-700">{m.name}</span>
                <span className="shrink-0 text-slate-400">{m.playCount}回遊技</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 flex-1 sm:h-3">
                  <div
                    className="h-full rounded-r bg-indigo-500 transition-colors group-hover:bg-indigo-600 group-focus-visible:bg-indigo-600 dark:group-hover:bg-indigo-400 dark:group-focus-visible:bg-indigo-400"
                    style={{ width: `${(m.average / max) * 100}%` }}
                  />
                </div>
                <span className="w-10 shrink-0 text-right text-xs font-semibold tabular-nums text-slate-700">
                  {m.average}
                </span>
              </div>
              {/* ツールチップ */}
              <div className="pointer-events-none absolute -top-9 left-0 z-20 hidden w-max tooltip group-hover:block group-focus-visible:block">
                平均 {m.average} 回 ・ {m.playCount} 回遊技 ・ 記録 {m.recordCount} 件
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
