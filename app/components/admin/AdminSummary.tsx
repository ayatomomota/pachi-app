type statType = {
  label: string;
  value: string;
  note?: string;
  icon?: React.ReactNode;
};

const AdminSummary = ({ stats }: { stats: statType[] }) => {
  return (
    <section className="mb-6 sm:mb-10">
      <dl className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card card-pad">
            <div className="flex items-center justify-between gap-2">
              <dt className="truncate text-xs font-medium text-slate-500">
                {stat.label}
              </dt>
              {stat.icon && (
                <span className="hidden h-8 w-8 shrink-0 sm:flex items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:text-indigo-400">
                  {stat.icon}
                </span>
              )}
            </div>
            <dd className="text-xl font-bold tabular-nums tracking-tight text-slate-900 sm:mt-3 sm:text-3xl">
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
