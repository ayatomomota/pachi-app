import { prisma } from "@/lib/prisma";
import { isFixedAdmin, requireAdmin } from "@/lib/auth";

// Google 連携中のユーザー（ユーザー ID → Google のメールアドレス）
// auth スキーマは Supabase の管理下にあるため、読み取れなくても一覧の表示は続け、null（不明）を返す
const getGoogleLinks = async () => {
  try {
    const rows = await prisma.$queryRaw<{ userId: string; email: string | null }[]>`
      SELECT user_id::text AS "userId", identity_data->>'email' AS email
      FROM auth.identities
      WHERE provider = 'google'`;
    return new Map(rows.map((r) => [r.userId, r.email]));
  } catch (error) {
    console.error("Failed to fetch Google identities:", error);
    return null;
  }
};

// サーバーコンポーネントからのみ呼ぶ（"use server" にするとクライアントから呼べてしまうため付けない）
export const getUsers = async () => {
  const currentUser = await requireAdmin();
  try {
    const [users, googleLinks] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          createdDate: true,
          role: true,
          _count: { select: { plays: true } },
        },
        orderBy: {
          createdDate: "desc",
        },
      }),
      getGoogleLinks(),
    ]);
    return users.map(({ _count, ...user }) => ({
      ...user,
      playCount: _count.plays,
      isFixedAdmin: isFixedAdmin(user.email),
      isGoogleLinked: googleLinks ? googleLinks.has(user.id) : null,
      googleEmail: googleLinks?.get(user.id) ?? null,
      isSelf: user.id === currentUser.id,
    }));
  } catch (error) {
    console.error("Failed to fetch users:", error);
    throw new Error("ユーザーの取得に失敗しました。");
  }
};
