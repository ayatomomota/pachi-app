export const MACHINE_NAME_MAX = 100;
export const BORDER_MAX = 100;

type MachineInput = { name: string; border: number | null };

// 遊技台の入力内容を検証する（画面と API で共通）
// ボーダーは 1,000 円あたりの回転数。空欄なら未設定（null）、小数第2位まで
export const parseMachineInput = (input: {
  name?: unknown;
  border?: unknown;
}): { data: MachineInput; error?: never } | { data?: never; error: string } => {
  const name = typeof input.name === "string" ? input.name.trim() : "";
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

// 平均回転数とボーダーの差（小数第1位まで）。どちらかがなければ判定しない
export const compareWithBorder = (
  average: number | null | undefined,
  border: number | null | undefined
): BorderResult | null => {
  if (!average || !border) return null;
  const diff = Math.round((average - border) * 10) / 10;
  if (diff === 0) return { level: "even", diff: "±0" };
  return diff > 0
    ? { level: "above", diff: `+${diff.toFixed(1)}` }
    : { level: "below", diff: `−${Math.abs(diff).toFixed(1)}` };
};

// 検索用に表記をそろえる（全角・半角、大文字・小文字、ひらがな・カタカナ、空白や記号の違いを無視する）
const normalizeForSearch = (text: string) =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u3041-\u3096]/g, (c) =>
      String.fromCharCode(c.charCodeAt(0) + 0x60)
    )
    .replace(/[\s・\-‐－~〜!！?？.,、。]/g, "");

// 空白で区切ったすべての語を名前に含む遊技台を返す（空なら全件）
export const searchMachines = <T extends { name: string }>(
  machines: T[],
  query: string
): T[] => {
  const words = query
    .normalize("NFKC")
    .split(/\s+/)
    .map(normalizeForSearch)
    .filter(Boolean);
  if (words.length === 0) return query.trim() ? [] : machines;
  return machines.filter((machine) => {
    const name = normalizeForSearch(machine.name);
    return words.every((word) => name.includes(word));
  });
};
