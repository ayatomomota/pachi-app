"use client";

import { useEffect, useRef, useState } from "react";
import { FiAlertCircle } from "react-icons/fi";
import { NO_PERMISSION_MESSAGE } from "@/lib/permissions";

type Item = { id: string; name: string };

type Props = {
  label: "遊技台" | "店舗";
  endpoint: "/api/machines" | "/api/stores";
  item: Item;
  items: Item[]; // まとめる先の候補（自分自身を含んでよい）
  usage: number; // 使われている記録の件数
  canMerge: boolean;
  onRemoved: (id: string, mergeInto: string | null) => void;
  onClose: () => void;
};

// 遊技台・店舗の削除ダイアログ（開いている間だけマウントする）
// 記録で使われているものは削除できない。管理者は、ほかの台・店舗にまとめられる
export default function RemoveDialog({
  label,
  endpoint,
  item,
  items,
  usage,
  canMerge,
  onRemoved,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mergeInto, setMergeInto] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isUsed = usage > 0;
  const canSubmit = !isUsed || canMerge;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUsed && !mergeInto) {
      setError(`まとめる先の${label}を選んでください。`);
      return;
    }
    const target = isUsed ? mergeInto : null;
    setError(null);
    setIsSaving(true);
    const res = await fetch(endpoint, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, mergeInto: target }),
    }).catch(() => null);
    // 未ログインだとログイン画面へ転送されるため、転送された応答は成功とみなさない
    if (res?.ok && !res.redirected) {
      onRemoved(item.id, target);
      onClose();
      return;
    }
    setError(
      res?.status === 403
        ? NO_PERMISSION_MESSAGE
        : res && [404, 409].includes(res.status)
          ? await res.text()
          : "削除に失敗しました。もう一度お試しください。"
    );
    setIsSaving(false);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="remove-dialog-title"
      onCancel={(e) => {
        // Esc キー。処理中は閉じない
        e.preventDefault();
        if (!isSaving) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-surface p-6 text-left text-slate-900 shadow-xl ring-1 ring-slate-900/5 backdrop:bg-black/50 dark:ring-white/10"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <h2 id="remove-dialog-title" className="card-title">
            {isUsed ? `使われている${label}です` : `${label}を削除しますか？`}
          </h2>
          <p className="mt-1 wrap-anywhere text-sm text-slate-500">{item.name}</p>
        </div>

        {!isUsed ? (
          <p className="text-sm text-slate-700">
            どの記録でも使われていません。削除すると元に戻せません。
          </p>
        ) : canMerge ? (
          <>
            <p className="text-sm text-slate-700">
              <strong>{usage.toLocaleString()} 件</strong>
              の記録で使われています。ほかの{label}
              にまとめると、記録を引き継いでから削除します。全ユーザーの記録が変わり、元に戻せません。
            </p>
            <div>
              <label htmlFor="merge-into" className="label">
                まとめる先
              </label>
              <select
                id="merge-into"
                value={mergeInto}
                onChange={(e) => {
                  setMergeInto(e.target.value);
                  setError(null);
                }}
                className="input"
              >
                <option value="">選んでください</option>
                {items
                  .filter(({ id }) => id !== item.id)
                  .map(({ id, name }) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
              </select>
            </div>
          </>
        ) : (
          <p className="text-sm text-slate-700">
            <strong>{usage.toLocaleString()} 件</strong>
            の記録で使われているため、削除できません。ほかの{label}
            にまとめたいときは、管理者に依頼してください。
          </p>
        )}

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
            {canSubmit ? "キャンセル" : "閉じる"}
          </button>
          {canSubmit && (
            <button type="submit" disabled={isSaving} className="btn btn-danger">
              {isSaving ? "処理中..." : isUsed ? "まとめて削除" : "削除する"}
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}
