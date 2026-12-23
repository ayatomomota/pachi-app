import type { JwtPayload, SupabaseClient } from "@supabase/supabase-js";

const CACHE_TTL_MS = 5 * 60_000;
const CACHE_MAX = 1000;

// 検証済みトークン → claims。キーは署名を含むトークン全体なので、改ざんされたものは一致しない
const verified = new Map<string, { claims: JwtPayload; expiresAt: number }>();

// ログイン中のユーザーの claims を検証して返す（未ログイン・無効なら null）
//
// トークンの署名が共有シークレット（HS256）の場合、getClaims は毎回 Supabase に問い合わせる。
// 1 回の画面遷移で何度も呼ばれて遅くなるため、検証に成功したトークンは短時間だけ結果を再利用する。
export const getVerifiedClaims = async (
  supabase: SupabaseClient
): Promise<JwtPayload | null> => {
  // 期限切れのトークンはここで更新される。session の中身は未検証なので、トークン以外は使わない
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return null;

  const now = Date.now();
  const cached = verified.get(token);
  if (cached && cached.expiresAt > now) return cached.claims;
  verified.delete(token);

  const { data: result } = await supabase.auth.getClaims(token);
  const claims = result?.claims;
  if (!claims) return null;

  if (verified.size >= CACHE_MAX) {
    verified.delete(verified.keys().next().value!); // 古いものから捨てる
  }
  verified.set(token, {
    claims,
    expiresAt: Math.min(claims.exp * 1000, now + CACHE_TTL_MS),
  });
  return claims;
};
