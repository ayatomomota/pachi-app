import Link from "next/link";
import { FiChevronLeft } from "react-icons/fi";

const BackAdmin = () => {
  return (
    <Link
      href="/admin"
      className="mb-1 inline-flex items-center gap-1 text-sm font-medium text-slate-500 py-1 sm:mb-4 transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
    >
      <FiChevronLeft className="h-4 w-4" />
      管理者ダッシュボードに戻る
    </Link>
  );
};

export default BackAdmin;
