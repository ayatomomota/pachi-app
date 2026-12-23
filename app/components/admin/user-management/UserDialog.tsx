"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { FiAlertCircle } from "react-icons/fi";
import { deleteUser, updateUserName } from "@/app/admin/user-management/userActions";
import { PLAYER_NAME_MAX, parsePlayerName } from "@/lib/playerName";

type Props = {
  mode: "edit" | "delete";
  user: { id: string; name: string | null; email: string | null; playCount: number };
  onClose: () => void;
};

// ユーザーの編集・削除ダイアログ（開いている間だけマウントする）
export default function UserDialog({ mode, user, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(user.name ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const isDelete = mode === "delete";

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const invalid = isDelete ? undefined : parsePlayerName(name).error;
    if (invalid) {
      setError(invalid);
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        const result = isDelete
          ? await deleteUser(user.id)
          : await updateUserName(user.id, name);
        if (result.error) setError(result.error);
        else onClose();
      } catch {
        setError("処理に失敗しました。時間をおいて再度お試しください。");
      }
    });
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="user-dialog-title"
      onCancel={(e) => {
        // Esc キー。処理中は閉じない
        e.preventDefault();
        if (!isPending) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-surface p-6 text-left text-slate-900 shadow-xl ring-1 ring-slate-900/5 backdrop:bg-black/50 dark:ring-white/10"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <h2 id="user-dialog-title" className="card-title">
            {isDelete ? "ユーザーを削除しますか？" : "ユーザーを編集"}
          </h2>
          <p className="mt-1 break-all text-sm text-slate-500">
            {user.name && `${user.name} ・ `}
            {user.email ?? user.id}
          </p>
        </div>

        {isDelete ? (
          <p className="text-sm text-slate-700">
            ログイン情報と遊戯記録（
            <strong>{user.playCount.toLocaleString()} 件</strong>
            ）がすべて削除されます。この操作は元に戻せません。
          </p>
        ) : (
          <div>
            <label htmlFor="edit-user-name" className="label">
              プレイヤー名（{PLAYER_NAME_MAX}文字以内）
            </label>
            <input
              id="edit-user-name"
              type="text"
              autoComplete="off"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input"
              placeholder="空欄で未設定に戻します"
            />
          </div>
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
            disabled={isPending}
            className="btn btn-ghost"
          >
            キャンセル
          </button>
          <button
            type="submit"
            disabled={isPending}
            className={`btn ${isDelete ? "btn-danger" : "btn-primary"}`}
          >
            {isDelete
              ? isPending ? "削除中..." : "削除する"
              : isPending ? "保存中..." : "保存"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
