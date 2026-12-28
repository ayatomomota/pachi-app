import { getCurrentUser, isAdmin } from "@/lib/auth";
import BottomNavLinks from "./BottomNavLinks";

// 画面の下に固定するメニュー（ログイン中だけ表示する）
export default async function BottomNav() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <>
      {/* ページの最後がメニューに隠れないようにする */}
      <div className="h-14 shrink-0" aria-hidden />
      <BottomNavLinks isAdmin={await isAdmin(user)} />
    </>
  );
}
