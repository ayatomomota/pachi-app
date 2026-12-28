import { authorizeApi } from "@/lib/auth";
import { parseCode } from "@/lib/noriuchi";
import { joinNoriuchi, NoriuchiError, respond } from "@/lib/noriuchiData";

// 招待コードでノリ打ちに参加する
export async function POST(req: Request) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const body = (await req.json().catch(() => null)) ?? {};
  return respond(() => {
    const code = parseCode(body.code);
    if (!code) {
      throw new NoriuchiError(400, "招待コードは、8 文字の英数字で入力してください。");
    }
    return joinNoriuchi(code, user.id);
  });
}
