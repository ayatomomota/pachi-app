"use client";
import { useLinkStatus } from "next/link";
import { FiChevronRight } from "react-icons/fi";

// スマホ幅では矢印を省いて、記録の内容を広く表示する。
// 記録詳細への移動中はスピナーを表示する（Link の子として使う）
export default function LinkPendingIcon() {
  const { pending } = useLinkStatus();
  return pending ? (
    <span
      role="status"
      aria-label="読み込み中"
      className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent"
    />
  ) : (
    <FiChevronRight className="hidden h-5 w-5 shrink-0 text-slate-300 transition-transform sm:block group-hover:translate-x-0.5 group-hover:text-indigo-500 dark:group-hover:text-indigo-400" />
  );
}
