export const STORE_NAME_MAX = 50;
export const SEAT_NUMBER_MAX = 99_999;

// 店舗名の入力内容を検証する（画面と API で共通）
// 同じ店舗が二重に登録されないよう、全角・半角と空白をそろえる
export const parseStoreName = (
  input: unknown
): { name: string; error?: never } | { name?: never; error: string } => {
  const name =
    typeof input === "string"
      ? input.normalize("NFKC").replace(/\s+/g, " ").trim()
      : "";
  if (!name) return { error: "店舗名を入力してください。" };
  if (name.length > STORE_NAME_MAX) {
    return { error: `店舗名は${STORE_NAME_MAX}文字以内で入力してください。` };
  }
  return { name };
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
