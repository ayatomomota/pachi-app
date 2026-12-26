import { prisma } from "@/lib/prisma";
import { authorizeApi, isAdmin } from "@/lib/auth";

// ユーザーのアイコン画像（本人と管理者だけが見られる）
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { userId } = await params;
  const icon =
    userId === user.id || (await isAdmin(user))
      ? await prisma.userIcon.findUnique({ where: { userId } })
      : null;
  if (!icon) return new Response("画像が見つかりません。", { status: 404 });

  return new Response(icon.data, {
    headers: {
      "Content-Type": "image/jpeg",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
