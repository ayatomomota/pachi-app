import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { jstDateKey } from "@/lib/date";

// 管理者ダッシュボード用のデータ取得（サーバー専用）

const DAY_MS = 86_400_000;
const JST_OFFSET_MS = 9 * 3_600_000;

export type DayStat = {
  key: string; // YYYY-MM-DD（日本時間）
  label: string; // 12/23
  plays: number; // その日に作成された遊技の件数（遊技の日付ではなく、作成した日時で数える）
  activeUsers: number;
};

export const getDashboardData = async (days = 14) => {
  await requireAdmin();

  const now = Date.now();
  // 日本時間の今日 0 時（UTC の時刻として表したもの）
  const today =
    Math.floor((now + JST_OFFSET_MS) / DAY_MS) * DAY_MS - JST_OFFSET_MS;
  const since = new Date(today - (days - 1) * DAY_MS);
  const weekAgo = new Date(today - 6 * DAY_MS);

  const [
    userCount,
    newUserCount,
    machineCount,
    playCount,
    newPlayCount,
    activity,
    machines,
    recentUsers,
    users,
    recentPlays,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdDate: { gte: weekAgo } } }),
    prisma.machine.count(),
    prisma.play.count(),
    prisma.play.count({ where: { createdDate: { gte: weekAgo } } }),
    // 列は UTC の timestamp なので、比較値も UTC に揃える（DB のタイムゾーン設定に依存させない）
    // 遊技数は、総遊技数の「直近7日」と同じく、作成した日時で数える
    // 遊技の作成または回転数の記録があったユーザーを、その日のアクティブユーザーとする
    prisma.$queryRaw<{ day: string; plays: number; activeUsers: number }[]>`
      SELECT to_char(e.at + interval '9 hours', 'YYYY-MM-DD') AS day,
             sum(e.play)::int AS plays,
             count(DISTINCT e.uid)::int AS "activeUsers"
      FROM (
        SELECT r."createdAt" AS at, p."userId" AS uid, 0 AS play
        FROM "Record" r JOIN "Play" p ON p.id = r."playId"
        WHERE r."createdAt" >= ${since}::timestamptz AT TIME ZONE 'UTC'
        UNION ALL
        SELECT "createdDate", "userId", 1
        FROM "Play"
        WHERE "createdDate" >= ${since}::timestamptz AT TIME ZONE 'UTC'
      ) e
      GROUP BY 1`,
    prisma.machine.findMany({
      where: { plays: { some: {} } },
      select: { id: true, name: true, _count: { select: { plays: true } } },
      orderBy: [{ plays: { _count: "desc" } }, { name: "asc" }],
      take: 5,
    }),
    prisma.user.findMany({
      select: { id: true, name: true, email: true, createdDate: true, role: true },
      orderBy: { createdDate: "desc" },
      take: 5,
    }),
    prisma.user.findMany({
      select: { id: true, name: true, email: true, _count: { select: { plays: true } } },
      orderBy: [{ plays: { _count: "desc" } }, { createdDate: "asc" }],
    }),
    prisma.play.groupBy({
      by: ["userId"],
      where: { createdDate: { gte: weekAgo } },
      _count: true,
    }),
  ]);

  const recentCountOf = new Map(recentPlays.map((r) => [r.userId, r._count]));

  // 利用のない日も 0 として含める
  const byDay = new Map(activity.map((a) => [a.day, a]));
  const daily: DayStat[] = Array.from({ length: days }, (_, i) => {
    const key = jstDateKey(since.getTime() + i * DAY_MS);
    const [, month, day] = key.split("-").map(Number);
    return {
      key,
      label: `${month}/${day}`,
      plays: byDay.get(key)?.plays ?? 0,
      activeUsers: byDay.get(key)?.activeUsers ?? 0,
    };
  });

  return {
    userCount,
    newUserCount,
    machineCount,
    playCount,
    newPlayCount,
    daily,
    today: daily[daily.length - 1],
    machines: machines.map((m) => ({
      id: m.id,
      name: m.name,
      playCount: m._count.plays,
    })),
    userPlays: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      playCount: u._count.plays,
      recentCount: recentCountOf.get(u.id) ?? 0,
    })),
    recentUsers: recentUsers.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      createdDate: u.createdDate,
      isAdmin: u.role === "ADMIN",
    })),
  };
};

export type DashboardData = Awaited<ReturnType<typeof getDashboardData>>;
