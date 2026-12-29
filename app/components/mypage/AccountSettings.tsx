"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiChevronRight,
  FiDownload,
  FiLock,
  FiLogOut,
  FiSun,
} from "react-icons/fi";
import { useCsvExport } from "@/app/hooks/useCsvExport";
import ThemeSetting from "./ThemeSetting";

const rowClass =
  "flex w-full items-center gap-3 px-3 py-3 text-left text-sm font-medium transition-colors sm:px-5 sm:py-4";

export default function AccountSettings() {
  const router = useRouter();
  const { save, isBusy, message } = useCsvExport();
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
        <div className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-900 sm:px-5 sm:py-3">
          <FiSun className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
          <span className="flex-1">テーマ</span>
          <ThemeSetting />
        </div>
        <Link
          href="/mypage/password"
          className={`${rowClass} text-slate-900 hover:bg-indigo-50/40`}
        >
          <FiLock className="h-4 w-4 shrink-0 text-slate-400" />
          <span className="flex-1">パスワードの変更</span>
          <FiChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
        </Link>
        <div>
          <button
            type="button"
            onClick={() => void save()}
            disabled={isBusy}
            className={`${rowClass} text-slate-900 hover:bg-indigo-50/40 disabled:opacity-60`}
          >
            <FiDownload className="h-4 w-4 shrink-0 text-slate-400" />
            {isBusy ? "準備中..." : "遊技の記録を CSV で保存"}
          </button>
          <p role="status" className="px-3 pb-3 text-xs text-slate-500 empty:hidden sm:px-5">
            {message}
          </p>
        </div>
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
