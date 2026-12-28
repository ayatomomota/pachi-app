"use client";
import Dialog from "./Dialog";

type Props = {
  title: string;
  text: string;
  submitLabel: string;
  isDanger?: boolean;
  isBusy: boolean;
  onSubmit: () => void;
  onClose: () => void;
};

export default function ConfirmDialog({
  title,
  text,
  submitLabel,
  isDanger = false,
  isBusy,
  onSubmit,
  onClose,
}: Props) {
  return (
    <Dialog title={title} isBusy={isBusy} onClose={onClose}>
      <p className="wrap-anywhere text-sm text-slate-700">{text}</p>
      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          className="btn btn-ghost"
          disabled={isBusy}
          onClick={onClose}
        >
          キャンセル
        </button>
        <button
          type="button"
          className={`btn ${isDanger ? "btn-danger" : "btn-primary"}`}
          disabled={isBusy}
          onClick={onSubmit}
        >
          {isBusy ? "処理中..." : submitLabel}
        </button>
      </div>
    </Dialog>
  );
}
