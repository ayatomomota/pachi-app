"use client";
import { startTransition, useId, useState } from "react";
import { FiZap } from "react-icons/fi";
import SubmitButton from "../../ui/SubmitButton";

type Props = {
  handleRestart: (total: number | "") => Promise<boolean>;
  isSaving: boolean;
};

// 大当たり後に台の回転数が変わったとき、その回転数から記録を続ける
export default function RestartForm({ handleRestart, isSaving }: Props) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [total, setTotal] = useState<number | "">("");

  const close = () => {
    setIsOpen(false);
    setTotal("");
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        className="btn btn-secondary w-full py-2 gap-1 whitespace-normal px-1 text-xs sm:gap-2 sm:text-sm"
        disabled={isSaving}
        onClick={() => setIsOpen(true)}
      >
        <FiZap className="h-4 w-4 shrink-0 text-amber-500" aria-hidden />
        大当たり後から再開
      </button>
    );
  }

  return (
    <form
      className="space-y-2 rounded-xl bg-amber-500/10 p-2.5 ring-1 sm:p-4 ring-amber-500/30"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          if (await handleRestart(total)) startTransition(close);
        });
      }}
    >
      <label htmlFor={`${id}-total`} className="label">
        大当たり後の回転数
      </label>
      <input
        id={`${id}-total`}
        type="number"
        inputMode="numeric"
        autoFocus
        value={total}
        onChange={(e) =>
          setTotal(e.target.value === "" ? "" : Number(e.target.value))
        }
        aria-describedby={`${id}-help`}
        className="input tabular-nums"
        placeholder="例：0"
      />
      <p id={`${id}-help`} className="text-xs text-slate-500">
        通常の遊技に戻ったときに、台に表示されている回転数を入力してください。
      </p>
      <SubmitButton
        text="再開"
        loadingText="保存中..."
        className="btn-primary w-full"
        loading={isSaving}
      />
      <button
        type="button"
        className="btn btn-ghost btn-sm w-full"
        disabled={isSaving}
        onClick={close}
      >
        やめる
      </button>
    </form>
  );
}
