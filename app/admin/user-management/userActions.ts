"use server";

import { revalidatePath } from "next/cache";
import type { Permission, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { parsePermissions } from "@/lib/permissions";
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

// ロールと個別の権限。管理者はすべての操作ができるため、個別の権限は空で保存する
export type UserAccess = { role: "USER" | "ADMIN"; permissions: Permission[] };

const parseAccess = (input: UserAccess): UserAccess | null => {
  if (input?.role === "ADMIN") return { role: "ADMIN", permissions: [] };
  const permissions = parsePermissions(input?.permissions);
  return input?.role === "USER" && permissions
    ? { role: "USER", permissions }
    : null;
};

// ユーザーのプレイヤー名と権限を変更する（管理者のみ。名前は空文字で未設定に戻す）
// 権限を変えていないときは access を null にする（別の管理者が同時に変えた権限を、古い内容で上書きしないため）
// サーバーアクションは直接呼び出せるため、引数の型も実行時に検証する
export async function updateUser(
  userId: string,
  nameInput: string,
  accessInput: UserAccess | null
): Promise<ActionResult> {
  const currentUser = await requireAdmin();

  if (typeof userId !== "string" || typeof nameInput !== "string") {
    return { error: "入力内容が不正です。" };
  }
  const { name, error } = parsePlayerName(nameInput);
  if (error !== undefined) return { error };
  const access = accessInput === null ? null : parseAccess(accessInput);
  if (accessInput !== null && !access) return { error: "入力内容が不正です。" };
  if (access && userId === currentUser.id) {
    return { error: "自分自身の権限は変更できません。" };
  }

  const save = async (tx: Prisma.TransactionClient): Promise<ActionResult> => {
    const { count } = await tx.user.updateMany({
      where: { id: userId },
      data: { name, ...access },
    });
    return count === 0 ? { error: "ユーザーが見つかりません。" } : {};
  };

  try {
    const result = access
      ? await withAdminLock(currentUser.id, save)
      : await save(prisma);
    if (result.error) return result;
  } catch (err) {
    console.error("Failed to update user:", err);
    return { error: "ユーザーの変更に失敗しました。" };
  }

  // 自分の名前を変更した場合にヘッダーも更新する
  revalidatePath("/", "layout");
  return {};
}

// ユーザーを削除する（管理者のみ。遊技記録とログイン情報もすべて削除され、元に戻せない）
export async function deleteUser(userId: string): Promise<{ error?: string }> {
  const currentUser = await requireAdmin();

  if (typeof userId !== "string") return { error: "入力内容が不正です。" };
  if (userId === currentUser.id) {
    return { error: "自分自身は削除できません。" };
  }

  try {
    // 片方だけ残ると「ログインできるがデータがない」状態になるため、まとめて削除する
    // （遊技・記録は User から、Google 連携・セッションは auth.users から連鎖して消える）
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
