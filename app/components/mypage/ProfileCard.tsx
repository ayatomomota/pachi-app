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
    <section className="card relative overflow-hidden p-3 sm:p-6">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-linear-to-br from-indigo-200/50 to-violet-200/50 blur-2xl" />
      <div className="relative flex items-center gap-3 sm:gap-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-lg font-bold text-white shadow-lg shadow-indigo-500/30 sm:h-16 sm:w-16 sm:rounded-2xl sm:text-2xl">
          {initialOf(name, email)}
        </span>
        <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1.5">
          <PlayerNameEditor name={name} />
          <p className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
            <FiMail className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate">{email}</span>
          </p>
          {createdDate && (
            <p className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
              <FiCalendar className="h-4 w-4 shrink-0 text-slate-400" />
              {createdDate.toLocaleDateString("ja-JP")} に登録
            </p>
          )}
        </div>
        {days !== null && (
          <div className="shrink-0 rounded-xl bg-indigo-50 px-2.5 py-1.5 text-center ring-1 ring-indigo-100 sm:px-4 sm:py-3">
            <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">利用日数</p>
            <p className="text-lg font-bold tabular-nums text-slate-900 sm:text-2xl">
              {days.toLocaleString()}
              <span className="ml-0.5 text-sm font-medium text-slate-500">日</span>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
