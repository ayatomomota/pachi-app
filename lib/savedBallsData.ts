import { prisma } from "@/lib/prisma";
import type { SavedBallsMap } from "@/lib/savedBalls";

// 貯玉の残高の読み書き（サーバー専用）。
// 残高 = SavedBalls.base + 遊技ごとの「預けた玉 − 使った玉」の合計

export const getSavedBalls = async (userId: string): Promise<SavedBallsMap> => {
  const rows = await prisma.$queryRaw<{ storeId: string; balls: number }[]>`
    SELECT "storeId", SUM(balls)::int AS balls FROM (
      SELECT "storeId", COALESCE("savedAdded", 0) - COALESCE("savedUsed", 0) AS balls
      FROM "Play"
      WHERE "userId" = ${userId} AND "storeId" IS NOT NULL
        AND ("savedAdded" IS NOT NULL OR "savedUsed" IS NOT NULL)
      UNION ALL
      SELECT "storeId", base FROM "SavedBalls" WHERE "userId" = ${userId}
    ) t GROUP BY "storeId"`;
  return Object.fromEntries(rows.map((r) => [r.storeId, r.balls]));
};

// 残高を balls に合わせる（遊技の記録は変えず、差を base に入れる）
export const setSavedBalls = (userId: string, storeId: string, balls: number) =>
  prisma.$executeRaw`
    INSERT INTO "SavedBalls" ("userId", "storeId", base)
    SELECT ${userId}, ${storeId}, ${balls}::int - COALESCE(SUM(
      COALESCE("savedAdded", 0) - COALESCE("savedUsed", 0)
    ), 0)::int
    FROM "Play" WHERE "userId" = ${userId} AND "storeId" = ${storeId}
    ON CONFLICT ("userId", "storeId") DO UPDATE SET base = EXCLUDED.base`;
