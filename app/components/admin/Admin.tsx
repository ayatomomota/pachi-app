import {
  FiActivity,
  FiCpu,
  FiLayers,
  FiUsers,
} from "react-icons/fi";
import type { DashboardData } from "@/app/admin/dashboard";
import { ALL_PERMISSIONS } from "@/lib/permissions";
import Header from "./Header";
import AdminMenu, { getMenuItems } from "./AdminMenu";
import AdminSummary from "./AdminSummary";
import ActivityChart from "./ActivityChart";
import PopularMachines from "./PopularMachines";
import RecentUsers from "./RecentUsers";
import UserPlayCounts from "./UserPlayCounts";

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
      note: `本日の遊技 ${data.today.plays.toLocaleString()} 件`,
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
        <div className="lg:col-span-2">
          <UserPlayCounts users={data.userPlays} />
        </div>
        <PopularMachines machines={data.machines} />
        <RecentUsers users={data.recentUsers} />
      </div>

      <AdminMenu menuItems={getMenuItems(ALL_PERMISSIONS, true)} />
    </div>
  );
};

export default Admin;
