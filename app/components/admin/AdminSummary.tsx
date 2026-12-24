type statType = {
  label: string;
  value: string;
  note?: string;
  icon?: React.ReactNode;
};

const AdminSummary = ({ stats }: { stats: statType[] }) => {
  return (
    <section className="mb-10">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-5">
            <div className="flex items-center justify-between gap-2">
              <dt className="truncate text-xs font-medium text-slate-500">
                {stat.label}
              </dt>
              {stat.icon && (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:text-indigo-400">
                  {stat.icon}
                </span>
              )}
            </div>
            <dd className="mt-3 text-3xl font-bold tabular-nums tracking-tight text-slate-900">
              {stat.value}
            </dd>
            {stat.note && (
              <dd className="mt-1 text-xs tabular-nums text-slate-500">
                {stat.note}
              </dd>
            )}
          </div>
        ))}
      </dl>
    </section>
  );
};

export default AdminSummary;
