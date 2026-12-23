"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { parsePlayerName } from "@/lib/playerName";

// ログイン中のユーザー自身のプレイヤー名を変更する（空文字で未設定に戻す）
export async function updatePlayerName(
  input: string
): Promise<{ error?: string }> {
  const user = await requireUser();
  if (typeof input !== "string") return { error: "入力内容が不正です。" };

  const { name, error } = parsePlayerName(input);
  if (error !== undefined) return { error };

  try {
    const { count } = await prisma.user.updateMany({
      where: { id: user.id },
      data: { name },
    });
    if (count === 0) return { error: "ユーザーが見つかりません。" };
  } catch (err) {
    console.error("Failed to update player name:", err);
    return { error: "プレイヤー名の変更に失敗しました。" };
  }

  // ヘッダーなど全画面の表示を更新する
  revalidatePath("/", "layout");
  return {};
}
