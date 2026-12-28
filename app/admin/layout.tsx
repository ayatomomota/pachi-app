import { requirePermission } from "@/lib/auth";

// 管理画面配下は、管理者か、何かの権限を持つユーザーだけが開ける（それ以外は 404）。
// 画面ごとに必要な権限は、各ページで確認する
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requirePermission();
  return children;
}
