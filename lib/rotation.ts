// 累計回転数が前回以下のときのエラーメッセージ（画面と API で共通）
export const rotationTooSmallMessage = (prev: number, hasRecords: boolean) =>
  `累計回転数は${hasRecords ? "前回" : "遊戯開始回転数"}（${prev.toLocaleString("ja-JP")}）より大きい値を入力してください。`;
