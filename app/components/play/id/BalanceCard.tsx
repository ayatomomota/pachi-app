"use client";
import { useId } from "react";
import { FiAlertCircle, FiCheck } from "react-icons/fi";
import { useBalance } from "@/app/hooks/useBalance";
import { balanceOf, formatSigned, isPending } from "@/lib/balance";
import { Play } from "@/types";

type Props = {
  play: Play;
};

const FIELDS = [
  { key: "investment", label: "投資", placeholder: "例：10,000" },
  { key: "payout", label: "回収", placeholder: "例：15,000" },
] as const;

// 投資と回収を入力し、収支を表示する（入力内容は自動で保存する）
export default function BalanceCard({ play }: Props) {
  const id = useId();
  const { texts, errors, money, status, change, blur, retry } = useBalance(
    play.id,
    play
  );
  const balance = balanceOf(money);

  return (
    <section className="card p-5" aria-labelledby={`${id}-title`}>
      <div className="mb-4 flex min-h-8 items-center justify-between gap-3">
        <h2 id={`${id}-title`} className="card-title">
          収支
        </h2>
        <p className="text-right" aria-live="polite">
          {balance !== null ? (
            <span
              className={`text-2xl font-bold tabular-nums ${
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

      <div className="grid grid-cols-2 gap-4">
        {FIELDS.map(({ key, label, placeholder }) => (
          <div key={key}>
            <label htmlFor={`${id}-${key}`} className="label">
              {label}（円）
            </label>
            <input
              id={`${id}-${key}`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              enterKeyHint="done"
              value={texts[key]}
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
              className="input text-right tabular-nums"
            />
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

      <div className="mt-3 flex min-h-5 items-center justify-between gap-3 text-xs text-slate-500">
        <p>
          {balance === null &&
            "両方を入力すると収支が確定します。回収がないときは0を入力してください。"}
        </p>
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
          <span className="flex-1">収支を保存できませんでした。</span>
          <button
            type="button"
            className="btn btn-danger btn-sm shrink-0"
            onClick={() => void retry()}
          >
            再試行
          </button>
        </div>
      )}
    </section>
  );
}
