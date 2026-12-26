import Link from "next/link";
import { FiArrowRight, FiChevronRight } from "react-icons/fi";
import { formatDate, PlayStat } from "@/app/mypage/stats";

export default function RecentPlays({ plays }: { plays: PlayStat[] }) {
  return (
    <section className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 sm:px-5 sm:py-4">
        <h2 className="card-title">最近の遊技</h2>
        <Link href="/play" className="btn btn-ghost btn-sm">
          すべて見る
          <FiArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      {plays.length === 0 ? (
        <p className="py-12 text-center text-sm text-slate-400">
          まだ遊技記録がありません。
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {plays.map((p) => (
            <li key={p.id}>
              <Link
                href={`/play/${p.id}`}
                className="group flex items-center gap-3 px-3 py-2.5 sm:gap-4 sm:px-5 sm:py-3.5 transition-colors hover:bg-indigo-50/40"
              >
                <span className="w-20 shrink-0 text-xs tabular-nums text-slate-500">
                  {p.hasPlayDate ? formatDate(p.date) : "日付未設定"}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900">
                  {p.machineName ?? (
                    <span className="text-slate-400">遊技台 未設定</span>
                  )}
                </span>
                <span className="badge bg-indigo-50 text-indigo-700 tabular-nums">
                  平均 {p.average ?? "—"}
                </span>
                <FiChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-500 dark:group-hover:text-indigo-400" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
