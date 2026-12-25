import type { Money } from "@/lib/balance";

// この端末で入力した投資と回収。
// 一覧の再取得は遅れたり画面に反映されなかったりすることがあるため、
// サーバーの一覧に同じ値が届くまでは、こちらを優先して表示する。
type Edits = ReadonlyMap<string, Money>;

export const NO_EDITS: Edits = new Map();

let edits: Edits = NO_EDITS;
const listeners = new Set<() => void>();

const replace = (next: Edits) => {
  edits = next;
  listeners.forEach((listener) => listener());
};

export const getMoneyEdits = () => edits;

export const subscribeMoneyEdits = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const setMoneyEdit = (playId: string, money: Money) =>
  replace(new Map(edits).set(playId, money));

export const clearMoneyEdits = (playIds: string[]) => {
  if (!playIds.some((id) => edits.has(id))) return;
  replace(new Map([...edits].filter(([id]) => !playIds.includes(id))));
};

export const isSameMoney = (a: Money, b: Money) =>
  a.investment === b.investment && a.payout === b.payout;
