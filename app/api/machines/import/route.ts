import { authorizeApi } from "@/lib/auth";
import {
  machinePageUrl,
  parseMachinePage,
  parseMachinePageId,
} from "@/lib/machineImport";

const TIMEOUT_MS = 10_000;

// DMMぱちタウンの機種ページを 1 ページだけ読み、型式名と等価ボーダーを返す（登録はしない）
export async function POST(request: Request) {
  const { error } = await authorizeApi({ permission: "MACHINE_CREATE" });
  if (error) return error;

  const body = await request.json().catch(() => null);
  const id = parseMachinePageId(body?.url);
  if (!id) {
    return new Response(
      "DMMぱちタウンの機種ページのURL（https://p-town.dmm.com/machines/数字）を入力してください。",
      { status: 400 }
    );
  }

  try {
    const res = await fetch(machinePageUrl(id), {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status === 404) {
      return new Response("機種ページが見つかりません。URLを確認してください。", {
        status: 404,
      });
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const machine = parseMachinePage(await res.text());
    if (!machine) {
      return new Response(
        "このページには型式名が見つかりませんでした。手で入力してください。",
        { status: 422 }
      );
    }
    return Response.json(machine);
  } catch (error) {
    console.error("機種ページの取得に失敗しました:", error);
    return new Response(
      "機種ページを読み込めませんでした。時間をおいて試すか、手で入力してください。",
      { status: 502 }
    );
  }
}
