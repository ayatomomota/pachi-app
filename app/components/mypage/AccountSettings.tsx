"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiAlertCircle, FiCheckCircle, FiLock, FiLogOut } from "react-icons/fi";

export default function AccountSettings() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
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

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/auth/login");
    router.refresh();
  };

  return (
    <section className="card overflow-hidden">
      <div className="border-b border-slate-100 px-3 py-2 sm:px-5 sm:py-4">
        <h2 className="card-title">アカウント設定</h2>
      </div>

      <div className="grid gap-4 p-3 sm:gap-6 sm:p-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
        {/* パスワード変更 */}
        <form onSubmit={handleChangePassword} className="max-w-md space-y-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <FiLock className="h-4 w-4 text-slate-400" />
            パスワードの変更
          </p>
          {error && (
            <p className="alert-error">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}
          {success && (
            <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200/70">
              <FiCheckCircle className="h-4 w-4 shrink-0" />
              パスワードを変更しました。
            </p>
          )}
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
          <button type="submit" disabled={isSaving} className="btn btn-primary">
            {isSaving && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            )}
            {isSaving ? "変更中..." : "パスワードを変更"}
          </button>
        </form>

        {/* ログアウト */}
        <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100 md:w-64">
          <p className="text-sm font-semibold text-slate-700">ログアウト</p>
          <p className="mt-1 text-xs text-slate-500">
            この端末からログアウトします。
          </p>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="btn btn-danger mt-3 w-full"
          >
            <FiLogOut className="h-4 w-4" />
            {isLoggingOut ? "ログアウト中..." : "ログアウト"}
          </button>
        </div>
      </div>
    </section>
  );
}
