import Link from "next/link";
import { FiAward, FiHash, FiLayers, FiRotateCw, FiTrendingUp } from "react-icons/fi";
import { formatDate, Summary } from "@/app/mypage/stats";

type Tile = {
  label: string;
  value: string;
  unit: string;
  icon: React.ReactNode;
};

export default function StatTiles({ summary }: { summary: Summary }) {
  const tiles: Tile[] = [
    {
      label: "遊技回数",
      value: summary.playCount.toLocaleString(),
      unit: "回",
      icon: <FiLayers className="h-4 w-4" />,
    },
    {
      label: "記録件数",
      value: summary.recordCount.toLocaleString(),
      unit: "件",
      icon: <FiHash className="h-4 w-4" />,
    },
    {
      label: "総回転数",
      value: summary.totalRotations.toLocaleString(),
      unit: "回転",
      icon: <FiRotateCw className="h-4 w-4" />,
    },
    {
      label: "通算平均回転数",
      value: summary.overallAverage?.toLocaleString() ?? "—",
      unit: "回",
      icon: <FiTrendingUp className="h-4 w-4" />,
    },
  ];

  const best = summary.best;

  return (
    <section className="grid gap-2 sm:gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <dl className="grid grid-cols-2 gap-2 sm:gap-4">
        {tiles.map((t) => (
          <div key={t.label} className="card card-pad">
            <div className="flex items-center justify-between gap-2">
              <dt className="truncate text-xs font-medium text-slate-500">
                {t.label}
              </dt>
              <span className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 sm:flex dark:text-indigo-400">
                {t.icon}
              </span>
            </div>
            <dd className="text-xl font-semibold tabular-nums tracking-tight text-slate-900 sm:mt-3 sm:text-3xl">
              {t.value}
              <span className="ml-1 text-sm font-medium text-slate-400">
                {t.unit}
              </span>
            </dd>
          </div>
        ))}
      </dl>

      {/* ベスト記録 */}
      <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-indigo-600 to-violet-600 p-3 text-white shadow-lg shadow-indigo-500/25 sm:p-5">
        <div className="pointer-events-none absolute -bottom-12 -right-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <p className="relative flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-white/75">
          <FiAward className="h-4 w-4" />
          ベスト平均回転数
        </p>
        {best ? (
          <Link href={`/play/${best.id}`} className="relative mt-1 block group sm:mt-3">
            <p className="text-3xl font-bold tabular-nums tracking-tight sm:text-5xl">
              {best.average}
              <span className="ml-1 text-base font-medium text-white/75">回</span>
            </p>
            <p className="mt-1 truncate sm:mt-3 text-sm font-medium">
              {best.machineName ?? "遊技台 未設定"}
            </p>
            <p className="text-xs text-white/75">
              {formatDate(best.date)} ・ 記録 {best.recordCount} 件
              <span className="ml-1 inline-block transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </p>
          </Link>
        ) : (
          <p className="relative mt-4 text-sm text-white/75">
            記録を追加するとここにベスト成績が表示されます。
          </p>
        )}
      </div>
    </section>
  );
}
