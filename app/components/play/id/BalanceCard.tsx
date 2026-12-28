"use client";
import { useEffect, useId, useState } from "react";
import { FiAlertCircle, FiCheck, FiEdit3, FiPlus } from "react-icons/fi";
import type { BalanceState } from "@/app/hooks/useBalance";
import type { PlayNoriuchiState } from "@/app/hooks/usePlayNoriuchi";
import {
  balanceOf,
  formatSigned,
  isPending,
  YEN_PER_RECORD,
} from "@/lib/balance";
import { BALLS_PER_RECORD } from "@/lib/savedBalls";
import { Store } from "@/types";
import BalanceInput from "./BalanceInput";
import NoriuchiSwitch from "./NoriuchiSwitch";
import SavedBallsFields from "./SavedBallsFields";

type Props = {
  balance: BalanceState;
  counts: { cash: number; balls: number; saved: number }; // 「追加」した件数（大当たり後の再開は含めない）
  store: Store | null; // 選択中の店舗
  remaining: number; // その店舗の貯玉の残高（この記録の分を含む）
  noriuchi: PlayNoriuchiState;
};

const FIELDS = [
  { field: "investment", label: "投資", placeholder: "例：10,000" },
  { field: "payout", label: "回収", placeholder: "例：15,000" },
] as const;

// 投資と回収を入力し、収支を表示する（入力内容は自動で保存する）
export default function BalanceCard({
  balance: state,
  counts,
  store,
  remaining,
  noriuchi,
}: Props) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const { money, cash, savedUsed, savedAdded, status, fill, retry } = state;
  const balance = balanceOf(money);
  const { isLocked, reload } = noriuchi;

  // 記録から計算した投資額と、使った貯玉。すでに同じなら案内しない
  const recorded = counts.cash * YEN_PER_RECORD;
  const usedBalls = counts.saved * BALLS_PER_RECORD;
  const fillsCash =
    counts.cash + counts.balls + counts.saved > 0 && cash !== recorded;
  const fillsSaved = !!store && usedBalls > 0 && savedUsed !== usedBalls;
  const canFill = !isLocked && (fillsCash || fillsSaved);
  const fillText = [
    fillsCash && `投資に${recorded.toLocaleString("ja-JP")}円`,
    fillsSaved && `貯玉に${usedBalls.toLocaleString("ja-JP")}玉`,
  ]
    .filter(Boolean)
    .join("、");
  const fillCount =
    (fillsCash ? counts.cash : 0) + (fillsSaved ? counts.saved : 0);

  // 貯玉を使わない人の画面を広く保つため、関係があるときだけ開いておく
  const showsSaved =
    isOpen || !!savedUsed || !!savedAdded || counts.saved > 0 || remaining !== 0;

  // 入力している間に、ほかの参加者が精算したのかもしれない
  useEffect(() => {
    if (status === "failed") void reload();
  }, [status, reload]);

  return (
    <section className="card card-pad" aria-labelledby={`${id}-title`}>
      <div className="mb-1.5 flex min-h-7 sm:mb-4 sm:min-h-8 items-center justify-between gap-3">
        <h2 id={`${id}-title`} className="card-title">
          収支
        </h2>
        <p className="text-right" aria-live="polite">
          {balance !== null ? (
            <span
              className={`text-xl font-bold sm:text-2xl tabular-nums ${
                balance < 0 ? "text-rose-600" : "text-slate-900"
              }`}
            >
              {formatSigned(balance)}
              <span className="ml-1 text-sm font-medium text-slate-500">円</span>
            </span>
          ) : (
            <span className="text-sm text-slate-500">
              {isPending(money) ? "未確定" : "未入力"}
            </span>
          )}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {FIELDS.map((field) => (
          <BalanceInput
            key={field.field}
            {...field}
            balance={state}
            disabled={isLocked}
          />
        ))}
      </div>

      <div className="mt-1.5 flex min-h-4 sm:mt-3 items-center justify-between gap-3 text-xs text-slate-500">
        {canFill ? (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              fill({
                ...(fillsCash && { investment: recorded }),
                ...(fillsSaved && { savedUsed: usedBalls }),
              })
            }
          >
            <FiEdit3 className="h-3.5 w-3.5" aria-hidden />
            <span className="tabular-nums">
              {fillText}を入力{fillCount > 0 && `（${fillCount}件分）`}
            </span>
          </button>
        ) : (
          <p>{balance === null && "両方の入力で確定します（回収なしは0）"}</p>
        )}
        <p role="status" className="flex shrink-0 items-center gap-1">
          {status === "saving" && "保存中..."}
          {status === "saved" && (
            <>
              <FiCheck className="h-3.5 w-3.5" aria-hidden />
              保存しました
            </>
          )}
        </p>
      </div>

      {showsSaved ? (
        <SavedBallsFields
          balance={state}
          store={store}
          remaining={remaining}
          isLocked={isLocked}
        />
      ) : (
        !isLocked && (
          <button
            type="button"
            className="mt-1 inline-flex items-center gap-1 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400"
            onClick={() => setIsOpen(true)}
          >
            <FiPlus className="h-3.5 w-3.5" aria-hidden />
            貯玉を使った・預けた
          </button>
        )
      )}

      {status === "failed" && (
        <div role="alert" className="alert-error mt-3 items-center">
          <FiAlertCircle className="h-4 w-4 shrink-0" />
          <span className="flex-1">
            {isLocked
              ? "ノリ打ちが精算済みになったため、いまの入力は保存されていません。"
              : "収支を保存できませんでした。"}
          </span>
          {!isLocked && (
            <button
              type="button"
              className="btn btn-danger btn-sm shrink-0"
              onClick={() => void retry()}
            >
              再試行
            </button>
          )}
        </div>
      )}
      <NoriuchiSwitch state={noriuchi} />
    </section>
  );
}
