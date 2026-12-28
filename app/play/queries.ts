import { prisma } from "@/lib/prisma";
import { getAdjustments, getNoriuchiSummaries } from "@/lib/noriuchiData";
import { getSavedBalls } from "@/lib/savedBallsData";
import type { Machine, Store } from "@/types";

// 遊技台の一覧を名前順で取得する（サーバー専用）
export const getMachines = async () =>
  prisma.machine.findMany({ orderBy: { name: "asc" } });

// 店舗の一覧を名前順で取得する（サーバー専用）
export const getStores = async () =>
  prisma.store.findMany({ orderBy: { name: "asc" } });

// 遊技に、取得済みの一覧から遊技台と店舗を付ける。
// include を使うと DB との往復が直列に増えるため、別々に並列で取得してここで組み合わせる
export const attachPlace = <
  P extends { machineId: string | null; storeId: string | null },
>(
  plays: P[],
  machines: Machine[],
  stores: Store[]
) => {
  const machineOf = new Map(machines.map((m) => [m.id, m]));
  const storeOf = new Map(stores.map((s) => [s.id, s]));
  return plays.map((p) => ({
    ...p,
    machine: machineOf.get(p.machineId ?? "") ?? null,
    store: storeOf.get(p.storeId ?? "") ?? null,
  }));
};

// 遊技履歴に必要なデータを取得する（サーバー専用。並び順は画面側で決める）
export const getPlayList = async (userId: string) => {
  const [plays, machines, stores, noriuchis, adjustments, savedBalls] = await Promise.all([
    prisma.play.findMany({ where: { userId } }),
    getMachines(),
    getStores(),
    getNoriuchiSummaries(userId, { openOnly: true }),
    getAdjustments(userId),
    getSavedBalls(userId),
  ]);
  return {
    plays: attachPlace(plays, machines, stores),
    machines,
    stores,
    savedBalls,
    noriuchis, // 精算していないノリ打ち
    adjustments,
  };
};
