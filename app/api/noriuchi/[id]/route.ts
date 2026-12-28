import { authorizeApi } from "@/lib/auth";
import {
  deleteNoriuchi,
  getNoriuchi,
  leaveNoriuchi,
  NoriuchiError,
  reopenNoriuchi,
  respond,
  settleNoriuchi,
} from "@/lib/noriuchiData";

type Params = { params: Promise<{ id: string }> };

// 詳細の取得（参加者だけ）
export async function GET(_req: Request, { params }: Params) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { id } = await params;
  return respond(async () => {
    const view = await getNoriuchi(id, user.id);
    if (!view) throw new NoriuchiError(404, "ノリ打ちが見つかりません。");
    return view;
  });
}

// 精算（settle）、精算の取り消し（reopen）、参加をやめる（leave）
export async function POST(req: Request, { params }: Params) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { id } = await params;
  const { action, version, skipEmpty } = (await req.json().catch(() => null)) ?? {};
  return respond(async () => {
    if (action === "leave") return leaveNoriuchi(id, user.id);
    if (action === "settle") {
      await settleNoriuchi(id, user.id, version, skipEmpty === true);
    } else if (action === "reopen") await reopenNoriuchi(id, user.id);
    else throw new NoriuchiError(400, "操作が正しくありません。");
    return getNoriuchi(id, user.id);
  });
}

// 削除（作成した人だけ。遊技の記録は残る）
export async function DELETE(_req: Request, { params }: Params) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { id } = await params;
  return respond(() => deleteNoriuchi(id, user.id));
}
