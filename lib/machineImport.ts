import { normalizeName } from "./normalizeName";

// DMMぱちタウンの機種ページから、型式名と等価ボーダーを読み取る
const MACHINE_PAGE_HOST = "p-town.dmm.com";

// 機種ページの URL から機種番号を取り出す。機種ページでなければ null
// （サーバーが任意の URL へアクセスしないよう、読み込む URL は必ずこの番号から組み立てる）
export const parseMachinePageId = (input: unknown): string | null => {
  if (typeof input !== "string") return null;
  try {
    const url = new URL(input.trim());
    if (!/^https?:$/.test(url.protocol) || url.host !== MACHINE_PAGE_HOST) {
      return null;
    }
    return url.pathname.match(/^\/machines\/(\d{1,9})\/?$/)?.[1] ?? null;
  } catch {
    return null;
  }
};

export const machinePageUrl = (id: string) =>
  `https://${MACHINE_PAGE_HOST}/machines/${id}`;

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
const toText = (html: string) =>
  normalizeName(
    html
      .replace(/<[^>]*>/g, " ")
      .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (raw, dec, hex, named) => {
        if (named) return NAMED_ENTITIES[named] ?? raw;
        const code = dec ? parseInt(dec, 10) : parseInt(hex, 16);
        return code <= 0x10ffff ? String.fromCodePoint(code) : raw;
      })
  );

export type ImportedMachine = {
  name: string;
  border: number | null;
  // ボーダーを 1 つに決められなかった理由（決められたら null）
  borderIssue: "missing" | "multiple" | null;
};

// 機種ページの HTML を読み取る。型式名がなければ null
export const parseMachinePage = (html: string): ImportedMachine | null => {
  const nameCell = html.match(
    /<th[^>]*>\s*型式名\s*<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/
  );
  const name = nameCell ? toText(nameCell[1]) : "";
  if (!name) return null;

  // 「4.0円（25個）…17.6回転」の行が等価ボーダー。
  // 設定付きの機種は「4.0円（25個）※250個あたり 設定1…22.3回転 設定4…」と設定ごとに並ぶ
  const sections = html
    .split(/id="anc-title-border-\d+"/)
    .slice(1)
    .map((rest) => toText(rest.split(/<h[1-5][\s>]/)[0]));
  const borders = new Set(
    sections.flatMap((text) =>
      [
        ...text.matchAll(
          /(?<![\d.])4(?:\.0)?円\s*\(25個\)\s*[.:]+\s*(\d+(?:\.\d+)?)\s*回転/g
        ),
      ].map((match) => Number(match[1]))
    )
  );
  const hasSettings = sections.some((text) => /設定\d\s*[.:]+\s*\d/.test(text));

  if (hasSettings || borders.size > 1) {
    return { name, border: null, borderIssue: "multiple" };
  }
  const [border] = borders;
  return border === undefined
    ? { name, border: null, borderIssue: "missing" }
    : { name, border, borderIssue: null };
};
