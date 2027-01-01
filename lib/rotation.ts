// 回転数の記録。diff が null なら、大当たり後に再開したときの回転数を表す
type RotationRecord = { total: number; diff: number | null };

export const RESTART_MAX = 99_999;

// 大当たり後の回転数として保存できる値か（画面と API で共通）
export const isValidRestart = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value >= 0 &&
  value <= RESTART_MAX;

export const restartInvalidMessage = `大当たり後の回転数は0〜${RESTART_MAX.toLocaleString("ja-JP")}の整数で入力してください。`;

// 1 回の「追加」でこれより多く回ることはまずない（ボーダーの約 3 倍）。打ち間違いかどうかを確認する
export const USUAL_DIFF_MAX = 60;

export const isRestart = (record: RotationRecord) => record.diff === null;

// 次の回転数を計算する起点の呼び名
export const baseLabel = (last: RotationRecord | undefined) => {
  if (!last) return "遊技開始回転数";
  return isRestart(last) ? "大当たり後の回転数" : "前回";
};

// 累計回転数が起点以下のときのエラーメッセージ（画面と API で共通）
export const rotationTooSmallMessage = (
  prev: number,
  last: RotationRecord | undefined
) =>
  `累計回転数は${baseLabel(last)}（${prev.toLocaleString("ja-JP")}）より大きい値を入力してください。`;
