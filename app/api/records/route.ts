import { prisma } from "@/lib/prisma";
import { authorizeApi } from "@/lib/auth";
import { rotationTooSmallMessage } from "@/lib/rotation";
import type { Prisma } from "@prisma/client";

// 平均回転数を記録から計算し直して保存する（DB との往復を 1 回で済ませる）
const refreshAverage = async (tx: Prisma.TransactionClient, playId: string) => {
  const rows = await tx.$queryRaw<{ average: number }[]>`
    UPDATE "Play" SET average = (
      SELECT COALESCE(ROUND(AVG(diff), 2), 0)::float8 FROM "Record" WHERE "playId" = ${playId}
    )
    WHERE id = ${playId}
    RETURNING average`;
  return rows[0]?.average ?? 0;
};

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

  const { totalRotation, playId, startCount } = await req
    .json()
    .catch(() => ({}));

  const total = Math.trunc(Number(totalRotation));
  if (totalRotation === "" || totalRotation == null || !Number.isFinite(total) || total < 0) {
    return new Response("累計回転数は必須です。", { status: 400 });
  }
  if (typeof playId !== "string" || !playId) {
    return new Response("playIdは必須です。", { status: 400 });
  }

  // 遊技開始回転数は、画面で変更されたときだけ送られてくる
  if (startCount !== undefined && !Number.isInteger(startCount)) {
    return new Response("遊技開始回転数が不正です。", { status: 400 });
  }

  // 本人の遊技記録のみ対象。前回の値はクライアントから受け取らず DB から取得する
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
    return new Response("遊技記録が見つかりません。", { status: 404 });
  }

  // 最初の記録は遊技開始回転数と比較する
  const prev = play.records[0]?.total ?? startCount ?? play.startCount;
  if (prev === null) {
    return new Response("遊技開始回転数を入力してください。", { status: 400 });
  }
  if (total <= prev) {
    return new Response(rotationTooSmallMessage(prev, play.records.length > 0), {
      status: 400,
    });
  }

  const result = await prisma.$transaction(async (tx) => {
    if (startCount !== undefined && startCount !== play.startCount) {
      await tx.play.updateMany({
        where: { id: playId, userId: user.id },
        data: { startCount },
      });
    }
    const record = await tx.record.create({
      data: {
        total, // 累計回転数
        diff: total - prev, // 当該回転数
        playId,
      },
    });
    return { record, average: await refreshAverage(tx, playId) };
  });

  return Response.json(result);
}

export async function DELETE(req: Request) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { recordId } = await req.json().catch(() => ({}));
  if (typeof recordId !== "string" || !recordId) {
    return new Response("レコードIDは必須です。", { status: 400 });
  }

  const record = await prisma.record.findFirst({
    where: { id: recordId, play: { userId: user.id } },
    select: { playId: true },
  });
  if (!record) {
    return new Response("レコードが見つかりません。", { status: 404 });
  }

  const average = await prisma.$transaction(async (tx) => {
    await tx.record.deleteMany({ where: { id: recordId } });
    return refreshAverage(tx, record.playId);
  });

  return Response.json({ average });
}
