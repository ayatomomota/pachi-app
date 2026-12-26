export const YEN_MAX = 10_000_000;

// 「追加」1回分の投資額（円）。平均回転数とボーダーも、この金額あたりで計算している
export const YEN_PER_RECORD = 1_000;

// 投資・回収として保存できる値か（未入力は null。画面と API で共通）
export const isValidYen = (value: unknown): value is number | null =>
  value === null ||
  (typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= YEN_MAX);

// 入力された金額を読み取る。全角数字、桁区切り、円記号は許容する。空欄は未入力（null）
export const parseYen = (
  input: string
): { value: number | null; error?: never } | { value?: never; error: string } => {
  const text = input.normalize("NFKC").replace(/[\s,、¥\\円]/g, "");
  if (text === "") return { value: null };
  const value = /^\d+$/.test(text) ? Number(text) : NaN;
  if (!isValidYen(value)) {
    return {
      error: `0〜${YEN_MAX.toLocaleString("ja-JP")}の整数で入力してください。`,
    };
  }
  return { value };
};

export type Money = { investment: number | null; payout: number | null };

// 収支（回収 − 投資）。両方が入力されるまでは未確定（null）
export const balanceOf = ({ investment, payout }: Money): number | null =>
  investment === null || payout === null ? null : payout - investment;

// 片方だけ入力されているか
export const isPending = ({ investment, payout }: Money) =>
  (investment === null) !== (payout === null);

// 確定している収支の合計
export const sumBalance = (plays: Money[]) => {
  const settled = plays.filter((p) => balanceOf(p) !== null);
  const investment = settled.reduce((sum, p) => sum + p.investment!, 0);
  const payout = settled.reduce((sum, p) => sum + p.payout!, 0);
  return {
    count: settled.length,
    investment,
    payout,
    balance: settled.length > 0 ? payout - investment : null,
  };
};

// 符号付きの金額（例: +12,000 / −3,000 / ±0）
export const formatSigned = (yen: number) =>
  yen === 0
    ? "±0"
    : `${yen > 0 ? "+" : "−"}${Math.abs(yen).toLocaleString("ja-JP")}`;
