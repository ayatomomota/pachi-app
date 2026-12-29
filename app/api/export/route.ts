import { attachPlace, getMachines, getStores } from "@/app/play/queries";
import { authorizeApi } from "@/lib/auth";
import { balanceOf } from "@/lib/balance";
import { toCsv } from "@/lib/csv";
import { jstDateKey } from "@/lib/date";
import { prisma } from "@/lib/prisma";
import { rateOf } from "@/lib/savedBalls";

const HEADER = [
  "遊技日",
  "店舗",
  "台番号",
  "遊技台",
  "ボーダー",
  "遊技開始回転数",
  "回転数の合計",
  "平均回転数",
  "投資（円）",
  "回収（円）",
  "収支（円）",
  "使った貯玉（玉）",
  "預けた玉（玉）",
  "換金率（100円あたりの玉数）",
  "ノリ打ち",
  "メモ",
];

// 自分の遊技の記録を、古い順の CSV で返す
export async function GET() {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const [plays, totals, machines, stores] = await Promise.all([
    prisma.play.findMany({
      where: { userId: user.id },
      orderBy: { createdDate: "asc" },
    }),
    prisma.record.groupBy({
      by: ["playId"],
      where: { play: { userId: user.id } },
      _sum: { diff: true },
    }),
    getMachines(),
    getStores(),
  ]);
  const rotationsOf = new Map(totals.map((t) => [t.playId, t._sum.diff]));

  const rows = attachPlace(plays, machines, stores)
    .map((play) => ({
      ...play,
      // 遊技日が未設定なら、遊技履歴と同じく作成日（日本時間）を使う
      dateKey: play.playDate
        ? play.playDate.toISOString().slice(0, 10)
        : jstDateKey(play.createdDate.getTime()),
    }))
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
    .map((p) => [
      p.dateKey,
      p.store?.name ?? null,
      p.seatNumber,
      p.machine?.name ?? null,
      p.machine?.border ?? null,
      p.startCount,
      rotationsOf.get(p.id) ?? null,
      p.average,
      p.investment,
      p.payout,
      balanceOf(p),
      p.savedUsed,
      p.savedAdded,
      p.savedUsed || p.savedAdded ? rateOf(p.ballRate) : null,
      p.noriuchiId ? "○" : null,
      p.memo,
    ]);

  return new Response(toCsv([HEADER, ...rows]), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="pachi-records.csv"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
