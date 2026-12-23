import { prisma } from "@/lib/prisma";
import { isFixedAdmin, requireAdmin } from "@/lib/auth";

// 管理者ダッシュボード用のデータ取得（サーバー専用）

const DAY_MS = 86_400_000;
const JST_OFFSET_MS = 9 * 3_600_000;

export type DayStat = {
  key: string; // YYYY-MM-DD（日本時間）
  label: string; // 12/23
  records: number;
  activeUsers: number;
};

// 日本時間での日付（YYYY-MM-DD）
const jstDateKey = (time: number) =>
  new Date(time + JST_OFFSET_MS).toISOString().slice(0, 10);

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
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdDate: { gte: weekAgo } } }),
    prisma.machine.count(),
    prisma.play.count(),
    prisma.play.count({ where: { createdDate: { gte: weekAgo } } }),
    // 列は UTC の timestamp なので、比較値も UTC に揃える（DB のタイムゾーン設定に依存させない）
    // 遊戯の作成または回転数の記録があったユーザーを、その日のアクティブユーザーとする
    prisma.$queryRaw<{ day: string; records: number; activeUsers: number }[]>`
      SELECT to_char(e.at + interval '9 hours', 'YYYY-MM-DD') AS day,
             sum(e.rec)::int AS records,
             count(DISTINCT e.uid)::int AS "activeUsers"
      FROM (
        SELECT r."createdAt" AS at, p."userId" AS uid, 1 AS rec
        FROM "Record" r JOIN "Play" p ON p.id = r."playId"
        WHERE r."createdAt" >= ${since}::timestamptz AT TIME ZONE 'UTC'
        UNION ALL
        SELECT "createdDate", "userId", 0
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
      select: { id: true, email: true, createdDate: true, role: true },
      orderBy: { createdDate: "desc" },
      take: 5,
    }),
  ]);

  // 利用のない日も 0 として含める
  const byDay = new Map(activity.map((a) => [a.day, a]));
  const daily: DayStat[] = Array.from({ length: days }, (_, i) => {
    const key = jstDateKey(since.getTime() + i * DAY_MS);
    const [, month, day] = key.split("-").map(Number);
    return {
      key,
      label: `${month}/${day}`,
      records: byDay.get(key)?.records ?? 0,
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
    recentUsers: recentUsers.map((u) => ({
      id: u.id,
      email: u.email,
      createdDate: u.createdDate,
      isAdmin: u.role === "ADMIN" || isFixedAdmin(u.email),
    })),
  };
};

export type DashboardData = Awaited<ReturnType<typeof getDashboardData>>;
