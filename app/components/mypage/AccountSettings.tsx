"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiChevronRight, FiLock, FiLogOut } from "react-icons/fi";

const rowClass =
  "flex w-full items-center gap-3 px-3 py-3 text-left text-sm font-medium transition-colors sm:px-5 sm:py-4";

export default function AccountSettings() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/auth/login");
    router.refresh();
  };

  return (
    <section className="card overflow-hidden">
      <div className="border-b border-slate-100 px-3 py-2 sm:px-5 sm:py-4">
        <h2 className="card-title">アカウント設定</h2>
      </div>

      <div className="divide-y divide-slate-100">
        <Link
          href="/mypage/password"
          className={`${rowClass} text-slate-900 hover:bg-indigo-50/40`}
        >
          <FiLock className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="flex-1">パスワードの変更</span>
          <FiChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className={`${rowClass} text-rose-600 hover:bg-rose-50 disabled:opacity-60`}
        >
          <FiLogOut className="h-4 w-4 shrink-0" />
          {isLoggingOut ? "ログアウト中..." : "ログアウト"}
        </button>
      </div>
    </section>
  );
}
