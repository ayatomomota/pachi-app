import { YEN_PER_RECORD } from "./balance";
import { normalizeName } from "./normalizeName";

export const MACHINE_NAME_MAX = 100;
export const BORDER_MAX = 100;

type MachineInput = { name: string; border: number | null };

// 遊技台の入力内容を検証する（画面と API で共通）
// ボーダーは 1,000 円あたりの回転数。空欄なら未設定（null）、小数第2位まで
export const parseMachineInput = (input: {
  name?: unknown;
  border?: unknown;
}): { data: MachineInput; error?: never } | { data?: never; error: string } => {
  const name = normalizeName(input.name);
  if (!name) return { error: "機器名を入力してください。" };
  if (name.length > MACHINE_NAME_MAX) {
    return { error: `機器名は${MACHINE_NAME_MAX}文字以内で入力してください。` };
  }

  const raw =
    typeof input.border === "string" ? input.border.trim() : input.border;
  if (raw === undefined || raw === null || raw === "") {
    return { data: { name, border: null } };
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
  return { data: { name, border } };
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

// 期待値（円）。回した分をボーダーどおりの台で回すのにかかる金額と、実際にかかった金額の差。
// rotations は回転数の合計、count は「追加」した回数。ボーダーか記録がなければ計算しない
export const expectedValue = (
  rotations: number,
  count: number,
  border: number | null | undefined
): number | null =>
  !border || count === 0
    ? null
    : Math.round(YEN_PER_RECORD * (rotations / border - count));
