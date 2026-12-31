import { prisma } from "@/lib/prisma";
import { jstDateKey } from "@/lib/date";
import { getAdjustments } from "@/lib/noriuchiData";
import { getSavedBalls } from "@/lib/savedBallsData";
import { attachPlace, getMachines, getStores } from "../play/queries";
import type { PlayStat } from "./stats";

// 集計に使う遊技とノリ打ちの精算（サーバー専用）
export const getPlayStats = async (userId: string) => {
  // 回転数は DB で合計し、記録を 1 件ずつ読み込まない。
  // 大当たり後の再開は diff が null なので、件数にも合計にも入らない
  const [plays, totals, machines, stores, adjustments] = await Promise.all([
    prisma.play.findMany({
      where: { userId },
      orderBy: { createdDate: "desc" },
    }),
    prisma.record.groupBy({
      by: ["playId", "source"],
      where: { play: { userId } },
      _count: { diff: true },
      _sum: { diff: true },
    }),
    getMachines(),
    getStores(),
    getAdjustments(userId),
  ]);

  const totalsOf = new Map<string, typeof totals>();
  for (const t of totals) {
    totalsOf.set(t.playId, [...(totalsOf.get(t.playId) ?? []), t]);
  }
  const stats = attachPlace(plays, machines, stores).map((p): PlayStat => {
    const rows = totalsOf.get(p.id) ?? [];
    const countOf = (items: typeof rows) =>
      items.reduce((sum, t) => sum + t._count.diff, 0);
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
      recordCount: countOf(rows),
      ballCount: countOf(rows.filter((t) => t.source !== "CASH")),
      diffSum: rows.reduce((sum, t) => sum + (t._sum.diff ?? 0), 0),
    };
  });
  return { plays: stats, adjustments, stores, today: jstDateKey(Date.now()) };
};

// マイページ用のデータ取得（サーバー専用）
export const getMyPageData = async (userId: string) => {
  const [user, stats, savedBalls] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    getPlayStats(userId),
    getSavedBalls(userId),
  ]);
  // 登録日からの利用日数（登録日を1日目とする）
  const memberDays = user
    ? Math.max(
        1,
        Math.floor((Date.now() - user.createdDate.getTime()) / 86_400_000) + 1
      )
    : null;
  return { user, memberDays, savedBalls, ...stats };
};
