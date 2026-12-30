import { handleImport } from "@/lib/importPage";
import { parseMachinePage, parseMachinePageUrl } from "@/lib/machineImport";

// 機種ページから、機器名、型式名、等価ボーダーを読み取る（追加か編集の権限が必要）
export const POST = (request: Request) =>
  handleImport(request, {
    permission: ["MACHINE_CREATE", "MACHINE_EDIT"],
    label: "機種ページ",
    nameLabel: "機器名",
    example: "https://p-town.dmm.com/machines/数字",
    parseUrl: parseMachinePageUrl,
    parsePage: parseMachinePage,
  });
