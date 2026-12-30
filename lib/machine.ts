import { YEN_PER_RECORD } from "./balance";
import { parseMachinePageUrl } from "./machineImport";
import { normalizeName } from "./normalizeName";
import { yenPerBallRecord } from "./savedBalls";

export const MACHINE_NAME_MAX = 100;
export const KEYWORDS_MAX = 200;
export const BORDER_MAX = 100;

type MachineInput = {
  name: string;
  modelName: string | null;
  keywords: string | null;
  pageUrl: string | null;
  border: number | null;
};

// 遊技台の入力内容を検証する（画面と API で共通）
// ボーダーは 1,000 円あたりの回転数。空欄なら未設定（null）、小数第2位まで
export const parseMachineInput = (input: {
  name?: unknown;
  modelName?: unknown;
  keywords?: unknown;
  pageUrl?: unknown;
  border?: unknown;
}): { data: MachineInput; error?: never } | { data?: never; error: string } => {
  const name = normalizeName(input.name);
  if (!name) return { error: "機器名を入力してください。" };
  if (name.length > MACHINE_NAME_MAX) {
    return { error: `機器名は${MACHINE_NAME_MAX}文字以内で入力してください。` };
  }

  const modelName = normalizeName(input.modelName) || null;
  if (modelName && modelName.length > MACHINE_NAME_MAX) {
    return { error: `型式名は${MACHINE_NAME_MAX}文字以内で入力してください。` };
  }

  const keywords = normalizeName(input.keywords) || null;
  if (keywords && keywords.length > KEYWORDS_MAX) {
    return { error: `読み仮名・略称は${KEYWORDS_MAX}文字以内で入力してください。` };
  }

  const pageUrl = input.pageUrl ? parseMachinePageUrl(input.pageUrl) : null;
  if (input.pageUrl && !pageUrl) {
    return { error: "機種ページのURLが正しくありません。" };
  }

  const raw =
    typeof input.border === "string" ? input.border.trim() : input.border;
  if (raw === undefined || raw === null || raw === "") {
    return { data: { name, modelName, keywords, pageUrl, border: null } };
  }
  const border =
    typeof raw === "string" || typeof raw === "number"
      ? Math.round(Number(raw) * 100) / 100
      : NaN;
  if (!(border > 0 && border <= BORDER_MAX)) {
    return {
      error: `ボーダーは0より大きく${BORDER_MAX}以下の数値で入力してください。`,
    };
  }
  return { data: { name, modelName, keywords, pageUrl, border } };
};

type MachineKey = {
  name: string;
  modelName: string | null;
  pageUrl: string | null;
};

// 取得した機種が、すでに登録されているか。
// 以前は型式名を機器名として登録していたため、機器名が型式名と同じものも同じ機種とみなす
export const isSameMachine = (
  machine: MachineKey,
  { name, modelName, pageUrl }: MachineKey
) => {
  const registered = normalizeName(machine.name);
  return (
    registered === name ||
    (pageUrl !== null && machine.pageUrl === pageUrl) ||
    (modelName !== null &&
      (registered === modelName || machine.modelName === modelName))
  );
};

export type BorderResult = {
  level: "above" | "even" | "below";
  diff: string; // 符号付きの差（例: +1.5）
};

// 差を小数第1位までの符号付きの文字列にする
const toBorderResult = (rawDiff: number): BorderResult => {
  const diff = Math.round(rawDiff * 10) / 10;
  if (diff === 0) return { level: "even", diff: "±0" };
  return diff > 0
    ? { level: "above", diff: `+${diff.toFixed(1)}` }
    : { level: "below", diff: `−${Math.abs(diff).toFixed(1)}` };
};

// 平均回転数とボーダーの差（小数第1位まで）。どちらかがなければ判定しない
export const compareWithBorder = (
  average: number | null | undefined,
  border: number | null | undefined
): BorderResult | null => {
  if (!average || !border) return null;
  return toBorderResult(average - border);
};

// 遊技ごとの「平均回転数とボーダーの差」の平均。両方がそろった遊技だけを数え、1 件もなければ null
export const averageBorderDiff = (
  plays: { average: number | null; machine: { border: number | null } | null }[]
): (BorderResult & { count: number }) | null => {
  const diffs = plays.flatMap(({ average, machine }) =>
    average && machine?.border ? average - machine.border : []
  );
  if (diffs.length === 0) return null;
  const sum = diffs.reduce((total, diff) => total + diff, 0);
  return { ...toBorderResult(sum / diffs.length), count: diffs.length };
};

// 期待値（円）。出る玉の価値の見込みから、かかった金額を引いたもの。
// rotations は回転数の合計、counts は「追加」した回数。現金は 1 回 1,000 円、
// 持ち玉と貯玉は換金したときの金額で数える。ボーダー（等価）か記録がなければ計算しない
export const expectedValue = (
  rotations: number,
  counts: { cash: number; balls: number },
  border: number | null | undefined,
  exchangeRate: number | null | undefined
): number | null => {
  const count = counts.cash + counts.balls;
  if (!border || count === 0) return null;
  const yen = yenPerBallRecord(exchangeRate ?? null);
  // 等価でなければ、現金で買った玉は、換金すると安くなる
  const loss = counts.cash * (YEN_PER_RECORD - yen);
  return Math.round(yen * (rotations / border - count) - loss);
};
