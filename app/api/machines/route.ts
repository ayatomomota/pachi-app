import { prisma } from "@/lib/prisma";
import { authorizeApi } from "@/lib/auth";
import { parseMachineInput } from "@/lib/machine";
import { handleRemove, saveFailure } from "@/lib/masterData";

// 遊技台の追加（権限が必要）
export async function POST(request: Request) {
  const { error } = await authorizeApi({ permission: "MACHINE_CREATE" });
  if (error) return error;

  try {
    const body = await request.json().catch(() => null);
    const parsed = parseMachineInput(body ?? {});
    if (parsed.error !== undefined) {
      return new Response(parsed.error, { status: 400 });
    }

    // 型式名が機器名になっている台など、名前が違っても同じ機種なら二重に登録しない
    const { modelName, pageUrl } = parsed.data;
    const same = await prisma.machine.findFirst({
      where: {
        OR: [
          ...(modelName ? [{ modelName }, { name: modelName }] : []),
          ...(pageUrl ? [{ pageUrl }] : []),
        ],
      },
      select: { name: true },
    });
    if (same) {
      return new Response(`この機種は「${same.name}」として登録されています。`, {
        status: 409,
      });
    }

    const newMachine = await prisma.machine.create({ data: parsed.data });

    return Response.json(newMachine, { status: 201 });
  } catch (error) {
    return saveFailure("machine", "追加", error);
  }
}

// 遊技台の編集（権限が必要）
export async function PUT(request: Request) {
  const { error } = await authorizeApi({ permission: "MACHINE_EDIT" });
  if (error) return error;

  try {
    const body = (await request.json().catch(() => null)) ?? {};
    if (typeof body.id !== "string" || !body.id) {
      return new Response("遊技台IDは必須です。", { status: 400 });
    }
    const parsed = parseMachineInput(body);
    if (parsed.error !== undefined) {
      return new Response(parsed.error, { status: 400 });
    }

    // 更新前から開いたままの画面は新しい項目を送らないため、送られた項目だけを変える
    const { name, border, ...optional } = parsed.data;
    const sent = Object.fromEntries(
      Object.entries(optional).filter(([key]) => key in body)
    );
    const { count } = await prisma.machine.updateMany({
      where: { id: body.id },
      data: { name, border, ...sent },
    });
    if (count === 0) {
      return new Response("遊技台が見つかりません。", { status: 404 });
    }
    return Response.json(
      await prisma.machine.findUniqueOrThrow({ where: { id: body.id } })
    );
  } catch (error) {
    return saveFailure("machine", "更新", error);
  }
}

// 遊技台の削除（権限が必要）と統合（管理者のみ）
export const DELETE = (request: Request) => handleRemove("machine", request);
