import { balanceOf, Money, sumBalance } from "@/lib/balance";
import { compareWithBorder, expectedValue } from "@/lib/machine";
import { Adjustment, sumAdjustments } from "@/lib/noriuchi";
import type { Machine, Store } from "@/types";

// マイページの集計。日付はすべて YYYY-MM-DD の文字列で扱う（画面とサーバーで共通）
export type PlayStat = Money & {
  id: string;
  dateKey: string; // 遊技日。未設定なら作成日
  hasPlayDate: boolean;
  machine: Machine | null;
  store: Store | null;
  recordCount: number;
  ballCount: number; // そのうち、持ち玉と貯玉で打った件数
  diffSum: number;
};

// --- 期間 ---

export const PERIODS = [
  { value: "month", label: "今月", previousLabel: "先月" },
  { value: "last", label: "先月", previousLabel: "先々月" },
  { value: "year", label: "今年", previousLabel: "昨年" },
  { value: "all", label: "全期間", previousLabel: null },
] as const;

export type Period = (typeof PERIODS)[number]["value"];

export const DEFAULT_PERIOD: Period = "all";

export const parsePeriod = (value: string | null): Period =>
  PERIODS.find((p) => p.value === value)?.value ?? DEFAULT_PERIOD;

// dateKey の月（YYYY-MM）を offset か月ずらす
const shiftMonth = (dateKey: string, offset: number) => {
  const [year, month] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 + offset, 1))
    .toISOString()
    .slice(0, 7);
};

// 期間に含まれる dateKey の先頭部分。全期間なら空文字、比べる期間がなければ null
const periodPrefix = (period: Period, today: string, previous: boolean) => {
  const back = previous ? 1 : 0;
  if (period === "month") return shiftMonth(today, -back);
  if (period === "last") return shiftMonth(today, -1 - back);
  if (period === "year") return String(Number(today.slice(0, 4)) - back);
  return previous ? null : "";
};

export const filterByPeriod = <T extends { dateKey: string }>(
  plays: T[],
  period: Period,
  today: string,
  previous = false
): T[] => {
  const prefix = periodPrefix(period, today, previous);
  return prefix === null
    ? []
    : plays.filter((p) => p.dateKey.startsWith(prefix));
};

// --- 集計 ---

const round = (n: number, digits = 1) => Math.round(n * 10 ** digits) / 10 ** digits;

const averageOf = (plays: PlayStat[], digits?: number) => {
  const count = plays.reduce((s, p) => s + p.recordCount, 0);
  const sum = plays.reduce((s, p) => s + p.diffSum, 0);
  return count > 0 ? round(sum / count, digits) : null;
};

// 記録単位の平均（各遊技の平均の平均ではなく、全記録の回転数の平均）
export const weightedAverage = (plays: PlayStat[]) => averageOf(plays);

const percent = (part: number, whole: number) =>
  whole > 0 ? Math.round((part / whole) * 100) : null;

// ノリ打ちの精算を含めた収支。遊技も精算もなければ null。
// 精算を含めるのは、合計、推移、月別、曜日別だけ。勝敗や台ごとの成績は、自分が打った結果のまま
export const totalBalance = (plays: Money[], adjustments: Adjustment[]) => {
  const { balance, count } = sumBalance(plays);
  return {
    count,
    balance:
      adjustments.length > 0
        ? (balance ?? 0) + sumAdjustments(adjustments)
        : balance,
  };
};

// 収支が確定した遊技の勝敗（プラスなら勝ち、マイナスなら負け、±0 は引き分け）
const countResults = (plays: PlayStat[]) => {
  const balances = plays.flatMap((p) => balanceOf(p) ?? []);
  const wins = balances.filter((b) => b > 0).length;
  const losses = balances.filter((b) => b < 0).length;
  return {
    wins,
    losses,
    draws: balances.length - wins - losses,
    winRate: percent(wins, balances.length),
  };
};

export const buildSummary = (plays: PlayStat[]) => {
  const money = sumBalance(plays);
  // 遊技ごとに、平均回転数がボーダー以上だったかを数える
  const compared = plays.flatMap(
    (p) => compareWithBorder(averageOf([p], 2), p.machine?.border) ?? []
  );
  const aboveCount = compared.filter((r) => r.level === "above").length;
  return {
    playCount: plays.length,
    recordCount: plays.reduce((s, p) => s + p.recordCount, 0),
    totalRotations: plays.reduce((s, p) => s + p.diffSum, 0),
    average: weightedAverage(plays),
    money,
    returnRate: percent(money.payout, money.investment), // 回収率
    balancePerPlay:
      money.balance === null ? null : Math.round(money.balance / money.count),
    ...countResults(plays),
    border: {
      count: compared.length,
      aboveCount,
      rate: percent(aboveCount, compared.length),
    },
  };
};

export type Summary = ReturnType<typeof buildSummary>;

const maxBy = <T,>(items: T[], score: (item: T) => number) =>
  items.reduce<T | null>(
    (best, item) => (best === null || score(item) > score(best) ? item : best),
    null
  );

// 最高・最低の収支と、最高の平均回転数を記録した遊技
export const buildHighlights = (plays: PlayStat[]) => {
  const settled = plays.filter((p) => balanceOf(p) !== null);
  const bestBalance = maxBy(settled, (p) => balanceOf(p)!);
  const worstBalance = maxBy(settled, (p) => -balanceOf(p)!);
  return {
    bestBalance,
    // 1 件だけ、またはすべて同じ金額なら最高と同じになるので出さない
    worstBalance:
      worstBalance &&
      bestBalance &&
      balanceOf(worstBalance) !== balanceOf(bestBalance)
        ? worstBalance
        : null,
    bestAverage: maxBy(
      plays.filter((p) => p.recordCount > 0),
      (p) => averageOf([p])!
    ),
  };
};

export type TrendPoint = { dateKey: string; balance: number; total: number };

// 推移（日ごとの金額と、その日までの累計）。金額が null の遊技は含めない
export const buildTrend = (
  plays: PlayStat[],
  amountOf: (p: PlayStat) => number | null = balanceOf,
  adjustments: Adjustment[] = []
): TrendPoint[] => {
  const days = new Map<string, number>();
  for (const p of plays) {
    const balance = amountOf(p);
    if (balance === null) continue;
    days.set(p.dateKey, (days.get(p.dateKey) ?? 0) + balance);
  }
  for (const { dateKey, amount } of adjustments) {
    days.set(dateKey, (days.get(dateKey) ?? 0) + amount);
  }
  let total = 0;
  return [...days]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateKey, balance]) => ({ dateKey, balance, total: (total += balance) }));
};

const expectedOf = (p: PlayStat) =>
  expectedValue(
    p.diffSum,
    { cash: p.recordCount - p.ballCount, balls: p.ballCount },
    p.machine?.border,
    p.store?.exchangeRate
  );

// 期待値と実際の収支の比較。同じ条件で比べるため、両方がそろった遊技だけを集計する
export const buildExpected = (plays: PlayStat[]) => {
  const both = plays.filter(
    (p) => expectedOf(p) !== null && balanceOf(p) !== null
  );
  const expected = both.reduce((sum, p) => sum + expectedOf(p)!, 0);
  const balance = both.reduce((sum, p) => sum + balanceOf(p)!, 0);
  return {
    count: both.length,
    expected,
    balance,
    diff: balance - expected,
    expectedTrend: buildTrend(both, expectedOf),
    balanceTrend: buildTrend(both),
  };
};

export type ExpectedStat = ReturnType<typeof buildExpected>;

export type MonthStat = {
  key: string; // YYYY-MM
  label: string; // 12月
  fullLabel: string; // 2025年12月
  average: number | null;
  playCount: number;
  balance: number | null; // 収支（確定した遊技がなければ null）
  balanceCount: number;
};

const MONTHS_MIN = 6;
const MONTHS_MAX = 12;

// 月別の成績（データのない月も空として含める）。1 か月だけの期間では推移にならないので空を返す。
// 今年なら 1 月から今月まで、全期間なら最初の記録から今月まで（6〜12 か月）
export const buildMonthly = (
  plays: PlayStat[],
  adjustments: Adjustment[],
  period: Period,
  today: string
): MonthStat[] => {
  if (period === "month" || period === "last") return [];
  const [year, month] = today.split("-").map(Number);
  let count = month;
  if (period === "all") {
    const first = [...plays, ...adjustments].reduce(
      (min, p) => (p.dateKey < min ? p.dateKey : min),
      today
    );
    const [firstYear, firstMonth] = first.split("-").map(Number);
    const span = (year - firstYear) * 12 + month - firstMonth + 1;
    count = Math.min(Math.max(span, MONTHS_MIN), MONTHS_MAX);
  }
  if (count < 2) return [];
  return Array.from({ length: count }, (_, i) => {
    const key = shiftMonth(today, i - count + 1);
    const [y, m] = key.split("-").map(Number);
    const inMonth = plays.filter((p) => p.dateKey.startsWith(key));
    const money = totalBalance(
      inMonth,
      adjustments.filter((a) => a.dateKey.startsWith(key))
    );
    return {
      key,
      label: `${m}月`,
      fullLabel: `${y}年${m}月`,
      average: weightedAverage(inMonth),
      playCount: inMonth.length,
      balance: money.balance,
      balanceCount: money.count,
    };
  });
};

const WEEKDAYS = ["月", "火", "水", "木", "金", "土", "日"];

const weekdayOf = ({ dateKey }: { dateKey: string }) =>
  (new Date(dateKey).getUTCDay() + 6) % 7;

// 曜日別の収支（月曜始まり）
export const buildWeekdays = (plays: PlayStat[], adjustments: Adjustment[]) =>
  WEEKDAYS.map((label, i) => {
    const onDay = plays.filter((p) => weekdayOf(p) === i);
    const { balance, count } = totalBalance(
      onDay,
      adjustments.filter((a) => weekdayOf(a) === i)
    );
    return { label, balance, count, winRate: countResults(onDay).winRate };
  });

export type GroupStat = {
  id: string | null; // 未設定なら null
  name: string | null;
  playCount: number;
  average: number | null;
  border: number | null;
  balance: number | null; // 確定した収支がなければ null
};

// 遊技台別、店舗別の成績
const buildGroups = (
  plays: PlayStat[],
  itemOf: (p: PlayStat) => { id: string; name: string; border?: number | null } | null
): GroupStat[] => {
  const groups = new Map<string | null, PlayStat[]>();
  for (const p of plays) {
    const id = itemOf(p)?.id ?? null;
    groups.set(id, [...(groups.get(id) ?? []), p]);
  }
  return [...groups].map(([id, ps]) => {
    const item = itemOf(ps[0]);
    return {
      id,
      name: item?.name ?? null,
      playCount: ps.length,
      average: weightedAverage(ps),
      border: item?.border ?? null,
      balance: sumBalance(ps).balance,
    };
  });
};

// 合計が全体と一致するよう、遊技台が未設定の遊技も含める
export const buildMachineStats = (plays: PlayStat[]) =>
  buildGroups(plays, (p) => p.machine);

// 店舗を設定した遊技だけを集計する
export const buildStoreStats = (plays: PlayStat[]) =>
  buildGroups(
    plays.filter((p) => p.store),
    (p) => p.store
  );

export type GroupSort = "balance" | "average" | "playCount";

// 大きい順。値のないものは最後にし、同じ値なら遊技回数の多い順にする
export const sortGroups = (groups: GroupStat[], sort: GroupSort) =>
  [...groups].sort(
    (a, b) =>
      Number(a[sort] === null) - Number(b[sort] === null) ||
      (b[sort] ?? 0) - (a[sort] ?? 0) ||
      b.playCount - a.playCount
  );

// 新しい順に limit 件（plays は作成の新しい順に並んでいる）
export const latestPlays = (plays: PlayStat[], limit: number) =>
  [...plays].sort((a, b) => b.dateKey.localeCompare(a.dateKey)).slice(0, limit);

export const formatDate = (dateKey: string) =>
  dateKey.split("-").map(Number).join("/");
