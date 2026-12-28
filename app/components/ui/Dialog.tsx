"use client";
import { useEffect, useId, useRef } from "react";

type Props = {
  title: string;
  isBusy: boolean; // 処理中は閉じない
  onClose: () => void;
  children: React.ReactNode;
};

// ダイアログの枠（開いている間だけマウントする）
export default function Dialog({ title, isBusy, onClose, children }: Props) {
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        // Esc キー
        e.preventDefault();
        if (!isBusy) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-surface p-5 text-left text-slate-900 shadow-xl ring-1 ring-slate-900/5 backdrop:bg-black/50 sm:p-6 dark:ring-white/10"
    >
      <h2 id={id} className="card-title mb-3">
        {title}
      </h2>
      {children}
    </dialog>
  );
}
