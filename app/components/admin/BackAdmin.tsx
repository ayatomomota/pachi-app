import Link from "next/link";
import { FiChevronLeft } from "react-icons/fi";

const BackAdmin = () => {
  return (
    <Link
      href="/admin"
      className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 mb-4"
    >
      <FiChevronLeft className="w-5 h-5 mr-1" />
      管理者ダッシュボードに戻る
    </Link>
  );
};

export default BackAdmin;
