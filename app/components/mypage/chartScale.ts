// 0 を必ず含み、きりのよい刻み（1, 2, 5 × 10^n）で 4 本前後の目盛りを作る
export const niceTicks = (values: number[]) => {
  const max = Math.max(0, ...values);
  const min = Math.min(0, ...values);
  const raw = Math.max((max - min) / 4, 1);
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw)!;
  const low = Math.floor(min / step);
  const high = Math.max(Math.ceil(max / step), low + 1);
  return Array.from({ length: high - low + 1 }, (_, i) => (low + i) * step);
};

// 金額の目盛り（1 万円以上は「万」で表す）
export const yenAxisLabel = (yen: number) => {
  const sign = yen < 0 ? "−" : "";
  const abs = Math.abs(yen);
  return abs >= 10_000
    ? `${sign}${(abs / 10_000).toLocaleString("ja-JP")}万`
    : `${sign}${abs.toLocaleString("ja-JP")}`;
};
