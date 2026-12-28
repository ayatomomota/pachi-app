import { parsePtownUrl, readTableCell } from "./ptownPage";

// DMMぱちタウンの店舗ページから、店舗名を読み取る

// 店舗ページなら、読み込む URL を返す。店舗ページでなければ null
export const parseStorePageUrl = (input: unknown) =>
  parsePtownUrl(input, /^\/shops\/[a-z]+\/\d{1,9}$/);

export type ImportedStore = { name: string };

// 店舗ページの HTML を読み取る。店舗名がなければ null
export const parseStorePage = (html: string): ImportedStore | null => {
  const name = readTableCell(html, "店舗名");
  return name ? { name } : null;
};
