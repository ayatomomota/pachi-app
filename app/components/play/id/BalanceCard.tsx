"use client";
import { useEffect, useId } from "react";
import { FiAlertCircle, FiCheck, FiEdit3 } from "react-icons/fi";
import { useBalance } from "@/app/hooks/useBalance";
import type { PlayNoriuchiState } from "@/app/hooks/usePlayNoriuchi";
import {
  balanceOf,
  formatSigned,
  isPending,
  YEN_PER_RECORD,
} from "@/lib/balance";
import { Play } from "@/types";
import NoriuchiSwitch from "./NoriuchiSwitch";

type Props = {
  play: Play;
  addedCount: number; // 「追加」した件数（大当たり後の再開は含めない）
  noriuchi: PlayNoriuchiState;
};

const FIELDS = [
  { key: "investment", label: "投資", placeholder: "例：10,000" },
  { key: "payout", label: "回収", placeholder: "例：15,000" },
] as const;

// 投資と回収を入力し、収支を表示する（入力内容は自動で保存する）
export default function BalanceCard({ play, addedCount, noriuchi }: Props) {
  const id = useId();
  const { texts, errors, money, status, change, fill, blur, retry } = useBalance(
    play.id,
    play
  );
  const balance = balanceOf(money);
  const { isLocked, reload } = noriuchi;
  // 記録から計算した投資額。すでに同じ金額なら案内しない
  const recorded = addedCount * YEN_PER_RECORD;
  const canFill = !isLocked && recorded > 0 && money.investment !== recorded;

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
        {FIELDS.map(({ key, label, placeholder }) => (
          <div key={key}>
            <div className="flex items-center gap-2">
            <label htmlFor={`${id}-${key}`} className="label mb-0 shrink-0 tracking-normal">
                {label}
            </label>
            <input
              id={`${id}-${key}`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              enterKeyHint="done"
              value={texts[key]}
              disabled={isLocked}
              placeholder={placeholder}
              aria-invalid={!!errors[key]}
              aria-describedby={errors[key] ? `${id}-${key}-error` : undefined}
              onChange={(e) => change(key, e.target.value)}
              onBlur={() => blur(key)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.currentTarget.blur();
                }
              }}
              className="input min-w-0 text-right tabular-nums"
            />
            </div>
            {errors[key] && (
              <p
                id={`${id}-${key}-error`}
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {errors[key]}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-1.5 flex min-h-4 sm:mt-3 items-center justify-between gap-3 text-xs text-slate-500">
        {canFill ? (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => fill("investment", recorded)}
          >
            <FiEdit3 className="h-3.5 w-3.5" aria-hidden />
            <span className="tabular-nums">
              投資に{recorded.toLocaleString("ja-JP")}円を入力（{addedCount}件分）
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
