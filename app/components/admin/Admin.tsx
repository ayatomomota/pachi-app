import { FiBarChart2, FiPlusSquare, FiSettings, FiUsers } from "react-icons/fi";
import Header from "./Header";
import AdminMenu from "./AdminMenu";
import AdminSummary from "./AdminSummary";

const Admin = () => {
  // 管理者メニューの項目
  const adminMenuItems = [
    {
      href: "/admin/add-machine",
      icon: <FiPlusSquare className="w-8 h-8 text-blue-500" />,
      title: "遊戯台の管理",
      description: "新しい遊戯台の追加や既存台の編集を行います。",
    },
    {
      href: "/admin/user-management",
      icon: <FiUsers className="w-8 h-8 text-green-500" />,
      title: "ユーザー管理",
      description: "ユーザー情報の閲覧や権限の変更を行います。",
    },
    {
      href: "#", // TODO: 将来的に実装
      icon: <FiBarChart2 className="w-8 h-8 text-purple-500" />,
      title: "アナリティクス",
      description: "サイトのアクセス数や利用状況を確認します。",
    },
    {
      href: "#", // TODO: 将来的に実装
      icon: <FiSettings className="w-8 h-8 text-gray-500" />,
      title: "設定",
      description: "アプリケーションの全体的な設定を管理します。",
    },
  ];

  // 統計データのプレースホルダー
  const stats = [
    { label: "総ユーザー数", value: "1,234" },
    { label: "登録台数", value: "56" },
    { label: "本日のアクティブユーザー", value: "78" },
    { label: "保留中のレポート", value: "3" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* 管理者ヘッダー */}
        <Header
          title="管理者ダッシュボード"
          description="サイト全体の管理と設定を行います。"
        />

        {/* 統計サマリー */}
        <AdminSummary stats={stats} />

        {/* 管理ツールメニュー */}
        <AdminMenu menuItems={adminMenuItems} />
      </div>
    </div>
  );
};

export default Admin;
