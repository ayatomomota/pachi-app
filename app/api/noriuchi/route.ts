import { authorizeApi } from "@/lib/auth";
import { parseDateKey } from "@/lib/noriuchi";
import { createNoriuchi, NoriuchiError, respond } from "@/lib/noriuchiData";

// ノリ打ちを始める（作成した人は、最初の参加者になる）
export async function POST(req: Request) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { dateKey } = (await req.json().catch(() => null)) ?? {};
  return respond(() => {
    const date = parseDateKey(dateKey);
    if (!date) throw new NoriuchiError(400, "日付が正しくありません。");
    return createNoriuchi(user.id, date);
  });
}
