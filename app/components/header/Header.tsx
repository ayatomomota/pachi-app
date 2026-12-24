import { getCurrentUser, getProfile, isAdmin } from "@/lib/auth";
import Link from "next/link";
import UserMenu from "./UserMenu";
import ThemeToggle from "./ThemeToggle";
import { FiActivity } from "react-icons/fi";

const Header = async () => {
  // getClaims は JWT をローカル検証するため、getUser より高速（middleware と同じ方式）
  const currentUser = await getCurrentUser();
  const user = currentUser
    ? {
        email: currentUser.email,
        name: (await getProfile(currentUser.id))?.name,
        isAdmin: await isAdmin(currentUser),
      }
    : null;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/60 bg-surface/70 backdrop-blur-xl supports-backdrop-filter:bg-surface/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo/Site Title */}
          <Link
            href={user ? "/play" : "/"}
            className="group flex items-center gap-2.5"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/30 transition-transform group-hover:scale-105">
              <FiActivity className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              パチンコ<span className="gradient-text">記録</span>
            </span>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <UserMenu user={user} />
            ) : (
              <>
                <Link href="/auth/login" className="btn btn-ghost btn-sm">
                  ログイン
                </Link>
                <Link href="/auth/signUp" className="btn btn-primary btn-sm">
                  新規登録
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
