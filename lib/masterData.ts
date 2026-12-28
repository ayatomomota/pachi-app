import { Prisma } from "@prisma/client";
import { authorizeApi, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// 遊技台と店舗（みんなで共有する一覧）に共通の処理（サーバー専用）

type Kind = "machine" | "store";

const settings = {
  machine: { label: "遊技台", permission: "MACHINE_DELETE" },
  store: { label: "店舗", permission: "STORE_DELETE" },
} as const;

// 追加・更新に失敗したときの応答
export const saveFailure = (kind: Kind, action: string, err: unknown) => {
  const { label } = settings[kind];
  if (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === "P2002"
  ) {
    return new Response(
      `同じ名前の${label}が登録されています。一覧にないときは、画面を読み込み直してください。`,
      { status: 409 }
    );
  }
  console.error(`${label}の${action}に失敗しました:`, err);
  return new Response(`${label}の${action}に失敗しました。`, { status: 500 });
};

// 使われている記録の件数（ID → 件数。使われていなければ含まれない）
export const getUsage = async (kind: Kind): Promise<Record<string, number>> => {
  if (kind === "machine") {
    const rows = await prisma.play.groupBy({ by: ["machineId"], _count: true });
    return Object.fromEntries(rows.map((r) => [r.machineId ?? "", r._count]));
  }
  const rows = await prisma.play.groupBy({ by: ["storeId"], _count: true });
  return Object.fromEntries(rows.map((r) => [r.storeId ?? "", r._count]));
};

type RemoveResult = "ok" | "notFound" | "inUse";

// 削除する。mergeInto があれば、記録をそちらへ移してから削除する
const remove = (kind: Kind, id: string, mergeInto: string | null) =>
  prisma.$transaction(async (tx): Promise<RemoveResult> => {
    // 外部キーは削除時に「未設定」になるため、確認してから削除するまでの間に
    // 新しい記録で選ばれないよう、対象の行をロックする
    const ids = Prisma.join(mergeInto ? [id, mergeInto] : [id]);
    const rows =
      kind === "machine"
        ? await tx.$queryRaw<{ id: string }[]>`
            SELECT id FROM "Machine" WHERE id IN (${ids}) ORDER BY id FOR UPDATE`
        : await tx.$queryRaw<{ id: string }[]>`
            SELECT id FROM "Store" WHERE id IN (${ids}) ORDER BY id FOR UPDATE`;
    if (rows.length !== (mergeInto ? 2 : 1)) return "notFound";

    if (kind === "machine") {
      if (mergeInto) {
        await tx.play.updateMany({
          where: { machineId: id },
          data: { machineId: mergeInto },
        });
        // まとめる先にボーダーがなければ引き継ぐ
        const { border } = await tx.machine.findUniqueOrThrow({ where: { id } });
        await tx.machine.updateMany({
          where: { id: mergeInto, border: null },
          data: { border },
        });
      } else if (await tx.play.count({ where: { machineId: id } })) {
        return "inUse";
      }
      await tx.machine.delete({ where: { id } });
    } else {
      if (mergeInto) {
        await tx.play.updateMany({
          where: { storeId: id },
          data: { storeId: mergeInto },
        });
      } else if (await tx.play.count({ where: { storeId: id } })) {
        return "inUse";
      }
      await tx.store.delete({ where: { id } });
    }
    return "ok";
  });

// DELETE の API。削除は権限が必要。まとめるのは、全員の記録が変わるため管理者だけ
export const handleRemove = async (kind: Kind, request: Request) => {
  const { label, permission } = settings[kind];
  const { user, error } = await authorizeApi({ permission });
  if (error) return error;

  const { id, mergeInto = null } = (await request.json().catch(() => null)) ?? {};
  if (typeof id !== "string" || !id) {
    return new Response(`${label}IDは必須です。`, { status: 400 });
  }
  if (
    mergeInto !== null &&
    (typeof mergeInto !== "string" || !mergeInto || mergeInto === id)
  ) {
    return new Response("まとめる先が不正です。", { status: 400 });
  }
  if (mergeInto && !(await isAdmin(user))) {
    return Response.json({ error: "権限がありません。" }, { status: 403 });
  }

  try {
    const result = await remove(kind, id, mergeInto);
    if (result === "notFound") {
      return new Response(`${label}が見つかりません。`, { status: 404 });
    }
    if (result === "inUse") {
      return new Response(
        "記録で使われているため削除できません。画面を読み込み直してください。",
        { status: 409 }
      );
    }
    return Response.json({ id });
  } catch (err) {
    console.error(`${label}の削除に失敗しました:`, err);
    return new Response(`${label}の削除に失敗しました。`, { status: 500 });
  }
};
