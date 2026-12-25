"use client";
import Link from "next/link";
import { FiTrash2 } from "react-icons/fi";
import { PlaySummary } from "@/types";
import LinkPendingIcon from "./LinkPendingIcon";
import PlaySubmitButton from "./PlaySubmitButton";
import BalanceBadge from "./BalanceBadge";
import { compareWithBorder } from "@/lib/machine";
import { BORDER_LEVELS } from "./borderLevels";

type Props = {
  play: PlaySummary;
  handleDelete: (playId: string) => void;
};

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

export default function PlayListItem({ play, handleDelete }: Props) {
  const result = compareWithBorder(play.average, play.machine?.border);
  const date = play.playDate ? new Date(play.playDate) : null;

  return (
    <li className="card group flex items-center gap-2 p-2 pr-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-indigo-200">
      <Link
        href={`/play/${play.id}`}
        className="flex min-w-0 flex-1 items-center gap-4 rounded-xl p-2"
      >
        {/* 日付ブロック */}
        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-linear-to-br from-indigo-50 to-violet-50 ring-1 ring-indigo-100">
          {date ? (
            <>
              <span className="text-[10px] font-semibold text-indigo-500 dark:text-indigo-400">
                {date.getMonth() + 1}月
              </span>
              <span className="text-xl font-bold leading-none text-slate-900 tabular-nums">
                {date.getDate()}
              </span>
              <span className="text-[10px] text-slate-400">
                {WEEKDAYS[date.getDay()]}
              </span>
            </>
          ) : (
            <span className="text-xs text-slate-400">未設定</span>
          )}
        </div>

        {/* 情報 */}
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-slate-900">
            {play.machine?.name ?? (
              <span className="text-slate-400">遊戯台 未設定</span>
            )}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="badge bg-indigo-50 text-indigo-700">
              平均 {play.average ?? "—"} 回
            </span>
            {result && (
              <span
                className={`badge tabular-nums ${BORDER_LEVELS[result.level].badge}`}
                title={`ボーダー ${play.machine?.border} 回との差`}
              >
                <span className="sr-only">ボーダーとの差</span>
                {result.diff}
              </span>
            )}
            <BalanceBadge money={play} />
            {date && (
              <span className="text-xs text-slate-400">
                {date.getFullYear()}
              </span>
            )}
          </div>
        </div>

        <LinkPendingIcon />
      </Link>

      <form>
        <PlaySubmitButton
          text=""
          loadingText=""
          ariaLabel="この記録を削除"
          icon={<FiTrash2 className="h-4 w-4" />}
          className="btn-ghost btn-icon text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          formAction={() => handleDelete(play.id)}
        />
      </form>
    </li>
  );
}
