import { useId } from "react";
import type { BalanceField, BalanceState } from "@/app/hooks/useBalance";

type Props = {
  field: BalanceField;
  label: string;
  placeholder: string;
  balance: BalanceState;
  disabled: boolean;
};

// 収支の入力欄（投資、回収、貯玉で共通）
export default function BalanceInput({
  field,
  label,
  placeholder,
  balance,
  disabled,
}: Props) {
  const id = useId();
  const { texts, errors, change, blur } = balance;
  const error = errors[field];

  return (
    <div>
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="label mb-0 shrink-0 tracking-normal">
          {label}
        </label>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="done"
          value={texts[field]}
          disabled={disabled}
          placeholder={placeholder}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => change(field, e.target.value)}
          onBlur={() => blur(field)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.currentTarget.blur();
            }
          }}
          className="input min-w-0 text-right tabular-nums"
        />
      </div>
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}
