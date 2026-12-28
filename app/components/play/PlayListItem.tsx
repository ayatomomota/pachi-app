"use client";
import { useState } from "react";
import Link from "next/link";
import { FiFileText, FiMapPin, FiTrash2, FiUsers } from "react-icons/fi";
import { PlaySummary } from "@/types";
import LinkPendingIcon from "./LinkPendingIcon";
import ConfirmDialog from "../ui/ConfirmDialog";
import BalanceBadge from "./BalanceBadge";
import { compareWithBorder } from "@/lib/machine";
import { BORDER_LEVELS } from "./borderLevels";

type Props = {
  play: PlaySummary;
  handleDelete: (playId: string) => Promise<void>;
};

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

export default function PlayListItem({ play, handleDelete }: Props) {
  const result = compareWithBorder(play.average, play.machine?.border);
  const date = play.playDate ? new Date(play.playDate) : null;
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // 作成中の記録は完了を待つため時間がかかる。待つ間も操作できるよう、先に閉じる。
  // 成功すると一覧から消え、失敗した理由は一覧の上に表示する
  const handleConfirm = async () => {
    setIsConfirming(false);
    setIsDeleting(true);
    await handleDelete(play.id);
    setIsDeleting(false);
  };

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
          {play.memo && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
              <FiFileText className="h-3 w-3 shrink-0" role="img" aria-label="メモ" />
              <span className="truncate">{play.memo}</span>
            </p>
          )}
        </div>

        <LinkPendingIcon />
      </Link>

      <button
        type="button"
        aria-label="この記録を削除"
        className="btn btn-ghost btn-icon text-slate-400 hover:bg-rose-50 hover:text-rose-600"
        disabled={isDeleting}
        onClick={() => setIsConfirming(true)}
      >
        {isDeleting ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          <FiTrash2 className="h-4 w-4" />
        )}
      </button>
      {isConfirming && (
        <ConfirmDialog
          title="この記録を削除しますか？"
          text={`${date ? `${date.getMonth() + 1}/${date.getDate()}の` : ""}「${
            play.machine?.name ?? "遊技台 未設定"
          }」の記録を、回転数や収支も含めて削除します。元に戻せません。`}
          submitLabel="削除する"
          isDanger
          isBusy={false}
          onSubmit={() => void handleConfirm()}
          onClose={() => setIsConfirming(false)}
        />
      )}
    </li>
  );
}
