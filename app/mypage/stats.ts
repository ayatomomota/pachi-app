import { prisma } from "@/lib/prisma";

// マイページ用のデータ取得（サーバー専用）
export const getMyPageData = async (userId: string) => {
  const [user, plays] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.play.findMany({
      where: { userId },
      include: {
        machine: true,
        records: { select: { diff: true } },
      },
      orderBy: { createdDate: "desc" },
    }),
  ]);
  // 登録日からの利用日数（登録日を1日目とする）
  const memberDays = user
    ? Math.max(
        1,
        Math.floor((Date.now() - user.createdDate.getTime()) / 86_400_000) + 1
      )
    : null;
  return { user, memberDays, plays: plays.map(toPlayStat) };
};

type RawPlay = Awaited<
  ReturnType<typeof prisma.play.findMany<{
    include: { machine: true; records: { select: { diff: true } } };
  }>>
>[number];

export type PlayStat = {
  id: string;
  date: Date;
  hasPlayDate: boolean;
  machineName: string | null;
  recordCount: number;
  diffSum: number;
  average: number | null;
};

const toPlayStat = (p: RawPlay): PlayStat => {
  const diffSum = p.records.reduce((sum, r) => sum + r.diff, 0);
  return {
    id: p.id,
    date: p.playDate ?? p.createdDate,
    hasPlayDate: p.playDate !== null,
    machineName: p.machine?.name ?? null,
    recordCount: p.records.length,
    diffSum,
    average: p.records.length > 0 ? round(diffSum / p.records.length) : null,
  };
};

export const round = (n: number) => Math.round(n * 10) / 10;

// 記録単位の平均（各遊戯の平均の平均ではなく、全記録の回転数の平均）
const weightedAverage = (plays: PlayStat[]) => {
  const count = plays.reduce((s, p) => s + p.recordCount, 0);
  const sum = plays.reduce((s, p) => s + p.diffSum, 0);
  return count > 0 ? round(sum / count) : null;
};

export type Summary = {
  playCount: number;
  recordCount: number;
  totalRotations: number;
  overallAverage: number | null;
  best: PlayStat | null;
};

export const buildSummary = (plays: PlayStat[]): Summary => {
  const measured = plays.filter((p) => p.average !== null);
  const best = measured.reduce<PlayStat | null>(
    (b, p) => (b === null || p.average! > b.average! ? p : b),
    null
  );
  return {
    playCount: plays.length,
    recordCount: plays.reduce((s, p) => s + p.recordCount, 0),
    totalRotations: plays.reduce((s, p) => s + p.diffSum, 0),
    overallAverage: weightedAverage(plays),
    best,
  };
};

export type MonthStat = {
  key: string; // YYYY-MM
  label: string; // 12月
  yearLabel: string; // 2025年12月
  average: number | null;
  playCount: number;
};

// 直近 months か月分の月別平均（データのない月も空として含める）
export const buildMonthly = (plays: PlayStat[], months = 6): MonthStat[] => {
  const now = new Date();
  const result: MonthStat[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = d.toISOString().slice(0, 7);
    const inMonth = plays.filter((p) => p.date.toISOString().slice(0, 7) === key);
    result.push({
      key,
      label: `${d.getUTCMonth() + 1}月`,
      yearLabel: `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月`,
      average: weightedAverage(inMonth),
      playCount: inMonth.length,
    });
  }
  return result;
};

export type MachineStat = {
  name: string;
  playCount: number;
  recordCount: number;
  average: number;
};

// 遊戯台別の成績（記録のある台のみ、平均の高い順）
export const buildMachineStats = (plays: PlayStat[]): MachineStat[] => {
  const groups = new Map<string, PlayStat[]>();
  for (const p of plays) {
    if (!p.machineName) continue;
    groups.set(p.machineName, [...(groups.get(p.machineName) ?? []), p]);
  }
  return [...groups.entries()]
    .map(([name, ps]) => ({
      name,
      playCount: ps.length,
      recordCount: ps.reduce((s, p) => s + p.recordCount, 0),
      average: weightedAverage(ps),
    }))
    .filter((m): m is MachineStat => m.average !== null)
    .sort((a, b) => b.average - a.average);
};

export const formatDate = (d: Date) =>
  `${d.getUTCFullYear()}/${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
