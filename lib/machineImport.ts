import { parsePtownUrl, readTableCell, toText } from "./ptownPage";

// DMMぱちタウンの機種ページから、型式名と等価ボーダーを読み取る

// 機種ページなら、読み込む URL を返す。機種ページでなければ null
export const parseMachinePageUrl = (input: unknown) =>
  parsePtownUrl(input, /^\/machines\/\d{1,9}$/);

export type ImportedMachine = {
  name: string;
  border: number | null;
  // ボーダーを 1 つに決められなかった理由（決められたら null）
  borderIssue: "missing" | "multiple" | null;
};

// 機種ページの HTML を読み取る。型式名がなければ null
export const parseMachinePage = (html: string): ImportedMachine | null => {
  const name = readTableCell(html, "型式名");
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
