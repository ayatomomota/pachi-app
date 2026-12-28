"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { FiFileText, FiLogOut, FiSettings, FiUser } from "react-icons/fi"; // react-iconsからアイコンをインポート
import Avatar, { AvatarUser } from "../common/Avatar";
import UserMenuLink from "./UserMenuLink";

type MenuUser = AvatarUser & { canManage?: boolean };

export default function UserMenu({ user }: { user: MenuUser }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // メニューの外側をクリックしたときにメニューを閉じる
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Escapeキーでメニューを閉じる
  useEffect(() => {
    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeydown);
    return () => {
      document.removeEventListener("keydown", handleKeydown);
    };
  }, []);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/auth/login");
    router.refresh(); // ヘッダーを未ログインの表示に更新する
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      {/* ユーザーアイコン */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="メニュー"
        className="rounded-full shadow-md shadow-indigo-500/30 ring-2 ring-surface transition hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30"
      >
        <Avatar user={user} className="h-9 w-9 rounded-full text-sm" />
      </button>

      {/* ドロップダウンメニュー */}
      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 z-10 mt-2 w-64 origin-top-right animate-pop-in rounded-2xl bg-surface/95 p-1.5 shadow-xl shadow-black/10 ring-1 ring-slate-900/5 backdrop-blur-xl"
        >
          <div className="mb-1 flex items-center gap-3 border-b border-slate-100 px-3 py-3">
            <Avatar user={user} className="h-9 w-9 rounded-full text-sm" />
            <div className="min-w-0">
              <p className="text-xs text-slate-400">ログイン中</p>
              <p className="truncate text-sm font-medium text-slate-900">
                {user.name ?? user.email}
              </p>
              {user.name && (
                <p className="truncate text-xs text-slate-500">{user.email}</p>
              )}
            </div>
          </div>
          <UserMenuLink
            text="マイページ"
            icon={<FiUser className="h-4 w-4 text-slate-400" />}
            href="/mypage"
            setIsOpen={setIsOpen}
          />
          {user.canManage && (
            <UserMenuLink
              text="管理ページ"
              icon={<FiSettings className="h-4 w-4 text-slate-400" />}
              href="/admin"
              setIsOpen={setIsOpen}
            />
          )}
          <UserMenuLink
            text="リリースノート"
            icon={<FiFileText className="h-4 w-4 text-slate-400" />}
            href="/release-notes"
            setIsOpen={setIsOpen}
          />
          <div className="my-1 border-t border-slate-100" />
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
          >
            <FiLogOut className="h-4 w-4" />
            <span>ログアウト</span>
          </button>
        </div>
      )}
    </div>
  );
}
