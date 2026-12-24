"use server";

import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { parsePlayerName } from "@/lib/playerName";

type ActionResult = { error?: string };

// 管理者を減らしうる操作を 1 件ずつ実行する
// 自分自身は対象にできないため操作者は必ず管理者として残るが、管理者同士が同時に
// 解除・削除し合うと全員いなくなるので、行をロックして操作者がまだ管理者かを確認し直す
const withAdminLock = (
  operatorId: string,
  operation: (tx: Prisma.TransactionClient) => Promise<ActionResult>
) =>
  prisma.$transaction(async (tx): Promise<ActionResult> => {
    const admins = await tx.$queryRaw<{ id: string }[]>`
      SELECT id FROM "User" WHERE role = 'ADMIN' ORDER BY id FOR UPDATE`;
    if (!admins.some((admin) => admin.id === operatorId)) {
      return { error: "管理者権限がありません。" };
    }
    return operation(tx);
  });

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
    const result = await withAdminLock(currentUser.id, async (tx) => {
      const { count } = await tx.user.updateMany({
        where: { id: userId },
        data: { role },
      });
      return count === 0 ? { error: "ユーザーが見つかりません。" } : {};
    });
    if (result.error) return result;
  } catch (error) {
    console.error("Failed to update user role:", error);
    return { error: "ロールの変更に失敗しました。" };
  }

  revalidatePath("/admin/user-management");
  return {};
}

// ユーザーのプレイヤー名を変更する（管理者のみ。空文字で未設定に戻す）
export async function updateUserName(
  userId: string,
  input: string
): Promise<{ error?: string }> {
  await requireAdmin();

  if (typeof userId !== "string" || typeof input !== "string") {
    return { error: "入力内容が不正です。" };
  }
  const { name, error } = parsePlayerName(input);
  if (error !== undefined) return { error };

  try {
    const { count } = await prisma.user.updateMany({
      where: { id: userId },
      data: { name },
    });
    if (count === 0) return { error: "ユーザーが見つかりません。" };
  } catch (err) {
    console.error("Failed to update user name:", err);
    return { error: "プレイヤー名の変更に失敗しました。" };
  }

  // 自分の名前を変更した場合にヘッダーも更新する
  revalidatePath("/", "layout");
  return {};
}

// ユーザーを削除する（管理者のみ。遊戯記録とログイン情報もすべて削除され、元に戻せない）
export async function deleteUser(userId: string): Promise<{ error?: string }> {
  const currentUser = await requireAdmin();

  if (typeof userId !== "string") return { error: "入力内容が不正です。" };
  if (userId === currentUser.id) {
    return { error: "自分自身は削除できません。" };
  }

  try {
    // 片方だけ残ると「ログインできるがデータがない」状態になるため、まとめて削除する
    // （遊戯・記録は User から、Google 連携・セッションは auth.users から連鎖して消える）
    const result = await withAdminLock(currentUser.id, async (tx) => {
      const { count } = await tx.user.deleteMany({ where: { id: userId } });
      if (count === 0) return { error: "ユーザーが見つかりません。" };
      await tx.$executeRaw`DELETE FROM auth.users WHERE id::text = ${userId}`;
      return {};
    });
    if (result.error) return result;
  } catch (error) {
    console.error("Failed to delete user:", error);
    return { error: "ユーザーの削除に失敗しました。" };
  }

  revalidatePath("/admin", "layout");
  return {};
}
