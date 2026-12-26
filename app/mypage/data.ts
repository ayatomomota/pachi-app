import { prisma } from "@/lib/prisma";
import { jstDateKey } from "@/lib/date";
import type { PlayStat } from "./stats";

// マイページ用のデータ取得（サーバー専用）
export const getMyPageData = async (userId: string) => {
  const [user, plays] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.play.findMany({
      where: { userId },
      include: {
        machine: true,
        store: true,
        records: { select: { diff: true } },
      },
      orderBy: { createdDate: "desc" },
    }),
  ]);
  const now = Date.now();
  // 登録日からの利用日数（登録日を1日目とする）
  const memberDays = user
    ? Math.max(1, Math.floor((now - user.createdDate.getTime()) / 86_400_000) + 1)
    : null;

  const stats = plays.map((p): PlayStat => {
    // 大当たり後の再開（diff が null）は回転数の記録に含めない
    const diffs = p.records.flatMap((r) => r.diff ?? []);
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
      recordCount: diffs.length,
      diffSum: diffs.reduce((sum, diff) => sum + diff, 0),
    };
  });
  return { user, memberDays, plays: stats, today: jstDateKey(now) };
};
