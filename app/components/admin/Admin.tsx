import {
  FiActivity,
  FiCpu,
  FiLayers,
  FiMapPin,
  FiPlusSquare,
  FiUsers,
} from "react-icons/fi";
import type { DashboardData } from "@/app/admin/dashboard";
import Header from "./Header";
import AdminMenu from "./AdminMenu";
import AdminSummary from "./AdminSummary";
import ActivityChart from "./ActivityChart";
import PopularMachines from "./PopularMachines";
import RecentUsers from "./RecentUsers";

// 管理者メニューの項目
const adminMenuItems = [
  {
    href: "/admin/add-machine",
    icon: <FiPlusSquare className="h-5 w-5" />,
    accent: "bg-indigo-50 text-indigo-600 dark:text-indigo-400",
    title: "遊技台の管理",
    description: "遊技台の追加と、登録済みの台の確認を行います。",
  },
  {
    href: "/admin/stores",
    icon: <FiMapPin className="h-5 w-5" />,
    accent: "bg-amber-500/10 text-amber-600",
    title: "店舗の管理",
    description: "記録画面で選べる店舗の追加と、名前の編集を行います。",
  },
  {
    href: "/admin/user-management",
    icon: <FiUsers className="h-5 w-5" />,
    accent: "bg-emerald-50 text-emerald-600",
    title: "ユーザー管理",
    description: "ユーザー情報の閲覧や権限の変更を行います。",
  },
];

const Admin = ({ data }: { data: DashboardData }) => {
  const stats = [
    {
      label: "総ユーザー数",
      value: data.userCount.toLocaleString(),
      note: `直近7日 +${data.newUserCount.toLocaleString()}`,
      icon: <FiUsers className="h-4 w-4" />,
    },
    {
      label: "本日のアクティブユーザー",
      value: data.today.activeUsers.toLocaleString(),
      note: `本日の記録 ${data.today.records.toLocaleString()} 件`,
      icon: <FiActivity className="h-4 w-4" />,
    },
    {
      label: "総遊技数",
      value: data.playCount.toLocaleString(),
      note: `直近7日 +${data.newPlayCount.toLocaleString()}`,
      icon: <FiLayers className="h-4 w-4" />,
    },
    {
      label: "登録台数",
      value: data.machineCount.toLocaleString(),
      icon: <FiCpu className="h-4 w-4" />,
    },
  ];

  return (
    <div className="page-wide">
      <Header
        title="管理者ダッシュボード"
        description="サイト全体の利用状況の確認と管理を行います。"
      />

      <AdminSummary stats={stats} />

      <div className="mb-6 grid grid-cols-1 gap-3 sm:mb-10 sm:gap-6 lg:grid-cols-2">
        <div className="lg:col-span-2">
          <ActivityChart days={data.daily} />
        </div>
        <PopularMachines machines={data.machines} />
        <RecentUsers users={data.recentUsers} />
      </div>

      <AdminMenu menuItems={adminMenuItems} />
    </div>
  );
};

export default Admin;
