import Link from "next/link";
import { FiCalendar, FiChevronRight } from "react-icons/fi";

// 年間のまとめを開く。year は最初に表示する年
export default function YearLink({ year }: { year: number }) {
  return (
    <Link
      href="/mypage/year"
      className="card flex items-center gap-2.5 px-3 py-2.5 transition-shadow hover:shadow-md sm:px-5 sm:py-4"
    >
      <FiCalendar className="h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-400" aria-hidden />
      <span className="text-sm font-semibold text-slate-900">年間のまとめ</span>
      <span className="ml-auto text-right text-sm tabular-nums text-slate-700">
        {year}年
      </span>
      <FiChevronRight className="h-4 w-4 shrink-0 text-slate-300" aria-hidden />
    </Link>
  );
}
