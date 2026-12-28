"use client";
import Link from "next/link";
import { FiMapPin, FiTrash2, FiUsers } from "react-icons/fi";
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
    <li className="card group flex items-center gap-1 p-1 pr-1.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-indigo-200 sm:gap-2 sm:p-2 sm:pr-3">
      <Link
        href={`/play/${play.id}`}
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl p-1 sm:gap-4 sm:p-2"
      >
        {/* 日付ブロック */}
        <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-linear-to-br from-indigo-50 to-violet-50 leading-tight ring-1 ring-indigo-100 sm:h-14 sm:w-14 sm:rounded-xl">
          {date ? (
            <>
              <span className="text-[10px] text-slate-500 tabular-nums">
                {date.getFullYear()}
              </span>
              <span className="text-sm font-bold text-slate-900 tabular-nums sm:text-base">
                {date.getMonth() + 1}/{date.getDate()}
              </span>
              <span className="text-[10px] font-semibold text-indigo-500 dark:text-indigo-400">
                {WEEKDAYS[date.getDay()]}
              </span>
            </>
          ) : (
            <span className="text-xs text-slate-400">未設定</span>
          )}
        </div>

        {/* 情報 */}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900 sm:text-base">
            {play.machine?.name ?? (
              <span className="text-slate-400">遊技台 未設定</span>
            )}
          </p>
          {(play.store || play.seatNumber !== null) && (
            <p className="flex items-center gap-1 text-xs sm:mt-0.5 text-slate-500">
              <FiMapPin className="h-3 w-3 shrink-0" aria-hidden />
              {play.store && <span className="truncate">{play.store.name}</span>}
              {play.seatNumber !== null && (
                <span className="shrink-0 tabular-nums">
                  {play.seatNumber}番台
                </span>
              )}
            </p>
          )}
          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 sm:mt-1 sm:gap-x-2">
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
            {play.noriuchiId && (
              <FiUsers
                className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400"
                role="img"
                aria-label="ノリ打ち"
              />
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
