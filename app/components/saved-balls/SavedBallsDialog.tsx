"use client";
import { useId, useState } from "react";
import ErrorAlert from "@/app/components/noriuchi/ErrorAlert";
import { send } from "@/app/components/noriuchi/send";
import Dialog from "@/app/components/ui/Dialog";
import { parseBalls } from "@/lib/savedBalls";
import type { Store } from "@/types";

type Props = {
  store: Store;
  balls: number; // いまの残高
  onSaved: (balls: number) => void;
  onClose: () => void;
};

// 貯玉の残高を、実際の玉数に直すダイアログ（開いている間だけマウントする）
export default function SavedBallsDialog({ store, balls, onSaved, onClose }: Props) {
  const id = useId();
  const [text, setText] = useState(balls ? balls.toLocaleString("ja-JP") : "");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    const parsed = parseBalls(text);
    if (parsed.error !== undefined) return setError(`玉数は${parsed.error}`);
    if (parsed.value === null) return setError("玉数を入力してください。");
    setError(null);
    setIsSaving(true);
    const result = await send("/api/saved-balls", "PUT", {
      storeId: store.id,
      balls: parsed.value,
    });
    setIsSaving(false);
    if (result.error !== undefined) return setError(result.error);
    onSaved(parsed.value);
  };

  return (
    <Dialog title="貯玉の残高" isBusy={isSaving} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <p className="wrap-anywhere text-sm text-slate-700">{store.name}</p>
        <div>
          <label htmlFor={id} className="label">
            いまの残高（玉）
          </label>
          <input
            id={id}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            className="input text-right tabular-nums"
            placeholder="例：2,500"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        <ErrorAlert message={error} />
        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={isSaving}
            onClick={onClose}
          >
            キャンセル
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSaving}>
            {isSaving ? "保存中..." : "保存"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
