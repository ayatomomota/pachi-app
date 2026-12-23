import { prisma } from "@/lib/prisma";
import { isFixedAdmin, requireAdmin } from "@/lib/auth";

// サーバーコンポーネントからのみ呼ぶ（"use server" にするとクライアントから呼べてしまうため付けない）
export const getUsers = async () => {
  const currentUser = await requireAdmin();
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, createdDate: true, role: true },
      orderBy: {
        createdDate: "desc",
      },
    });
    return users.map((user) => ({
      ...user,
      isFixedAdmin: isFixedAdmin(user.email),
      isSelf: user.id === currentUser.id,
    }));
  } catch (error) {
    console.error("Failed to fetch users:", error);
    throw new Error("ユーザーの取得に失敗しました。");
  }
};
