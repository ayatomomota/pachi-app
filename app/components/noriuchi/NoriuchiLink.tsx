import Link from "next/link";
import { FiCheck, FiChevronRight, FiUsers } from "react-icons/fi";
import { formatSigned } from "@/lib/balance";
import type { NoriuchiSummary } from "@/lib/noriuchi";

// ノリ打ちの要約（合計と自分の取り分）。押すと詳細を開く
export default function NoriuchiLink({ item }: { item: NoriuchiSummary }) {
  const [, month, day] = item.dateKey.split("-").map(Number);

  return (
    <Link
      href={`/noriuchi/${item.id}`}
      className="card flex items-center gap-2.5 px-3 py-2 transition-shadow hover:shadow-md"
    >
      <FiUsers className="h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-400" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500">
          <span className="font-semibold text-slate-700">
            {month}/{day} ノリ打ち
          </span>
          {item.memberCount}人
          {item.isSettled ? (
            <span className="inline-flex items-center gap-0.5 font-medium text-emerald-600">
              <FiCheck className="h-3 w-3" aria-hidden />
              精算済み
            </span>
          ) : (
            <span className="font-medium text-indigo-600 dark:text-indigo-400">
              精算前
            </span>
          )}
        </p>
        <p className="flex flex-wrap gap-x-3 text-sm tabular-nums text-slate-700">
          <span>
            合計 <b>{formatSigned(item.balance)}円</b>
          </span>
          <span>
            取り分{" "}
            <b className={item.share < 0 ? "text-rose-600" : "text-slate-900"}>
              {formatSigned(item.share)}円
            </b>
          </span>
        </p>
      </div>
      <FiChevronRight className="h-4 w-4 shrink-0 text-slate-300" aria-hidden />
    </Link>
  );
}
