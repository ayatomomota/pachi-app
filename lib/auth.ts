import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import type { Permission } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ALL_PERMISSIONS } from "@/lib/permissions";
import { getVerifiedClaims } from "@/lib/supabase/claims";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  email?: string;
};

// DB 上のロール、権限、プレイヤー名、アイコン（JWT には含めず毎リクエスト参照するので、変更は即座に反映される）
export const getProfile = cache(async (userId: string) =>
  prisma.user.findUnique({
    where: { id: userId },
    select: { role: true, permissions: true, name: true, iconUpdatedAt: true },
  })
);

// 管理者かどうかは DB の User.role だけで判定する
export const isAdmin = async (user: CurrentUser | null) =>
  !!user && (await getProfile(user.id))?.role === "ADMIN";

// ユーザーが持つ権限（管理者はすべて）
export const getPermissions = async (
  user: CurrentUser | null
): Promise<Permission[]> => {
  if (!user) return [];
  if (await isAdmin(user)) return ALL_PERMISSIONS;
  return (await getProfile(user.id))?.permissions ?? [];
};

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

// 管理画面のうち、権限があれば一般ユーザーも使える画面用：どれか 1 つでも持っていれば、持っている権限を返す
export const requirePermission = async (
  anyOf: Permission[] = ALL_PERMISSIONS
) => {
  const permissions = await getPermissions(await requireUser());
  if (!anyOf.some((key) => permissions.includes(key))) notFound();
  return permissions;
};

// API ルート用：認証・認可に失敗したら Response を返す
export const authorizeApi = async (
  options: { permission?: Permission | Permission[] } = {}
): Promise<
  { user: CurrentUser; error?: never } | { user?: never; error: Response }
> => {
  const user = await getCurrentUser();
  if (!user) {
    return { error: Response.json({ error: "ログインが必要です。" }, { status: 401 }) };
  }
  // 複数渡したときは、どれか 1 つを持っていればよい
  if (options.permission) {
    const anyOf = [options.permission].flat();
    const permissions = await getPermissions(user);
    if (!anyOf.some((key) => permissions.includes(key))) {
      return { error: Response.json({ error: "権限がありません。" }, { status: 403 }) };
    }
  }
  return { user };
};
