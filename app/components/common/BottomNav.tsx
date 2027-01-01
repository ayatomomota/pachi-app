import { Suspense } from "react";
import { cookies } from "next/headers";
import { type CurrentUser, getCurrentUser, isAdmin } from "@/lib/auth";
import { ADMIN_COOKIE } from "./adminCookie";
import BottomNavLinks from "./BottomNavLinks";

// 画面の下に固定するメニュー（ログイン中だけ表示する）
export default async function BottomNav() {
  const user = await getCurrentUser();
  if (!user) return null;
  // 前回この端末で管理者だった人には、確認が終わる前から「管理」も出して、並びが動かないようにする
  const wasAdmin = (await cookies()).get(ADMIN_COOKIE)?.value === user.id;

  return (
    <>
      {/* ページの最後がメニューに隠れないようにする */}
      <div className="h-14 shrink-0" aria-hidden />
      {/* DB の確認を待つと、画面全体の表示が止まる。先に枠とメニューを送る */}
      <Suspense fallback={<BottomNavLinks isAdmin={wasAdmin} />}>
        <ConfirmedLinks user={user} />
      </Suspense>
    </>
  );
}

async function ConfirmedLinks({ user }: { user: CurrentUser }) {
  return <BottomNavLinks isAdmin={await isAdmin(user)} confirmedUserId={user.id} />;
}
