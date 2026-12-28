"use client";

import { useState } from "react";
import { FiAlertCircle, FiCheckCircle } from "react-icons/fi";

// パスワードを変更する。email は、端末のパスワード管理に保存先のアカウントを伝えるために使う
export default function PasswordForm({ email }: { email: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (password.length < 6) {
      setError("パスワードは6文字以上で入力してください。");
      return;
    }
    if (password !== confirm) {
      setError("確認用のパスワードが一致しません。");
      return;
    }

    setIsSaving(true);
    // 認証用のライブラリは大きいので、使うときに読み込む
    const isChanged = await import("@/lib/supabase/client")
      .then(({ createClient }) => createClient().auth.updateUser({ password }))
      .then(({ error }) => !error)
      .catch(() => false);
    setIsSaving(false);

    if (!isChanged) {
      setError("パスワードの変更に失敗しました。時間をおいて再度お試しください。");
      return;
    }
    setPassword("");
    setConfirm("");
    setSuccess(true);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="card space-y-4 p-3 sm:p-6"
    >
      {error && (
        <p role="alert" className="alert-error">
          <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </p>
      )}
      {success && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200/70"
        >
          <FiCheckCircle className="h-4 w-4 shrink-0" />
          パスワードを変更しました。
        </p>
      )}
      <input type="email" autoComplete="username" value={email} readOnly hidden />
      <div>
        <label htmlFor="new-password" className="label">
          新しいパスワード
        </label>
        <input
          id="new-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input"
          placeholder="6文字以上"
        />
      </div>
      <div>
        <label htmlFor="confirm-password" className="label">
          新しいパスワード（確認）
        </label>
        <input
          id="confirm-password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="input"
          placeholder="もう一度入力"
        />
      </div>
      <button
        type="submit"
        disabled={isSaving}
        className="btn btn-primary w-full py-3"
      >
        {isSaving && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        )}
        {isSaving ? "変更中..." : "パスワードを変更"}
      </button>
    </form>
  );
}
