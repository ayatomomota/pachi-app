import { parsePtownUrl, readTableCell, toText } from "./ptownPage";

// DMMぱちタウンの機種ページから、機器名、型式名、等価ボーダーを読み取る

// 機種ページなら、読み込む URL を返す。機種ページでなければ null
export const parseMachinePageUrl = (input: unknown) =>
  parsePtownUrl(input, /^\/machines\/\d{1,9}$/);

export type ImportedMachine = {
  name: string; // ページのタイトル
  modelName: string | null; // 型式名
  keywords: string | null; // 検索用の読み仮名と略称
  border: number | null;
  // ボーダーを 1 つに決められなかった理由（決められたら null）
  borderIssue: "missing" | "multiple" | null;
};

// 取得の API の応答。pageUrl は、読み込んだページの URL
export type MachineImport = ImportedMachine & { pageUrl: string };

// ページのタイトル（機種名のあとに続く「（スマパチ）パチンコ｜スペック…」は除く）
const readTitle = (html: string) => {
  const title = html.match(/<h1 class="title">([\s\S]*?)<(?:span|\/h1)/);
  return title ? toText(title[1]) : "";
};

// 検索用に、読み仮名と略称を読み取る。
// 略称は、筐体画像の説明「e Re:ゼロから…（リゼロ鬼がかり2）の筐体画像」にあるものを使う
const readKeywords = (html: string) => {
  const ruby = html.match(/<p class="ruby[^"]*">([\s\S]*?)<\/p>/);
  const image = html.match(/alt="([^"]*)の筐体画像"/);
  const nickname = image && toText(image[1]).match(/\(([^()]+)\)$/);
  return (
    [ruby ? toText(ruby[1]) : "", nickname ? nickname[1] : ""]
      .filter(Boolean)
      .join(" ") || null
  );
};

// 機種ページの HTML を読み取る。タイトルがなければ null
export const parseMachinePage = (html: string): ImportedMachine | null => {
  const name = readTitle(html);
  if (!name) return null;
  const modelName = readTableCell(html, "型式名") || null;
  const keywords = readKeywords(html);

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
    return { name, modelName, keywords, border: null, borderIssue: "multiple" };
  }
  const [border] = borders;
  return border === undefined
    ? { name, modelName, keywords, border: null, borderIssue: "missing" }
    : { name, modelName, keywords, border, borderIssue: null };
};
