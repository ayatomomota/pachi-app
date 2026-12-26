import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getVerifiedClaims } from "@/lib/supabase/claims";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  email?: string;
};

// DB 上のロール、プレイヤー名、アイコン（JWT には含めず毎リクエスト参照するので、変更は即座に反映される）
export const getProfile = cache(async (userId: string) =>
  prisma.user.findUnique({
    where: { id: userId },
    select: { role: true, name: true, iconUpdatedAt: true },
  })
);

// 管理者かどうかは DB の User.role だけで判定する
export const isAdmin = async (user: CurrentUser | null) =>
  !!user && (await getProfile(user.id))?.role === "ADMIN";

// ログイン中のユーザー（JWT を検証した claims から取得。1 リクエスト内ではキャッシュ）
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createClient();
  const claims = await getVerifiedClaims(supabase);
  if (!claims?.sub) return null;
  return { id: claims.sub, email: claims.email as string | undefined };
});

// ページ・サーバーアクション用：未ログインならログイン画面へ
export const requireUser = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login");
  return user;
};

// 管理画面用：管理者以外には存在自体を見せない
export const requireAdmin = async () => {
  const user = await requireUser();
  if (!(await isAdmin(user))) notFound();
  return user;
};

// API ルート用：認証・認可に失敗したら Response を返す
export const authorizeApi = async (
  options: { admin?: boolean } = {}
): Promise<
  { user: CurrentUser; error?: never } | { user?: never; error: Response }
> => {
  const user = await getCurrentUser();
  if (!user) {
    return { error: Response.json({ error: "ログインが必要です。" }, { status: 401 }) };
  }
  if (options.admin && !(await isAdmin(user))) {
    return { error: Response.json({ error: "権限がありません。" }, { status: 403 }) };
  }
  return { user };
};
