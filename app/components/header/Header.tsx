import { getCurrentUser } from "@/lib/auth";
import { isDevelopment } from "@/lib/env";
import Link from "next/link";
import { FiActivity } from "react-icons/fi";

const version = process.env.NEXT_PUBLIC_APP_VERSION;

const Header = async () => {
  // getClaims は JWT をローカル検証するため、getUser より高速（middleware と同じ方式）
  const user = await getCurrentUser();

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b pt-[env(safe-area-inset-top)] bg-surface/70 backdrop-blur-xl supports-backdrop-filter:bg-surface/60 ${
        isDevelopment ? "border-amber-400" : "border-slate-200/60"
      }`}
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="flex h-12 items-center sm:h-16 justify-between">
          {/* Logo/Site Title */}
          <Link
            href={user ? "/play" : "/"}
            className="group relative flex shrink-0 items-center gap-2.5 whitespace-nowrap"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-linear-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/30 transition-transform group-hover:scale-105 sm:h-9 sm:w-9 sm:rounded-xl">
              <FiActivity className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <span className="text-base font-bold sm:text-lg tracking-tight text-slate-900">
              パチンコ<span className="gradient-text">記録</span>
            </span>
            {/* 本番のアプリと見分けるための印。タイトルの幅を取らないようアイコンに重ねる */}
            {isDevelopment && (
              <span className="absolute left-3.5 top-full -mt-2 -translate-x-1/2 whitespace-nowrap rounded bg-amber-400 px-1 py-0.5 text-[11px] font-bold leading-none text-[#451a03] sm:left-4.5">
                開発
              </span>
            )}
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-2">
            <Link
              href="/release-notes"
              aria-label={`リリースノート（v${version}）`}
              className={`py-2 text-[11px] tabular-nums text-slate-500 underline-offset-2 hover:underline ${
                user ? "" : "hidden min-[375px]:block" // 狭い画面では、ログインと新規登録を優先する
              }`}
            >
              v{version}
            </Link>
            {!user && (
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
