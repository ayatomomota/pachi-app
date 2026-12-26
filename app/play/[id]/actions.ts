import { prisma } from "@/lib/prisma";
import { getMachines, getStores } from "../queries";

// 記録詳細に必要なデータを取得する（本人の遊技記録のみ。他人の ID を指定しても null）
// include を使うと DB との往復が直列に増えるため、個別のクエリを並列で実行する
export const getPlayDetail = async (id: string, userId: string) => {
  const [play, records, machines, stores] = await Promise.all([
    prisma.play.findFirst({ where: { id, userId } }),
    prisma.record.findMany({
      where: { playId: id, play: { userId } },
      orderBy: { createdAt: "asc" },
    }),
    getMachines(),
    getStores(),
  ]);
  if (!play) return null;

  const machine = machines.find((m) => m.id === play.machineId) ?? null;
  const store = stores.find((s) => s.id === play.storeId) ?? null;
  return { play: { ...play, machine, store, records }, machines, stores };
};
