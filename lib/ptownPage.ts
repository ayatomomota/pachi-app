import { normalizeName } from "./normalizeName";

// DMMぱちタウンのページの URL と HTML を読み取る（遊技台と店舗で共通）
const PTOWN_ORIGIN = "https://p-town.dmm.com";

// URL が pattern に合うページなら、読み込む URL を返す。合わなければ null
// （サーバーが任意の URL へアクセスしないよう、ホストは固定し、検証したパスだけを使う）
export const parsePtownUrl = (input: unknown, pattern: RegExp): string | null => {
  if (typeof input !== "string") return null;
  try {
    const url = new URL(input.trim());
    if (
      !/^https?:$/.test(url.protocol) ||
      url.host !== new URL(PTOWN_ORIGIN).host
    ) {
      return null;
    }
    const path = url.pathname.replace(/\/$/, "");
    return pattern.test(path) ? PTOWN_ORIGIN + path : null;
  } catch {
    return null;
  }
};

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
};

// タグを除き、文字参照を戻して、全角・半角と空白をそろえる（「…」は「...」になる）
export const toText = (html: string) =>
  normalizeName(
    html
      .replace(/<[^>]*>/g, " ")
      .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (raw, dec, hex, named) => {
        if (named) return NAMED_ENTITIES[named] ?? raw;
        const code = dec ? parseInt(dec, 10) : parseInt(hex, 16);
        return code <= 0x10ffff ? String.fromCodePoint(code) : raw;
      })
  );

// 見出しが label の、表の項目を読む。なければ空文字
export const readTableCell = (html: string, label: string) => {
  const cell = html.match(
    new RegExp(
      `<th[^>]*>\\s*(?:<h\\d[^>]*>)?\\s*${label}\\s*(?:</h\\d>)?\\s*</th>\\s*<td[^>]*>([\\s\\S]*?)</td>`
    )
  );
  return cell ? toText(cell[1]) : "";
};
