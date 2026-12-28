import { authorizeApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isValidBalls } from "@/lib/savedBalls";
import { setSavedBalls } from "@/lib/savedBallsData";

// 店舗の貯玉の残高を、実際の玉数に合わせる（本人の残高だけ）
export async function PUT(req: Request) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const body = (await req.json().catch(() => null)) ?? {};
  const storeId: unknown = body.storeId;
  const balls: unknown = body.balls ?? null;
  if (typeof storeId !== "string" || !storeId) {
    return Response.json({ error: "店舗を選んでください。" }, { status: 400 });
  }
  if (!isValidBalls(balls) || balls === null) {
    return Response.json({ error: "玉数が正しくありません。" }, { status: 400 });
  }
  if (!(await prisma.store.count({ where: { id: storeId } }))) {
    return Response.json({ error: "店舗が見つかりません。" }, { status: 404 });
  }
  try {
    await setSavedBalls(user.id, storeId, balls);
    return Response.json({ storeId, balls });
  } catch (err) {
    console.error("貯玉の保存に失敗しました:", err);
    return Response.json({ error: "保存に失敗しました。" }, { status: 500 });
  }
}
