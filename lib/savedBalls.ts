// 玉と円の換算、貯玉と換金率の入力の検証（画面とサーバーで共通）。
// 4円パチンコ（1,000円で250玉）を前提にする

export const BALLS_PER_RECORD = 250; // 「追加」1回分の玉数
const EVEN_RATE = 25; // 等価（100円あたり25玉）。換金率が未登録ならこの値で計算する

export const BALLS_MAX = 1_000_000;
export const RATE_MIN = 20;
export const RATE_MAX = 100;

// 玉を円に直す。rate は 100 円あたりの玉数（未登録なら null）
const toYen = (balls: number, rate: number | null) =>
  (balls * 100) / (rate ?? EVEN_RATE);

export const ballsToYen = (balls: number, rate: number | null) =>
  Math.round(toYen(balls, rate));

// 「追加」1回分の玉の価値（円）。等価なら 1,000 円
export const yenPerBallRecord = (rate: number | null) =>
  toYen(BALLS_PER_RECORD, rate);

export const formatRate = (rate: number | null) =>
  `100円＝${rate ?? EVEN_RATE}玉${rate === null ? "（等価）" : ""}`;

// 玉数として保存できる値か（未入力は null）
export const isValidBalls = (value: unknown): value is number | null =>
  value === null ||
  (typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= BALLS_MAX);

// 入力された玉数を読み取る。全角数字、桁区切り、「玉」は許容する。空欄は未入力（null）
export const parseBalls = (
  input: string
): { value: number | null; error?: never } | { value?: never; error: string } => {
  const text = input.normalize("NFKC").replace(/[\s,、玉]/g, "");
  if (text === "") return { value: null };
  const value = /^\d+$/.test(text) ? Number(text) : NaN;
  if (!isValidBalls(value)) {
    return {
      error: `0〜${BALLS_MAX.toLocaleString("ja-JP")}の整数で入力してください。`,
    };
  }
  return { value };
};

export const isValidRate = (value: unknown): value is number | null =>
  value === null ||
  (typeof value === "number" && value >= RATE_MIN && value <= RATE_MAX);

// 換金率を読み取る（小数第2位まで）。空欄は未登録（null。等価とみなす）
export const parseRate = (
  input: unknown
): { value: number | null; error?: never } | { value?: never; error: string } => {
  const raw = typeof input === "string" ? input.normalize("NFKC").trim() : input;
  if (raw === undefined || raw === null || raw === "") return { value: null };
  const value =
    typeof raw === "string" || typeof raw === "number"
      ? Math.round(Number(raw) * 100) / 100
      : NaN;
  if (!isValidRate(value)) {
    return {
      error: `換金率は、100円あたりの玉数を${RATE_MIN}〜${RATE_MAX}で入力してください。`,
    };
  }
  return { value };
};

// 店舗ごとの貯玉の残高（店舗の ID → 玉数。記録がなければ含まれない）
export type SavedBallsMap = Record<string, number>;

type Saved = { savedUsed: number | null; savedAdded: number | null };

// その遊技での貯玉の増減
export const savedDelta = ({ savedUsed, savedAdded }: Saved) =>
  (savedAdded ?? 0) - (savedUsed ?? 0);

// 全店舗の残高を、それぞれの換金率で円に直した合計
export const totalSavedYen = (
  stores: { id: string; exchangeRate: number | null }[],
  balls: SavedBallsMap
) =>
  stores.reduce((sum, s) => sum + ballsToYen(balls[s.id] ?? 0, s.exchangeRate), 0);
