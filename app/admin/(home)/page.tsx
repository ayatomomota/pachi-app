import Admin from "@/app/components/admin/Admin";
import AdminMenu, { getMenuItems } from "@/app/components/admin/AdminMenu";
import Header from "@/app/components/admin/Header";
import { getCurrentUser, isAdmin, requirePermission } from "@/lib/auth";
import { getDashboardData } from "../dashboard";

export default async function AdminPage() {
  const permissions = await requirePermission();
  if (await isAdmin(await getCurrentUser())) {
    return <Admin data={await getDashboardData()} />;
  }

  // 統計には他のユーザーの情報が含まれるため、管理者以外にはメニューだけを見せる
  return (
    <div className="page-wide">
      <Header
        title="管理ページ"
        description="許可されている管理機能を使えます。"
      />
      <AdminMenu menuItems={getMenuItems(permissions, false)} />
    </div>
  );
}
