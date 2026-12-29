type Cell = string | number | null;

// 表計算ソフトが式として実行しないよう、記号で始まる文字には ' を付ける
// （店舗や遊技台の名前は、ほかのユーザーが登録したものもあるため）
const escapeCell = (cell: Cell) => {
  if (cell === null) return "";
  if (typeof cell === "number") return String(cell);
  const text = /^\s*[=+\-@＝＋－＠]/.test(cell) ? `'${cell}` : cell;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

// CSV にする。先頭の BOM は、Excel で文字化けしないようにするため
export const toCsv = (rows: Cell[][]) =>
  `\uFEFF${rows.map((row) => `${row.map(escapeCell).join(",")}\r\n`).join("")}`;
