"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { isFixedAdmin, requireAdmin } from "@/lib/auth";

// ユーザーのロールを変更する（管理者のみ）
// サーバーアクションは直接呼び出せるため、引数の型も実行時に検証する
export async function updateUserRole(
  userId: string,
  role: "USER" | "ADMIN"
): Promise<{ error?: string }> {
  const currentUser = await requireAdmin();

  if (typeof userId !== "string" || (role !== "USER" && role !== "ADMIN")) {
    return { error: "入力内容が不正です。" };
  }
  if (userId === currentUser.id) {
    return { error: "自分自身のロールは変更できません。" };
  }

  try {
    const target = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });
    if (!target) return { error: "ユーザーが見つかりません。" };
    if (isFixedAdmin(target.email)) {
      return { error: "固定管理者のロールは変更できません。" };
    }

    await prisma.user.update({ where: { id: userId }, data: { role } });
  } catch (error) {
    console.error("Failed to update user role:", error);
    return { error: "ロールの変更に失敗しました。" };
  }

  revalidatePath("/admin/user-management");
  return {};
}
