import { prisma } from "@/lib/prisma";

// ユーザーの遊技記録一覧を取得する（サーバー専用。並び順は画面側で決める）
export const getPlays = async (userId: string) => {
  return prisma.play.findMany({
    where: { userId },
    include: { machine: true, store: true },
  });
};

// 遊技台の一覧を名前順で取得する（サーバー専用）
export const getMachines = async () =>
  prisma.machine.findMany({ orderBy: { name: "asc" } });

// 店舗の一覧を名前順で取得する（サーバー専用）
export const getStores = async () =>
  prisma.store.findMany({ orderBy: { name: "asc" } });
