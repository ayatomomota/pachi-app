import { prisma } from "@/lib/prisma";
import { authorizeApi } from "@/lib/auth";
import { rotationTooSmallMessage } from "@/lib/rotation";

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

  const { totalRotation, playId } = await req
    .json()
    .catch(() => ({}));

  const total = Math.trunc(Number(totalRotation));
  if (totalRotation === "" || totalRotation == null || !Number.isFinite(total) || total < 0) {
    return new Response("累計回転数は必須です。", { status: 400 });
  }
  if (typeof playId !== "string" || !playId) {
    return new Response("playIdは必須です。", { status: 400 });
  }

  // 本人の遊戯記録のみ対象。前回の値はクライアントから受け取らず DB から取得する
  const play = await prisma.play.findFirst({
    where: { id: playId, userId: user.id },
    select: {
      startCount: true,
      records: {
        select: { total: true },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });
  if (!play) {
    return new Response("遊戯記録が見つかりません。", { status: 404 });
  }

  // 最初の記録は遊戯開始回転数と比較する
  const prev = play.records[0]?.total ?? play.startCount;
  if (prev === null) {
    return new Response("遊戯開始回転数を入力してください。", { status: 400 });
  }
  if (total <= prev) {
    return new Response(rotationTooSmallMessage(prev, play.records.length > 0), {
      status: 400,
    });
  }

  const record = await prisma.record.create({
    data: {
      total, // 累計回転数
      diff: total - prev, // 当該回転数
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
