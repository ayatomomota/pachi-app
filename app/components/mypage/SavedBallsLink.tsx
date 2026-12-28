import Link from "next/link";
import { FiArchive, FiChevronRight } from "react-icons/fi";
import { type SavedBallsMap, totalSavedYen } from "@/lib/savedBalls";
import type { Store } from "@/types";

type Props = { stores: Store[]; savedBalls: SavedBallsMap };

// 貯玉の合計。押すと店舗ごとの残高を開く
export default function SavedBallsLink({ stores, savedBalls }: Props) {
  const total = Object.values(savedBalls).reduce((sum, n) => sum + n, 0);

  return (
    <Link
      href="/saved-balls"
      className="card flex items-center gap-2.5 px-3 py-2.5 transition-shadow hover:shadow-md sm:px-5 sm:py-4"
    >
      <FiArchive className="h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-400" aria-hidden />
      <span className="text-sm font-semibold text-slate-900">貯玉</span>
      <span className="ml-auto text-right text-sm tabular-nums text-slate-700">
        {total === 0
          ? "残高を登録"
          : `${total.toLocaleString("ja-JP")}玉（約${totalSavedYen(stores, savedBalls).toLocaleString("ja-JP")}円）`}
      </span>
      <FiChevronRight className="h-4 w-4 shrink-0 text-slate-300" aria-hidden />
    </Link>
  );
}
