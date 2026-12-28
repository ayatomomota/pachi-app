import { normalizeName } from "./normalizeName";
import { parseRate } from "./savedBalls";

export const STORE_NAME_MAX = 50;
export const SEAT_NUMBER_MAX = 99_999;

// 店舗名の入力内容を検証する（画面と API で共通）
export const parseStoreName = (
  input: unknown
): { name: string; error?: never } | { name?: never; error: string } => {
  const name = normalizeName(input);
  if (!name) return { error: "店舗名を入力してください。" };
  if (name.length > STORE_NAME_MAX) {
    return { error: `店舗名は${STORE_NAME_MAX}文字以内で入力してください。` };
  }
  return { name };
};

// 店舗の入力内容を検証する。exchangeRate がなければ、換金率は変えない
export const parseStoreInput = (input: {
  name?: unknown;
  exchangeRate?: unknown;
}):
  | { data: { name: string; exchangeRate?: number | null }; error?: never }
  | { data?: never; error: string } => {
  const { name, error } = parseStoreName(input.name);
  if (error !== undefined) return { error };
  if (input.exchangeRate === undefined) return { data: { name } };
  const rate = parseRate(input.exchangeRate);
  if (rate.error !== undefined) return { error: rate.error };
  return { data: { name, exchangeRate: rate.value } };
};

export const isValidSeatNumber = (value: unknown): value is number | null =>
  value === null ||
  (typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= SEAT_NUMBER_MAX);

// 台番号を読み取る。全角数字と「番」「番台」は許容する。空欄は未入力（null）
export const parseSeatNumber = (
  input: string
): { value: number | null; error?: never } | { value?: never; error: string } => {
  const text = input.normalize("NFKC").replace(/\s|番台?/g, "");
  if (text === "") return { value: null };
  const value = /^\d+$/.test(text) ? Number(text) : NaN;
  if (!isValidSeatNumber(value)) {
    return {
      error: `台番号は1〜${SEAT_NUMBER_MAX.toLocaleString("ja-JP")}の整数で入力してください。`,
    };
  }
  return { value };
};
