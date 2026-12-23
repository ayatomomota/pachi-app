import { FiCalendar, FiMail } from "react-icons/fi";
import { initialOf } from "@/lib/playerName";
import PlayerNameEditor from "./PlayerNameEditor";

type Props = {
  name: string | null;
  email: string;
  createdDate: Date | null;
  days: number | null;
};

export default function ProfileCard({ name, email, createdDate, days }: Props) {
  return (
    <section className="card relative overflow-hidden p-6">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-linear-to-br from-indigo-200/50 to-violet-200/50 blur-2xl" />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500 to-violet-600 text-2xl font-bold text-white shadow-lg shadow-indigo-500/30">
          {initialOf(name, email)}
        </span>
        <div className="min-w-0 flex-1 space-y-1.5">
          <PlayerNameEditor name={name} />
          <p className="flex items-center gap-2 text-sm text-slate-500">
            <FiMail className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate">{email}</span>
          </p>
          {createdDate && (
            <p className="flex items-center gap-2 text-sm text-slate-500">
              <FiCalendar className="h-4 w-4 shrink-0 text-slate-400" />
              {createdDate.toLocaleDateString("ja-JP")} に登録
            </p>
          )}
        </div>
        {days !== null && (
          <div className="rounded-xl bg-indigo-50 px-4 py-3 text-center ring-1 ring-indigo-100">
            <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">利用日数</p>
            <p className="text-2xl font-bold tabular-nums text-slate-900">
              {days.toLocaleString()}
              <span className="ml-0.5 text-sm font-medium text-slate-500">日</span>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
