export const PLAYER_NAME_MAX = 20;

// プレイヤー名の整形と検証（画面とサーバーで共通）。空文字は未設定（null）として扱う
export const parsePlayerName = (
  input: string
): { name: string | null; error?: never } | { name?: never; error: string } => {
  const name = input.normalize("NFC").trim().replace(/\s+/g, " ");
  if (name === "") return { name: null };
  if ([...name].length > PLAYER_NAME_MAX) {
    return { error: `プレイヤー名は${PLAYER_NAME_MAX}文字以内で入力してください。` };
  }
  // 制御文字・文字の並びを変える不可視文字や、見える文字を含まない名前は使えない
  if (
    /[\p{Cc}\u202A-\u202E\u2066-\u2069]/u.test(name) ||
    !/[\p{L}\p{N}\p{P}\p{S}]/u.test(name)
  ) {
    return { error: "プレイヤー名に使用できない文字が含まれています。" };
  }
  return { name };
};

// アイコンに表示する頭文字（名前がなければメールアドレスから）
export const initialOf = (name?: string | null, email?: string | null) =>
  [...(name || email || "?")][0].toUpperCase();
