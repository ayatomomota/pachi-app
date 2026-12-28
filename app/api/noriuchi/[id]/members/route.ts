import { authorizeApi } from "@/lib/auth";
import { parseManualMember } from "@/lib/noriuchi";
import {
  getNoriuchi,
  NoriuchiError,
  removeMember,
  respond,
  saveManualMember,
} from "@/lib/noriuchiData";

type Params = { params: Promise<{ id: string }> };

// 手入力の参加者を保存する（memberId がなければ追加）
export async function PUT(req: Request, { params }: Params) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { id } = await params;
  const body = (await req.json().catch(() => null)) ?? {};
  const { memberId = null } = body;
  return respond(async () => {
    const parsed = parseManualMember(body);
    if (parsed.error !== undefined) throw new NoriuchiError(400, parsed.error);
    if (memberId !== null && typeof memberId !== "string") {
      throw new NoriuchiError(400, "参加者が正しくありません。");
    }
    await saveManualMember(id, user.id, memberId, parsed.data);
    return getNoriuchi(id, user.id);
  });
}

// 参加者を外す（アプリのユーザーを外せるのは、作成した人だけ）
export async function DELETE(req: Request, { params }: Params) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { id } = await params;
  const { memberId } = (await req.json().catch(() => null)) ?? {};
  return respond(async () => {
    if (typeof memberId !== "string") {
      throw new NoriuchiError(400, "参加者が正しくありません。");
    }
    await removeMember(id, user.id, memberId);
    return getNoriuchi(id, user.id);
  });
}
