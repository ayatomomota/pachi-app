import type { Play } from "@/types";

// この端末で変えた内容のうち、一覧に表示する項目。
// 一覧の再取得は遅れたり画面に反映されなかったりすることがあるため、
// サーバーの一覧に同じ値が届くまでは、こちらを優先して表示する。
export type PlayEdit = Partial<
  Pick<
    Play,
    | "playDate"
    | "machineId"
    | "machine"
    | "average"
    | "startCount"
    | "investment"
    | "payout"
    | "savedUsed"
    | "savedAdded"
    | "ballRate"
    | "storeId"
    | "store"
    | "seatNumber"
    | "memo"
  >
>;
type Edits = ReadonlyMap<string, PlayEdit>;

export const NO_EDITS: Edits = new Map();

let edits: Edits = NO_EDITS;
const listeners = new Set<() => void>();

const replace = (next: Edits) => {
  edits = next;
  listeners.forEach((listener) => listener());
};

export const getPlayEdits = () => edits;

export const subscribePlayEdits = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const setPlayEdit = (playId: string, edit: PlayEdit) =>
  replace(new Map(edits).set(playId, { ...edits.get(playId), ...edit }));

// 指定した記録の入力内容を消す。keys を渡すと、その項目だけを消す
export const clearPlayEdits = (playIds: string[], keys?: string[]) => {
  if (!playIds.some((id) => edits.has(id))) return;
  const next = new Map(edits);
  for (const id of playIds) {
    const rest = Object.entries(edits.get(id) ?? {}).filter(
      ([key]) => keys && !keys.includes(key)
    );
    if (rest.length > 0) next.set(id, Object.fromEntries(rest));
    else next.delete(id);
  }
  replace(next);
};

// 日付、遊技台、店舗はオブジェクトなので、時刻と ID で比べる
const comparable = (value: PlayEdit[keyof PlayEdit]) => {
  if (value instanceof Date) return value.getTime();
  return value && typeof value === "object" ? value.id : value;
};

// edit のすべての項目が values と同じか
export const isSameEdit = (edit: PlayEdit, values: PlayEdit) =>
  (Object.keys(edit) as (keyof PlayEdit)[]).every(
    (key) => comparable(edit[key]) === comparable(values[key])
  );
