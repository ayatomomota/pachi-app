// 同じものが二重に登録されないよう、名前の全角・半角と空白をそろえる（遊技台と店舗で共通）
export const normalizeName = (input: unknown) =>
  typeof input === "string"
    ? input.normalize("NFKC").replace(/\s+/g, " ").trim()
    : "";
