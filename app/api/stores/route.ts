import { prisma } from "@/lib/prisma";
import { authorizeApi } from "@/lib/auth";
import { parseStoreName } from "@/lib/store";
import { Prisma } from "@prisma/client";

const failure = (action: string, err: unknown) => {
  if (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === "P2002"
  ) {
    return new Response("同じ名前の店舗が登録されています。", { status: 409 });
  }
  console.error(`店舗の${action}に失敗しました:`, err);
  return new Response(`店舗の${action}に失敗しました。`, { status: 500 });
};

// 店舗の追加（権限が必要）
export async function POST(request: Request) {
  const { error } = await authorizeApi({ permission: "STORE_CREATE" });
  if (error) return error;

  const body = (await request.json().catch(() => null)) ?? {};
  const parsed = parseStoreName(body.name);
  if (parsed.error !== undefined) {
    return new Response(parsed.error, { status: 400 });
  }

  try {
    const store = await prisma.store.create({ data: { name: parsed.name } });
    return Response.json(store, { status: 201 });
  } catch (err) {
    return failure("追加", err);
  }
}

// 店舗の編集（権限が必要）
export async function PUT(request: Request) {
  const { error } = await authorizeApi({ permission: "STORE_EDIT" });
  if (error) return error;

  const body = (await request.json().catch(() => null)) ?? {};
  if (typeof body.id !== "string" || !body.id) {
    return new Response("店舗IDは必須です。", { status: 400 });
  }
  const parsed = parseStoreName(body.name);
  if (parsed.error !== undefined) {
    return new Response(parsed.error, { status: 400 });
  }

  try {
    const { count } = await prisma.store.updateMany({
      where: { id: body.id },
      data: { name: parsed.name },
    });
    if (count === 0) {
      return new Response("店舗が見つかりません。", { status: 404 });
    }
    return Response.json({ id: body.id, name: parsed.name });
  } catch (err) {
    return failure("更新", err);
  }
}
