import Link from "next/link";
import type { Permission } from "@prisma/client";
import { FiArrowUpRight, FiMapPin, FiPlusSquare, FiUsers } from "react-icons/fi";
import { MACHINE_PERMISSIONS, STORE_PERMISSIONS } from "@/lib/permissions";

type AdminMenuItem = {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
  accent?: string;
};

// 開ける画面だけをメニューに出す（requires がない画面は管理者のみ）
const menu: (AdminMenuItem & { requires?: Permission[] })[] = [
  {
    href: "/admin/add-machine",
    icon: <FiPlusSquare className="h-5 w-5" />,
    accent: "bg-indigo-50 text-indigo-600 dark:text-indigo-400",
    title: "遊技台の管理",
    description: "遊技台の追加と、登録済みの台の確認を行います。",
    requires: MACHINE_PERMISSIONS,
  },
  {
    href: "/admin/stores",
    icon: <FiMapPin className="h-5 w-5" />,
    accent: "bg-amber-500/10 text-amber-600",
    title: "店舗の管理",
    description: "記録画面で選べる店舗の追加と、名前の編集を行います。",
    requires: STORE_PERMISSIONS,
  },
  {
    href: "/admin/user-management",
    icon: <FiUsers className="h-5 w-5" />,
    accent: "bg-emerald-50 text-emerald-600",
    title: "ユーザー管理",
    description: "ユーザー情報の閲覧や権限の変更を行います。",
  },
];

export const getMenuItems = (
  permissions: Permission[],
  isAdmin: boolean
): AdminMenuItem[] =>
  menu.filter(
    ({ requires }) =>
      isAdmin || requires?.some((key) => permissions.includes(key))
  );

const AdminMenu = ({ menuItems }: { menuItems: AdminMenuItem[] }) => {
  return (
    <section>
      <h2 className="mb-2 text-sm sm:mb-4 font-semibold uppercase tracking-wider text-slate-500">
        管理ツール
      </h2>
      <div className="grid grid-cols-1 gap-2 sm:gap-4 sm:grid-cols-2">
        {menuItems.map((item) => {
          const disabled = item.href === "#";
          return (
            <Link
              href={item.href}
              key={item.title}
              aria-disabled={disabled}
              className={`card group relative flex flex-col gap-2 p-3 sm:gap-4 sm:p-5 transition-all duration-200 ${
                disabled
                  ? "pointer-events-none opacity-60"
                  : "hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10 hover:ring-indigo-200"
              }`}
            >
              <div className="flex items-start justify-between">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                    item.accent ?? "bg-slate-100 text-slate-600"
                  }`}
                >
                  {item.icon}
                </span>
                {disabled ? (
                  <span className="badge bg-slate-100 text-slate-500">
                    準備中
                  </span>
                ) : (
                  <FiArrowUpRight className="h-5 w-5 text-slate-300 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-indigo-500 dark:group-hover:text-indigo-400" />
                )}
              </div>
              <div>
                <p className="font-semibold text-slate-900 transition-colors group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                  {item.title}
                </p>
                <p className="mt-1 text-sm text-slate-500">{item.description}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default AdminMenu;
