import Link from "next/link";
import { FiChevronLeft } from "react-icons/fi";

type Props = { href: string; children: React.ReactNode };

// 1 つ上の画面に戻るリンク（画面の一番上に置く）
export default function BackLink({ href, children }: Props) {
  return (
    <Link
      href={href}
      className="mb-1 inline-flex items-center gap-1 text-sm font-medium text-slate-500 py-1 sm:mb-4 transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
    >
      <FiChevronLeft className="h-4 w-4" />
      {children}
    </Link>
  );
}
