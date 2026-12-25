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
    console.error("遊戯台一覧の取得に失敗しました:", error);
    return new Response("遊戯台一覧の取得に失敗しました。", { status: 500 });
  }
}

// 遊戯台の追加は管理者のみ
export async function POST(request: Request) {
  const { error } = await authorizeApi({ admin: true });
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
    console.error("遊戯台の追加に失敗しました:", error);
    return new Response("遊戯台の追加に失敗しました。", { status: 500 });
  }
}

// 遊戯台の編集は管理者のみ
export async function PUT(request: Request) {
  const { error } = await authorizeApi({ admin: true });
  if (error) return error;

  try {
    const body = (await request.json().catch(() => null)) ?? {};
    if (typeof body.id !== "string" || !body.id) {
      return new Response("遊戯台IDは必須です。", { status: 400 });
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
      return new Response("遊戯台が見つかりません。", { status: 404 });
    }
    return Response.json({ id: body.id, ...parsed.data });
  } catch (error) {
    console.error("遊戯台の更新に失敗しました:", error);
    return new Response("遊戯台の更新に失敗しました。", { status: 500 });
  }
}
