import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

// サーバーコンポーネントからのみ呼ぶ（"use server" にするとクライアントから呼べてしまうため付けない）
export const getUsers = async () => {
  await requireAdmin();
  try {
    const users = await prisma.user.findMany({
      orderBy: {
        createdDate: "desc",
      },
    });
    return users;
  } catch (error) {
    console.error("Failed to fetch users:", error);
    throw new Error("ユーザーの取得に失敗しました。");
  }
};
