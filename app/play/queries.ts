import { prisma } from "@/lib/prisma";

// ユーザーの遊戯記録一覧を取得する（サーバー専用）
export const getPlays = async (userId: string) => {
  return prisma.play.findMany({
    where: { userId },
    include: { machine: true },
    orderBy: { id: "asc" },
  });
};
