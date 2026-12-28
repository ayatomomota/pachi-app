import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getVerifiedClaims } from "./claims";
import { invitePath, parseCode } from "@/lib/noriuchi";

// ログインしていない人が招待リンクを開いたとき、ログインしたあとに招待の画面へ戻すための Cookie。
// Google やメールの確認を通っても残るよう、URL ではなく Cookie に持つ
const INVITE_COOKIE = "invite";
const INVITE_MAX_AGE = 3600;

// 招待リンクのパスなら、その招待コード
const inviteCodeOf = (pathname: string) =>
  pathname.startsWith(invitePath("")) ? parseCode(pathname.split("/")[3]) : null;

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          // options（有効期限など）を渡さないと、ブラウザを閉じたときにログアウトされる
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // getVerifiedClaims(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  // IMPORTANT: Don't remove getVerifiedClaims()（セッションの更新も兼ねる）
  const user = await getVerifiedClaims(supabase);

  if (
    !user &&
    !request.nextUrl.pathname.startsWith("/login") &&
    !request.nextUrl.pathname.startsWith("/auth") &&
    !request.nextUrl.pathname.startsWith("/release-notes")
  ) {
    // no user, potentially respond by redirecting the user to the login page
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    const response = NextResponse.redirect(url);
    const code = inviteCodeOf(request.nextUrl.pathname);
    if (code) {
      response.cookies.set(INVITE_COOKIE, code, {
        maxAge: INVITE_MAX_AGE,
        httpOnly: true,
        sameSite: "lax",
        path: "/",
      });
    }
    return response;
  }

  if (user && request.cookies.has(INVITE_COOKIE)) {
    if (request.nextUrl.pathname === "/play") {
      const code = parseCode(request.cookies.get(INVITE_COOKIE)?.value);
      if (code) {
        const url = request.nextUrl.clone();
        url.pathname = invitePath(code);
        const response = NextResponse.redirect(url);
        // 更新されたセッションを失わないよう、Cookie を引き継ぐ
        supabaseResponse.cookies
          .getAll()
          .forEach((cookie) => response.cookies.set(cookie));
        return response;
      }
    }
    // 招待の画面に着いたら、役目を終える
    if (inviteCodeOf(request.nextUrl.pathname)) {
      supabaseResponse.cookies.delete(INVITE_COOKIE);
    }
  }

  // IMPORTANT: You *must* return the supabaseResponse object as it is. If you're
  // creating a new response object with NextResponse.next() make sure to:
  // 1. Pass the request in it, like so:
  //    const myNewResponse = NextResponse.next({ request })
  // 2. Copy over the cookies, like so:
  //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
  // 3. Change the myNewResponse object to fit your needs, but avoid changing
  //    the cookies!
  // 4. Finally:
  //    return myNewResponse
  // If this is not done, you may be causing the browser and server to go out
  // of sync and terminate the user's session prematurely!

  return supabaseResponse;
}
