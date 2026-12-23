import { prisma } from "@/lib/prisma";
import { authorizeApi } from "@/lib/auth";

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
