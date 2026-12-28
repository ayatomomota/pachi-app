import { prisma } from "@/lib/prisma";
import { authorizeApi } from "@/lib/auth";
import { todayAsPlayDate } from "@/lib/date";
import { createPlay, deletePlay, respond } from "@/lib/noriuchiData";
import { Prisma } from "@prisma/client";

const hasCode = (err: unknown, code: string) =>
  err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;

// 遊技記録の作成（遊技日の初期値は日本時間の今日。後から変更できる）
// ID と、前の記録から引き継ぐ店舗は画面側で決めて送る。userId は受け取らず、必ずサーバー側のセッションから決める
export async function POST(req: Request) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { id, storeId = null } = (await req.json().catch(() => null)) ?? {};
  if (typeof id !== "string" || !/^[0-9a-f]{32}$/.test(id)) {
    return new Response("遊技IDが不正です。", { status: 400 });
  }
  if (storeId !== null && (typeof storeId !== "string" || !storeId)) {
    return new Response("店舗が不正です。", { status: 400 });
  }

  const create = (storeId: string | null) =>
    createPlay({ id, userId: user.id, playDate: todayAsPlayDate(), storeId });

  try {
    await create(storeId).catch((err) => {
      // 店舗がなくなっていても記録は作れるよう、店舗を未設定にして作成する
      if (storeId !== null && hasCode(err, "P2003")) return create(null);
      throw err;
    });
  } catch (err) {
    if (!hasCode(err, "P2002")) throw err;
    // 応答が届かずに再試行された場合。本人の記録として作成済みなら成功とする
    const existing = await prisma.play.count({ where: { id, userId: user.id } });
    if (!existing) return new Response("遊技IDが不正です。", { status: 409 });
  }
  return Response.json({ id });
}

// 遊技記録の削除（本人のものだけ。精算済みのノリ打ちに含まれていれば削除できない）
export async function DELETE(req: Request) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { playId } = await req.json().catch(() => ({}));
  if (typeof playId !== "string" || !playId) {
    return new Response("遊技IDは必須です。", { status: 400 });
  }

  return respond(() => deletePlay(playId, user.id));
}
