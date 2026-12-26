import { PlaySummary } from "@/types";
import { jstDateKey } from "@/lib/date";

// 遊技履歴の並び順と絞り込み。空文字は「すべて」を表す
export type PlayFilter = { month: string; machineId: string };

export const NO_MACHINE = "none"; // 遊技台が未設定の記録

type Option = { value: string; label: string };

// 遊技日（YYYY-MM-DD）。未設定なら作成日（日本時間）を使う
const dateKey = (play: PlaySummary) =>
  play.playDate
    ? new Date(play.playDate).toISOString().slice(0, 10)
    : jstDateKey(new Date(play.createdDate).getTime());

const monthKey = (play: PlaySummary) => dateKey(play).slice(0, 7);
const machineKey = (play: PlaySummary) => play.machineId ?? NO_MACHINE;

// 遊技日の新しい順。同じ日なら後から作成した記録を上にする
export const sortPlays = <T extends PlaySummary>(plays: T[]): T[] =>
  [...plays].sort(
    (a, b) =>
      dateKey(b).localeCompare(dateKey(a)) ||
      new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
  );

// 選択肢は、記録がある月と遊技台だけにする
export const buildFilterOptions = (plays: PlaySummary[]) => {
  const months: Option[] = [...new Set(plays.map(monthKey))]
    .sort()
    .reverse()
    .map((value) => {
      const [year, month] = value.split("-").map(Number);
      return { value, label: `${year}年${month}月` };
    });

  const names = new Map(
    plays.flatMap((p) =>
      p.machineId ? [[p.machineId, p.machine?.name ?? "名称不明"]] : []
    )
  );
  const machines: Option[] = [...names]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, "ja"));
  if (plays.some((p) => !p.machineId)) {
    machines.push({ value: NO_MACHINE, label: "遊技台 未設定" });
  }
  return { months, machines };
};

export type FilterOptions = ReturnType<typeof buildFilterOptions>;

// 記録の削除などで選択肢になくなった条件は「すべて」として扱う
export const resolveFilter = (
  filter: PlayFilter,
  { months, machines }: FilterOptions
): PlayFilter => ({
  month: months.some((o) => o.value === filter.month) ? filter.month : "",
  machineId: machines.some((o) => o.value === filter.machineId)
    ? filter.machineId
    : "",
});

export const filterPlays = <T extends PlaySummary>(
  plays: T[],
  { month, machineId }: PlayFilter
): T[] =>
  plays.filter(
    (p) =>
      (!month || monthKey(p) === month) &&
      (!machineId || machineKey(p) === machineId)
  );
