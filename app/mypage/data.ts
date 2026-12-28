import { prisma } from "@/lib/prisma";
import { jstDateKey } from "@/lib/date";
import { getAdjustments } from "@/lib/noriuchiData";
import { attachPlace, getMachines, getStores } from "../play/queries";
import type { PlayStat } from "./stats";

// マイページ用のデータ取得（サーバー専用）
export const getMyPageData = async (userId: string) => {
  // 回転数は DB で合計し、記録を 1 件ずつ読み込まない。
  // 大当たり後の再開は diff が null なので、件数にも合計にも入らない
  const [user, plays, totals, machines, stores, adjustments] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.play.findMany({
      where: { userId },
      orderBy: { createdDate: "desc" },
    }),
    prisma.record.groupBy({
      by: ["playId"],
      where: { play: { userId } },
      _count: { diff: true },
      _sum: { diff: true },
    }),
    getMachines(),
    getStores(),
    getAdjustments(userId),
  ]);
  const now = Date.now();
  // 登録日からの利用日数（登録日を1日目とする）
  const memberDays = user
    ? Math.max(1, Math.floor((now - user.createdDate.getTime()) / 86_400_000) + 1)
    : null;

  const totalOf = new Map(totals.map((t) => [t.playId, t]));
  const stats = attachPlace(plays, machines, stores).map((p): PlayStat => {
    const total = totalOf.get(p.id);
    return {
      id: p.id,
      // 遊技日は UTC の 0 時で保存している。未設定なら作成日（日本時間）を使う
      dateKey: p.playDate
        ? p.playDate.toISOString().slice(0, 10)
        : jstDateKey(p.createdDate.getTime()),
      hasPlayDate: p.playDate !== null,
      machine: p.machine,
      store: p.store,
      investment: p.investment,
      payout: p.payout,
      recordCount: total?._count.diff ?? 0,
      diffSum: total?._sum.diff ?? 0,
    };
  });
  return {
    user,
    memberDays,
    plays: stats,
    adjustments,
    today: jstDateKey(now),
  };
};
