import type { DashboardData } from "@/app/admin/dashboard";

type Props = { machines: DashboardData["machines"] };

export default function PopularMachines({ machines }: Props) {
  const max = Math.max(...machines.map((m) => m.playCount), 1);

  return (
    <section className="card card-pad">
      <h2 className="card-title">よく遊ばれている遊技台</h2>
      <p className="mb-5 mt-0.5 text-xs text-slate-500">
        全期間の遊技数・上位5台
      </p>
      {machines.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-400">
          遊技台が設定された遊技はまだありません。
        </p>
      ) : (
        <ol className="space-y-4">
          {machines.map((m) => (
            <li key={m.id}>
              <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate font-medium text-slate-900">
                  {m.name}
                </span>
                <span className="shrink-0 tabular-nums text-slate-500">
                  {m.playCount.toLocaleString()} 回
                </span>
              </div>
              <div
                className="h-2 rounded-r bg-indigo-500"
                style={{ width: `${(m.playCount / max) * 100}%` }}
                aria-hidden
              />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
