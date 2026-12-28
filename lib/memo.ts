// 遊技のメモの検証（画面とサーバーで共通）

export const MEMO_MAX = 1000;

// 改行をそろえ、末尾の空白を除く。空なら未入力（null）
export const parseMemo = (
  input: unknown
): { value: string | null; error?: never } | { value?: never; error: string } => {
  if (input === null) return { value: null };
  if (typeof input !== "string") return { error: "メモが正しくありません。" };
  const text = input.replace(/\r\n?/g, "\n").replaceAll("\0", "").trimEnd();
  if (text.length > MEMO_MAX) {
    return {
      error: `メモは${MEMO_MAX.toLocaleString("ja-JP")}文字以内で入力してください（いま${text.length.toLocaleString("ja-JP")}文字）。`,
    };
  }
  return { value: text || null };
};
