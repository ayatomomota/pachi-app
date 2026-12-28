"use client";
import { useEffect, useRef, useState } from "react";
import { FiAlertCircle } from "react-icons/fi";
import { STORE_NAME_MAX } from "@/lib/store";
import { Store } from "@/types";
import RateField from "./RateField";
import { saveStore } from "./saveStore";

type Props = {
  store: Store;
  onSaved: (store: Store) => void;
  onClose: () => void;
};

// 店舗の編集ダイアログ（開いている間だけマウントする）
export default function StoreDialog({ store, onSaved, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(store.name);
  const [rate, setRate] = useState(store.exchangeRate?.toString() ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);
    const result = await saveStore({
      id: store.id,
      name,
      exchangeRate: rate,
    });
    setIsSaving(false);
    if (result.error !== undefined) return setError(result.error);
    onSaved(result.store);
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="store-dialog-title"
      onCancel={(e) => {
        // Esc キー。保存中は閉じない
        e.preventDefault();
        if (!isSaving) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-surface p-6 text-left text-slate-900 shadow-xl ring-1 ring-slate-900/5 backdrop:bg-black/50 dark:ring-white/10"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <h2 id="store-dialog-title" className="card-title">
          店舗を編集
        </h2>
        <div>
          <label htmlFor="edit-store-name" className="label">
            店舗名
          </label>
          <input
            id="edit-store-name"
            type="text"
            autoComplete="off"
            maxLength={STORE_NAME_MAX}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
          />
        </div>
        <RateField id="edit-store-rate" value={rate} onChange={setRate} />
        {error && (
          <p role="alert" className="alert-error">
            <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="btn btn-ghost"
          >
            キャンセル
          </button>
          <button type="submit" disabled={isSaving} className="btn btn-primary">
            {isSaving ? "保存中..." : "保存"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
