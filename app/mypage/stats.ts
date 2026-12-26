import { prisma } from "@/lib/prisma";
import { Money, sumBalance } from "@/lib/balance";
import type { Store } from "@/types";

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
    include: { machine: true; store: true; records: { select: { diff: true } } };
  }>>
>[number];

export type PlayStat = Money & {
  id: string;
  machineId: string | null;
  date: Date;
  hasPlayDate: boolean;
  machineName: string | null;
  store: Store | null;
  recordCount: number;
  diffSum: number;
  average: number | null;
};

const toPlayStat = (p: RawPlay): PlayStat => {
  // 大当たり後の再開（diff が null）は回転数の記録に含めない
  const diffs = p.records.flatMap((r) => r.diff ?? []);
  const diffSum = diffs.reduce((sum, diff) => sum + diff, 0);
  return {
    id: p.id,
    machineId: p.machineId,
    investment: p.investment,
    payout: p.payout,
    date: p.playDate ?? p.createdDate,
    hasPlayDate: p.playDate !== null,
    machineName: p.machine?.name ?? null,
    store: p.store,
    recordCount: diffs.length,
    diffSum,
    average: diffs.length > 0 ? round(diffSum / diffs.length) : null,
  };
};

export const round = (n: number) => Math.round(n * 10) / 10;

// 記録単位の平均（各遊技の平均の平均ではなく、全記録の回転数の平均）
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
  money: ReturnType<typeof sumBalance>;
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
    money: sumBalance(plays),
  };
};

export type MonthStat = {
  key: string; // YYYY-MM
  label: string; // 12月
  yearLabel: string; // 2025年12月
  average: number | null;
  playCount: number;
  balance: number | null; // 収支（確定した遊技がなければ null）
  balanceCount: number;
};

// 直近 months か月分の月別平均（データのない月も空として含める）
export const buildMonthly = (plays: PlayStat[], months = 6): MonthStat[] => {
  const now = new Date();
  const result: MonthStat[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = d.toISOString().slice(0, 7);
    const inMonth = plays.filter((p) => p.date.toISOString().slice(0, 7) === key);
    const { balance, count } = sumBalance(inMonth);
    result.push({
      key,
      label: `${d.getUTCMonth() + 1}月`,
      yearLabel: `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月`,
      average: weightedAverage(inMonth),
      playCount: inMonth.length,
      balance,
      balanceCount: count,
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

// 遊技台別の成績（記録のある台のみ、平均の高い順）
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

export type MachineBalance = {
  id: string | null; // 遊技台が未設定なら null
  name: string | null;
  count: number;
  balance: number;
};

// 遊技台別の収支（確定した遊技のみ、収支の高い順。合計が全体と一致するよう未設定も含める）
export const buildMachineBalances = (plays: PlayStat[]): MachineBalance[] => {
  const groups = new Map<string | null, PlayStat[]>();
  for (const p of plays) {
    groups.set(p.machineId, [...(groups.get(p.machineId) ?? []), p]);
  }
  return [...groups.entries()]
    .flatMap(([id, ps]) => {
      const { balance, count } = sumBalance(ps);
      return balance === null
        ? []
        : [{ id, name: ps[0].machineName, count, balance }];
    })
    .sort((a, b) => b.balance - a.balance);
};

export type StoreStat = {
  id: string;
  name: string;
  playCount: number;
  average: number | null;
  balance: number | null; // 確定した収支がなければ null
};

// 店舗別の成績（店舗を設定した遊技のみ。収支の高い順で、収支のない店舗は最後）
export const buildStoreStats = (plays: PlayStat[]): StoreStat[] => {
  const groups = new Map<string, PlayStat[]>();
  for (const p of plays) {
    if (!p.store) continue;
    groups.set(p.store.id, [...(groups.get(p.store.id) ?? []), p]);
  }
  return [...groups.entries()]
    .map(([id, ps]) => ({
      id,
      name: ps[0].store!.name,
      playCount: ps.length,
      average: weightedAverage(ps),
      balance: sumBalance(ps).balance,
    }))
    .sort(
      (a, b) =>
        Number(a.balance === null) - Number(b.balance === null) ||
        (b.balance ?? 0) - (a.balance ?? 0) ||
        b.playCount - a.playCount
    );
};

export const formatDate = (d: Date) =>
  `${d.getUTCFullYear()}/${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
