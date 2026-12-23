import { prisma } from "@/lib/prisma";
import { authorizeApi } from "@/lib/auth";

// 指定した遊戯記録がログイン中のユーザーのものか確認する
const ownsPlay = async (playId: string, userId: string) =>
  (await prisma.play.count({ where: { id: playId, userId } })) > 0;

export async function GET(req: Request) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const playId = new URL(req.url).searchParams.get("playId");
  if (!playId) {
    return new Response("playIdは必須です。", { status: 400 });
  }

  const records = await prisma.record.findMany({
    where: { playId, play: { userId: user.id } },
    orderBy: { id: "asc" },
  });
  return Response.json(records);
}

export async function POST(req: Request) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { totalRotation, prevTotalRotation, playId } = await req
    .json()
    .catch(() => ({}));

  const total = Number(totalRotation);
  if (totalRotation === "" || totalRotation == null || !Number.isFinite(total) || total < 0) {
    return new Response("累計回転数は必須です。", { status: 400 });
  }
  if (typeof playId !== "string" || !playId) {
    return new Response("playIdは必須です。", { status: 400 });
  }
  if (!(await ownsPlay(playId, user.id))) {
    return new Response("遊戯記録が見つかりません。", { status: 404 });
  }

  const prev = Number(prevTotalRotation);
  const rotation =
    prevTotalRotation != null && Number.isFinite(prev) ? total - prev : total;

  const record = await prisma.record.create({
    data: {
      total: Math.trunc(total), // 累計回転数
      diff: rotation < 0 ? 0 : Math.trunc(rotation), // 当該回転数
      playId,
    },
  });

  return Response.json(record);
}

export async function DELETE(req: Request) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { recordId } = await req.json().catch(() => ({}));
  if (typeof recordId !== "string" || !recordId) {
    return new Response("レコードIDは必須です。", { status: 400 });
  }

  const { count } = await prisma.record.deleteMany({
    where: { id: recordId, play: { userId: user.id } },
  });
  if (count === 0) {
    return new Response("レコードが見つかりません。", { status: 404 });
  }

  return new Response("削除しました。", { status: 200 });
}
