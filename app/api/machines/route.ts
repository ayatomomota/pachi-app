import { prisma } from "@/lib/prisma";
import { authorizeApi } from "@/lib/auth";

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
    const { name: rawName } = await request.json();
    const name = typeof rawName === "string" ? rawName.trim() : "";

    if (!name || name.length > 100) {
      return new Response("無効な機器名です。", { status: 400 });
    }

    const newMachine = await prisma.machine.create({
      data: { name },
    });

    return Response.json(newMachine, { status: 201 });
  } catch (error) {
    console.error("遊戯台の追加に失敗しました:", error);
    return new Response("遊戯台の追加に失敗しました。", { status: 500 });
  }
}
