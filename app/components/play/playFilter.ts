import { PlaySummary, Store } from "@/types";
import { jstDateKey, todayAsPlayDate } from "@/lib/date";
import type { Adjustment } from "@/lib/noriuchi";
import { createMatcher } from "@/lib/search";

// 遊技履歴の並び順と絞り込み。空文字は「すべて」を表す
export type PlayFilter = {
  month: string;
  machineId: string;
  storeId: string;
  memo: string; // メモに含まれる語（空白で区切る）
};

export const NO_FILTER: PlayFilter = {
  month: "",
  machineId: "",
  storeId: "",
  memo: "",
};

const NOT_SET = "none"; // 遊技台や店舗が未設定の記録

type Option = { value: string; label: string };

type Dated = Pick<PlaySummary, "playDate" | "createdDate">;

// 遊技日（YYYY-MM-DD）。未設定なら作成日（日本時間）を使う
export const dateKey = (play: Dated) =>
  play.playDate
    ? new Date(play.playDate).toISOString().slice(0, 10)
    : jstDateKey(new Date(play.createdDate).getTime());

const monthKey = (play: PlaySummary) => dateKey(play).slice(0, 7);

// 遊技日の新しい順。同じ日なら後から作成した記録を上にする
export const sortPlays = <T extends Dated>(plays: T[]): T[] =>
  [...plays].sort(
    (a, b) =>
      dateKey(b).localeCompare(dateKey(a)) ||
      new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
  );

// 今日の記録のうち、最後に作成した記録の店舗（店舗が未設定の記録は飛ばす）
export const latestStoreOfToday = (plays: PlaySummary[]): Store | null => {
  const today = todayAsPlayDate().toISOString().slice(0, 10);
  return (
    sortPlays(plays).find((p) => dateKey(p) === today && p.store)?.store ?? null
  );
};

type Item = { id: string; name: string };

// 記録に使われている遊技台や店舗を名前順に並べ、未設定の記録があれば最後に加える
const buildItemOptions = (
  items: (Item | null)[],
  notSetLabel: string
): Option[] => {
  const names = new Map(items.flatMap((i) => (i ? [[i.id, i.name]] : [])));
  const options = [...names]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, "ja"));
  return items.includes(null)
    ? [...options, { value: NOT_SET, label: notSetLabel }]
    : options;
};

// 選択肢は、記録がある月、遊技台、店舗だけにする
export const buildFilterOptions = (plays: PlaySummary[]) => {
  const months: Option[] = [...new Set(plays.map(monthKey))]
    .sort()
    .reverse()
    .map((value) => {
      const [year, month] = value.split("-").map(Number);
      return { value, label: `${year}年${month}月` };
    });

  return {
    months,
    machines: buildItemOptions(
      plays.map((p) => p.machine),
      "遊技台 未設定"
    ),
    // 店舗は、1 件でも設定した記録があるときだけ選べるようにする
    stores: plays.some((p) => p.store)
      ? buildItemOptions(
          plays.map((p) => p.store),
          "店舗 未設定"
        )
      : [],
    hasMemo: plays.some((p) => p.memo), // メモのある記録がなければ、検索欄を出さない
  };
};

export type FilterOptions = ReturnType<typeof buildFilterOptions>;

// 記録の削除などで選択肢になくなった条件は「すべて」として扱う
export const resolveFilter = (
  filter: PlayFilter,
  { months, machines, stores, hasMemo }: FilterOptions
): PlayFilter => ({
  month: months.some((o) => o.value === filter.month) ? filter.month : "",
  machineId: machines.some((o) => o.value === filter.machineId)
    ? filter.machineId
    : "",
  storeId: stores.some((o) => o.value === filter.storeId)
    ? filter.storeId
    : "",
  memo: hasMemo ? filter.memo : "",
});

// ノリ打ちの精算は 1 日分の合計なので、遊技台や店舗、メモで絞り込んだときは含めない
export const filterAdjustments = (
  adjustments: Adjustment[],
  { month, machineId, storeId, memo }: PlayFilter
) =>
  machineId || storeId || memo.trim()
    ? []
    : adjustments.filter((a) => a.dateKey.startsWith(month));

export const filterPlays = <T extends PlaySummary>(
  plays: T[],
  { month, machineId, storeId, memo }: PlayFilter
): T[] => {
  const matches = createMatcher(memo);
  return plays.filter(
    (p) =>
      (!month || monthKey(p) === month) &&
      (!machineId || (p.machineId ?? NOT_SET) === machineId) &&
      (!storeId || (p.storeId ?? NOT_SET) === storeId) &&
      matches(p.memo ?? "")
  );
};
