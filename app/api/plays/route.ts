import { prisma } from "@/lib/prisma";
import { authorizeApi } from "@/lib/auth";
import { todayAsPlayDate } from "@/lib/date";
import { Prisma } from "@prisma/client";

// 遊戯記録の作成（遊戯日の初期値は日本時間の今日。後から変更できる）
// ID は画面側で決めて送る。userId は受け取らず、必ずサーバー側のセッションから決める
export async function POST(req: Request) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { id } = (await req.json().catch(() => null)) ?? {};
  if (typeof id !== "string" || !/^[0-9a-f]{32}$/.test(id)) {
    return new Response("遊戯IDが不正です。", { status: 400 });
  }

  try {
    await prisma.play.create({
      data: { id, userId: user.id, playDate: todayAsPlayDate() },
      select: { id: true },
    });
  } catch (err) {
    const isDuplicate =
      err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002";
    if (!isDuplicate) throw err;
    // 応答が届かずに再試行された場合。本人の記録として作成済みなら成功とする
    const existing = await prisma.play.count({ where: { id, userId: user.id } });
    if (!existing) return new Response("遊戯IDが不正です。", { status: 409 });
  }
  return Response.json({ id });
}

// 遊戯記録の削除（本人のものだけ）
export async function DELETE(req: Request) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { playId } = await req.json().catch(() => ({}));
  if (typeof playId !== "string" || !playId) {
    return new Response("遊戯IDは必須です。", { status: 400 });
  }

  const { count } = await prisma.play.deleteMany({
    where: { id: playId, userId: user.id },
  });
  if (count === 0) {
    return new Response("遊戯記録が見つかりません。", { status: 404 });
  }

  return new Response("削除しました。", { status: 200 });
}
