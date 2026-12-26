import { prisma } from "@/lib/prisma";

// ユーザーの遊技記録一覧を取得する（サーバー専用）
export const getPlays = async (userId: string) => {
  return prisma.play.findMany({
    where: { userId },
    include: { machine: true },
    orderBy: { createdDate: "asc" },
  });
};

// 遊技台の一覧を名前順で取得する（サーバー専用）
export const getMachines = async () =>
  prisma.machine.findMany({ orderBy: { name: "asc" } });
