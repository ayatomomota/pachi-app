"use client";
import { useEffect } from "react";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import type { IconType } from "react-icons";
import { ADMIN_COOKIE } from "./adminCookie";
import { FiArchive, FiClock, FiSettings, FiUser, FiUsers } from "react-icons/fi";

const ITEMS = [
  { href: "/play", label: "履歴", icon: FiClock },
  { href: "/noriuchi", label: "ノリ打ち", icon: FiUsers },
  { href: "/saved-balls", label: "貯玉", icon: FiArchive },
  { href: "/mypage", label: "マイページ", icon: FiUser },
];
const ADMIN_ITEM = { href: "/admin", label: "管理", icon: FiSettings };

type Props = {
  isAdmin: boolean;
  confirmedUserId?: string; // 管理者かどうかを確認し終えたユーザー（確認前なら渡さない）
};

export default function BottomNavLinks({ isAdmin, confirmedUserId }: Props) {
  const pathname = usePathname();
  const items = isAdmin ? [...ITEMS, ADMIN_ITEM] : ITEMS;

  // 次に開いたとき、確認を待つ間の表示に使う（権限の判定には使わない）
  useEffect(() => {
    if (!confirmedUserId) return;
    document.cookie = `${ADMIN_COOKIE}=${isAdmin ? confirmedUserId : ""}; path=/; max-age=${isAdmin ? 31_536_000 : 0}; samesite=lax`;
  }, [isAdmin, confirmedUserId]);

  return (
    <nav
      aria-label="メインメニュー"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/60 bg-surface/95 pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] backdrop-blur-xl"
    >
      <ul className="mx-auto flex max-w-2xl">
        {items.map(({ href, label, icon }) => {
          const isActive = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href} className="min-w-0 flex-1">
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
              >
                <Item label={label} icon={icon} isActive={isActive} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

type ItemProps = { label: string; icon: IconType; isActive: boolean };

// 押したことがすぐ分かるよう、移動を待つ間も色を付ける
function Item({ label, icon: Icon, isActive }: ItemProps) {
  const { pending } = useLinkStatus();
  return (
    <span
      className={`flex h-14 flex-col items-center justify-center gap-0.5 whitespace-nowrap text-[11px] font-medium transition-colors ${
        isActive || pending
          ? "text-indigo-600 dark:text-indigo-400"
          : "text-slate-500"
      }`}
    >
      <Icon className={`h-5.5 w-5.5 ${pending ? "animate-pulse" : ""}`} aria-hidden />
      {label}
    </span>
  );
}
