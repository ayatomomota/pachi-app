import { prisma } from "@/lib/prisma";
import { authorizeApi } from "@/lib/auth";
import { parseMachineInput } from "@/lib/machine";

export async function GET() {
  const { error } = await authorizeApi();
  if (error) return error;

  try {
    const machines = await prisma.machine.findMany({
      orderBy: { name: "asc" },
    });
    return Response.json(machines);
  } catch (error) {
    console.error("遊技台一覧の取得に失敗しました:", error);
    return new Response("遊技台一覧の取得に失敗しました。", { status: 500 });
  }
}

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

    const newMachine = await prisma.machine.create({ data: parsed.data });

    return Response.json(newMachine, { status: 201 });
  } catch (error) {
    console.error("遊技台の追加に失敗しました:", error);
    return new Response("遊技台の追加に失敗しました。", { status: 500 });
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

    const { count } = await prisma.machine.updateMany({
      where: { id: body.id },
      data: parsed.data,
    });
    if (count === 0) {
      return new Response("遊技台が見つかりません。", { status: 404 });
    }
    return Response.json({ id: body.id, ...parsed.data });
  } catch (error) {
    console.error("遊技台の更新に失敗しました:", error);
    return new Response("遊技台の更新に失敗しました。", { status: 500 });
  }
}
