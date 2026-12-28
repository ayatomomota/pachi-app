import { prisma } from "@/lib/prisma";
import { getPlayNoriuchi } from "@/lib/noriuchiData";
import { getSavedBalls } from "@/lib/savedBallsData";
import { attachPlace, getMachines, getStores } from "../queries";

// 記録詳細に必要なデータを取得する（本人の遊技記録のみ。他人の ID を指定しても null）
// include を使うと DB との往復が直列に増えるため、個別のクエリを並列で実行する
export const getPlayDetail = async (id: string, userId: string) => {
  const [play, records, machines, stores, noriuchi, savedBalls] = await Promise.all([
    prisma.play.findFirst({ where: { id, userId } }),
    prisma.record.findMany({
      where: { playId: id, play: { userId } },
      orderBy: { createdAt: "asc" },
    }),
    getMachines(),
    getStores(),
    getPlayNoriuchi(id, userId),
    getSavedBalls(userId),
  ]);
  if (!play) return null;

  const [placed] = attachPlace([play], machines, stores);
  return {
    play: { ...placed, records },
    machines,
    stores,
    noriuchi,
    savedBalls,
  };
};
