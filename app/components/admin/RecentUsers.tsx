import Link from "next/link";
import { FiArrowRight, FiShield } from "react-icons/fi";
import type { DashboardData } from "@/app/admin/dashboard";

type Props = { users: DashboardData["recentUsers"] };

export default function RecentUsers({ users }: Props) {
  return (
    <section className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="card-title">新しいユーザー</h2>
        <Link href="/admin/user-management" className="btn btn-ghost btn-sm">
          すべて見る
          <FiArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      {users.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-400">
          ユーザーがまだいません。
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {users.map((u) => (
            <li key={u.id} className="flex items-center gap-3 px-5 py-3.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">
                  {u.name ?? u.email ?? "メールアドレス未設定"}
                </p>
                {u.name && (
                  <p className="truncate text-xs text-slate-500">{u.email}</p>
                )}
              </div>
              {u.isAdmin && (
                <span className="badge bg-indigo-50 text-indigo-600 dark:text-indigo-400">
                  <FiShield className="h-3 w-3" />
                  管理者
                </span>
              )}
              <span className="shrink-0 text-xs tabular-nums text-slate-500">
                {u.createdDate.toLocaleDateString("ja-JP", {
                  timeZone: "Asia/Tokyo",
                })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
