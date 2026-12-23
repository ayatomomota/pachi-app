const JST_OFFSET_MS = 9 * 3_600_000;

// 日本時間での日付（YYYY-MM-DD）
export const jstDateKey = (time: number) =>
  new Date(time + JST_OFFSET_MS).toISOString().slice(0, 10);

// 日本時間での今日を playDate の保存形式（その日付の UTC 0 時。日付入力欄と同じ）で返す
export const todayAsPlayDate = (now = Date.now()) => new Date(jstDateKey(now));
