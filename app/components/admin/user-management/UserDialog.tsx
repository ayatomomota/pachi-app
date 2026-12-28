"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { FiAlertCircle } from "react-icons/fi";
import type { Permission } from "@prisma/client";
import { deleteUser, updateUser } from "@/app/admin/user-management/userActions";
import { DEFAULT_PERMISSIONS, PERMISSIONS } from "@/lib/permissions";
import { PLAYER_NAME_MAX, parsePlayerName } from "@/lib/playerName";

type Props = {
  mode: "edit" | "delete";
  user: {
    id: string;
    name: string | null;
    email: string | null;
    playCount: number;
    role: "USER" | "ADMIN";
    permissions: Permission[];
    isSelf: boolean;
  };
  onClose: () => void;
};

type PermissionCheckProps = {
  label: string;
  note?: string;
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
};

const PermissionCheck = ({
  label,
  note,
  checked,
  disabled,
  onChange,
}: PermissionCheckProps) => (
  <label
    className={`flex items-center gap-3 px-3 py-2.5 text-sm ${
      disabled ? "text-slate-500" : "cursor-pointer text-slate-900"
    }`}
  >
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
      className="h-5 w-5 shrink-0 accent-indigo-600"
    />
    <span>
      {label}
      {note && <span className="block text-xs text-slate-500">{note}</span>}
    </span>
  </label>
);

// ユーザーの編集・削除ダイアログ（開いている間だけマウントする）
export default function UserDialog({ mode, user, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(user.name ?? "");
  const [isAdmin, setIsAdmin] = useState(user.role === "ADMIN");
  // 管理者は個別の権限を持たないため、解除するときは初期値から選び始める
  const [permissions, setPermissions] = useState(
    user.role === "ADMIN" ? DEFAULT_PERMISSIONS : user.permissions
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const isDelete = mode === "delete";

  const isAccessChanged =
    isAdmin !== (user.role === "ADMIN") ||
    (!isAdmin &&
      PERMISSIONS.some(
        ({ key }) => permissions.includes(key) !== user.permissions.includes(key)
      ));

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
          : await updateUser(
              user.id,
              name,
              isAccessChanged
                ? { role: isAdmin ? "ADMIN" : "USER", permissions }
                : null
            );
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
            ログイン情報と遊技記録（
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
            <fieldset className="mt-4">
              <legend className="label">権限</legend>
              <div className="divide-y divide-slate-100 rounded-xl ring-1 ring-slate-200">
                <PermissionCheck
                  label="管理者"
                  note={
                    user.isSelf
                      ? "自分自身の管理者権限は外せません。"
                      : "ユーザー管理を含む、すべての操作ができます。"
                  }
                  checked={isAdmin}
                  disabled={user.isSelf}
                  onChange={setIsAdmin}
                />
                {PERMISSIONS.map(({ key, label }) => (
                  <PermissionCheck
                    key={key}
                    label={label}
                    checked={isAdmin || permissions.includes(key)}
                    disabled={isAdmin}
                    onChange={(checked) =>
                      setPermissions((prev) =>
                        checked ? [...prev, key] : prev.filter((p) => p !== key)
                      )
                    }
                  />
                ))}
              </div>
            </fieldset>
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
