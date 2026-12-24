import { notFound, redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 戻り先は固定（URL から受け取ると外部サイトへの誘導に使われるため）
const DESTINATIONS = {
  login: { success: "/play", failure: "/auth/login" },
  link: { success: "/mypage?google=linked", failure: "/mypage" },
};

// Google 認証後に Supabase から戻ってくる URL。認証コードをセッションに交換する
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ mode: string }> }
) {
  const { mode } = await params;
  if (mode !== "login" && mode !== "link") notFound();
  const { success, failure } = DESTINATIONS[mode];

  const query = request.nextUrl.searchParams;
  const code = query.get("code");
  let errorCode =
    query.get("error") === "access_denied"
      ? "access_denied"
      : query.get("error_code") ?? query.get("error");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) redirect(success);
    console.error("OAuth code exchange failed:", error.message);
    errorCode = error.code ?? null;
  }
  redirect(
    `${failure}?google_error=${encodeURIComponent(errorCode ?? "unknown")}`
  );
}
