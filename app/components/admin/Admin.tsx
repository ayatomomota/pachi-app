import {
  FiActivity,
  FiAlertTriangle,
  FiBarChart2,
  FiCpu,
  FiPlusSquare,
  FiSettings,
  FiUsers,
} from "react-icons/fi";
import Header from "./Header";
import AdminMenu from "./AdminMenu";
import AdminSummary from "./AdminSummary";

const Admin = () => {
  // 管理者メニューの項目
  const adminMenuItems = [
    {
      href: "/admin/add-machine",
      icon: <FiPlusSquare className="h-5 w-5" />,
      accent: "bg-indigo-50 text-indigo-600 dark:text-indigo-400",
      title: "遊戯台の管理",
      description: "新しい遊戯台の追加や既存台の編集を行います。",
    },
    {
      href: "/admin/user-management",
      icon: <FiUsers className="h-5 w-5" />,
      accent: "bg-emerald-50 text-emerald-600",
      title: "ユーザー管理",
      description: "ユーザー情報の閲覧や権限の変更を行います。",
    },
    {
      href: "#", // TODO: 将来的に実装
      icon: <FiBarChart2 className="h-5 w-5" />,
      accent: "bg-violet-50 text-violet-600 dark:text-violet-400",
      title: "アナリティクス",
      description: "サイトのアクセス数や利用状況を確認します。",
    },
    {
      href: "#", // TODO: 将来的に実装
      icon: <FiSettings className="h-5 w-5" />,
      accent: "bg-slate-100 text-slate-600",
      title: "設定",
      description: "アプリケーションの全体的な設定を管理します。",
    },
  ];

  // 統計データのプレースホルダー
  const stats = [
    { label: "総ユーザー数", value: "1,234", icon: <FiUsers className="h-4 w-4" /> },
    { label: "登録台数", value: "56", icon: <FiCpu className="h-4 w-4" /> },
    { label: "本日のアクティブユーザー", value: "78", icon: <FiActivity className="h-4 w-4" /> },
    { label: "保留中のレポート", value: "3", icon: <FiAlertTriangle className="h-4 w-4" /> },
  ];

  return (
    <div className="page-wide">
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
  );
};

export default Admin;
