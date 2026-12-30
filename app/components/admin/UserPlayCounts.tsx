import type { DashboardData } from "@/app/admin/dashboard";

type Users = DashboardData["userPlays"];

// 最初から表示する人数（残りは「ほか○人を表示」で開く）
const SHOWN = 10;

const UserList = ({ users, max }: { users: Users; max: number }) => (
  <ul className="space-y-4">
    {users.map((u) => (
      <li key={u.id}>
        <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
          <span className="min-w-0 truncate font-medium text-slate-900">
            {u.name ?? u.email ?? "メールアドレス未設定"}
          </span>
          <span className="shrink-0 tabular-nums text-slate-500">
            {u.recentCount > 0 && (
              <span className="mr-2 text-xs">
                直近7日 +{u.recentCount.toLocaleString()}
              </span>
            )}{" "}
            {u.playCount.toLocaleString()} 件
          </span>
        </div>
        <div className="h-2 rounded-r bg-slate-100" aria-hidden>
          <div
            className="h-full rounded-r bg-indigo-500"
            style={{ width: `${(u.playCount / max) * 100}%` }}
          />
        </div>
      </li>
    ))}
  </ul>
);

export default function UserPlayCounts({ users }: { users: Users }) {
  const max = Math.max(...users.map((u) => u.playCount), 1);
  const rest = users.slice(SHOWN);

  return (
    <section className="card card-pad">
      <h2 className="card-title">ユーザー別の遊技数</h2>
      <p className="mb-5 mt-0.5 text-xs text-slate-500">
        全期間の件数・多い順（1台分の記録で1件）
      </p>
      <UserList users={users.slice(0, SHOWN)} max={max} />
      {rest.length > 0 && (
        <details className="mt-4">
          <summary className="cursor-pointer py-2 text-xs font-medium text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400">
            ほか{rest.length.toLocaleString()}人を表示
          </summary>
          <div className="mt-3">
            <UserList users={rest} max={max} />
          </div>
        </details>
      )}
    </section>
  );
}
