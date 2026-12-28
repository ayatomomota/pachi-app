import { handleImport } from "@/lib/importPage";
import { parseMachinePage, parseMachinePageUrl } from "@/lib/machineImport";

// 機種ページから、型式名と等価ボーダーを読み取る（権限が必要）
export const POST = (request: Request) =>
  handleImport(request, {
    permission: "MACHINE_CREATE",
    label: "機種ページ",
    nameLabel: "型式名",
    example: "https://p-town.dmm.com/machines/数字",
    parseUrl: parseMachinePageUrl,
    parsePage: parseMachinePage,
  });
