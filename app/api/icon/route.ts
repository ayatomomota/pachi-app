import { prisma } from "@/lib/prisma";
import { authorizeApi } from "@/lib/auth";
import { ICON_BYTES_MAX, isValidIcon } from "@/lib/icon";

const invalid = () => new Response("この画像は保存できません。", { status: 400 });

// ログイン中のユーザー自身のアイコン画像を設定する（本文は JPEG のデータ）
export async function PUT(request: Request) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  // 大きすぎるデータは読み込む前に断る
  if (Number(request.headers.get("content-length")) > ICON_BYTES_MAX) {
    return invalid();
  }
  const data = new Uint8Array(await request.arrayBuffer());
  if (!isValidIcon(data)) return invalid();

  const iconUpdatedAt = new Date();
  try {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        iconUpdatedAt,
        icon: { upsert: { create: { data }, update: { data } } },
      },
    });
    return Response.json({ iconUpdatedAt });
  } catch (err) {
    console.error("アイコンの保存に失敗しました:", err);
    return new Response("画像の保存に失敗しました。", { status: 500 });
  }
}

// ログイン中のユーザー自身のアイコン画像を削除する（頭文字の表示に戻す）
export async function DELETE() {
  const { user, error } = await authorizeApi();
  if (error) return error;

  try {
    await prisma.$transaction([
      prisma.userIcon.deleteMany({ where: { userId: user.id } }),
      prisma.user.updateMany({
        where: { id: user.id },
        data: { iconUpdatedAt: null },
      }),
    ]);
    return Response.json({ iconUpdatedAt: null });
  } catch (err) {
    console.error("アイコンの削除に失敗しました:", err);
    return new Response("画像の削除に失敗しました。", { status: 500 });
  }
}
