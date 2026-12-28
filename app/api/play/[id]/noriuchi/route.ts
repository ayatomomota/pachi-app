import { authorizeApi } from "@/lib/auth";
import {
  getPlayNoriuchi,
  NoriuchiError,
  respond,
  setPlayNoriuchi,
} from "@/lib/noriuchiData";

type Params = { params: Promise<{ id: string }> };

// 記録とノリ打ちの関係（含めているノリ打ちか、同じ日に参加中のノリ打ち）
export async function GET(_req: Request, { params }: Params) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { id } = await params;
  return respond(async () => ({ noriuchi: await getPlayNoriuchi(id, user.id) }));
}

// 記録をノリ打ちに含める（noriuchiId が null なら外す）
export async function PUT(req: Request, { params }: Params) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { id } = await params;
  const { noriuchiId } = (await req.json().catch(() => null)) ?? {};
  return respond(async () => {
    if (noriuchiId !== null && (typeof noriuchiId !== "string" || !noriuchiId)) {
      throw new NoriuchiError(400, "ノリ打ちが正しくありません。");
    }
    await setPlayNoriuchi(id, user.id, noriuchiId);
    return { noriuchi: await getPlayNoriuchi(id, user.id) };
  });
}
