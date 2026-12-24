import { requireAdmin } from "@/lib/auth";

// 管理画面配下はすべてサーバー側で管理者チェックを行う（管理者以外は 404）
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return children;
}
