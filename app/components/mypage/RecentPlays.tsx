import Link from "next/link";
import { FiArrowRight, FiChevronRight } from "react-icons/fi";
import { formatDate, PlayStat, weightedAverage } from "@/app/mypage/stats";
import BalanceBadge from "../play/BalanceBadge";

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
      <ul className="divide-y divide-slate-100">
        {plays.map((p) => (
          <li key={p.id}>
            <Link
              href={`/play/${p.id}`}
              className="flex items-center gap-3 px-3 py-2 transition-colors hover:bg-indigo-50/40 sm:px-5"
            >
              <span className="min-w-0 flex-1">
                <span
                  className={`block truncate text-sm font-medium ${p.machine ? "text-slate-900" : "text-slate-500"}`}
                >
                  {p.machine?.name ?? "遊技台 未設定"}
                </span>
                <span className="block text-xs tabular-nums text-slate-500">
                  {p.hasPlayDate ? formatDate(p.dateKey) : "日付未設定"}・平均{" "}
                  {weightedAverage([p]) ?? "—"} 回
                </span>
              </span>
              <BalanceBadge money={p} />
              <FiChevronRight className="h-4 w-4 shrink-0 text-slate-300" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
