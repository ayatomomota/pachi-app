import { averageBorderDiff } from "@/lib/machine";
import type { PlaySummary } from "@/types";
import { dateKey, sortPlays } from "./playFilter";

// 過去のデータを探すための、自分の記録
export type PastPlay = Pick<
  PlaySummary,
  | "id"
  | "createdDate"
  | "playDate"
  | "machineId"
  | "storeId"
  | "seatNumber"
  | "average"
  | "investment"
  | "payout"
  | "memo"
>;

type Current = {
  id: string;
  createdDate: Date;
  dateKey: string; // 遊技日（YYYY-MM-DD）
  machineId: string;
  storeId: string; // 未設定なら空文字
  seatNumber: number | null;
};

// 台を選んだだけで、何も記録していない遊技は「前回」にしない
const hasData = (p: PastPlay) =>
  p.average !== null || p.investment !== null || p.payout !== null || !!p.memo;

const summarize = (plays: PastPlay[], border: number | null) => ({
  count: plays.length,
  border: averageBorderDiff(plays.map((p) => ({ ...p, machine: { border } }))),
});

// 同じ機種を前に打ったときのデータ。1 件もなければ null。
// 同じ店舗の同じ台番号で打っていれば、「前回」はその中の最後にする
export const findPastPlays = (
  plays: PastPlay[],
  current: Current,
  border: number | null
) => {
  if (!current.machineId) return null;
  const createdAt = new Date(current.createdDate).getTime();
  const isBefore = (p: PastPlay) => {
    const key = dateKey(p);
    return key === current.dateKey
      ? new Date(p.createdDate).getTime() < createdAt
      : key < current.dateKey;
  };
  const past = sortPlays(
    plays.filter(
      (p) =>
        p.id !== current.id &&
        p.machineId === current.machineId &&
        hasData(p) &&
        isBefore(p)
    )
  );
  if (past.length === 0) return null;

  const sameSeat =
    current.storeId && current.seatNumber !== null
      ? past.filter(
          (p) =>
            p.storeId === current.storeId && p.seatNumber === current.seatNumber
        )
      : [];
  return {
    last: sameSeat[0] ?? past[0],
    machine: summarize(past, border),
    seat: sameSeat.length > 0 ? summarize(sameSeat, border) : null,
  };
};

export type PastData = NonNullable<ReturnType<typeof findPastPlays>>;
