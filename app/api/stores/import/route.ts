import { handleImport } from "@/lib/importPage";
import { parseStorePage, parseStorePageUrl } from "@/lib/storeImport";

// 店舗ページから、店舗名を読み取る（権限が必要）
export const POST = (request: Request) =>
  handleImport(request, {
    permission: "STORE_CREATE",
    label: "店舗ページ",
    nameLabel: "店舗名",
    example: "https://p-town.dmm.com/shops/都道府県/数字",
    parseUrl: parseStorePageUrl,
    parsePage: parseStorePage,
  });
