"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FcGoogle } from "react-icons/fc";
import { FiAlertCircle, FiCheckCircle } from "react-icons/fi";
import { googleErrorMessage, startGoogleAuth } from "@/lib/googleAuth";

type Props = {
  linkedEmail: string | null; // 連携中の Google アカウント（未連携なら null）
  isLinked: boolean;
  canUnlink: boolean; // 他のログイン方法があるときだけ解除できる
  initialError: string | null;
  justLinked: boolean;
};

export default function GoogleLink({
  linkedEmail,
  isLinked,
  canUnlink,
  initialError,
  justLinked,
}: Props) {
  const router = useRouter();
  const [error, setError] = useState(initialError);
  const [success, setSuccess] = useState(
    justLinked && isLinked ? "Google アカウントと連携しました。" : null
  );
  const [isLoading, setIsLoading] = useState(false);

  const handleLink = async () => {
    setError(null);
    setSuccess(null);
    setIsLoading(true);
    const message = await startGoogleAuth("link");
    // 移動後に「戻る」で復元されても押せるよう、成功時も必ず解除する
    setError(message);
    setIsLoading(false);
  };

  const handleUnlink = async () => {
    if (
      !window.confirm(
        "Google アカウントとの連携を解除しますか？\n解除後はメールアドレスとパスワードでログインしてください。"
      )
    )
      return;
    setError(null);
    setSuccess(null);
    setIsLoading(true);
    try {
      const { createClient } = await import("@/lib/supabase/client");
      const { auth } = createClient();
      const { data, error: fetchError } = await auth.getUserIdentities();
      if (fetchError) throw fetchError;
      const google = data.identities.find((i) => i.provider === "google");
      if (google) {
        const { error: unlinkError } = await auth.unlinkIdentity(google);
        if (unlinkError) throw unlinkError;
      }
      setSuccess("Google アカウントとの連携を解除しました。");
      router.replace("/mypage", { scroll: false });
      router.refresh();
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      setError(
        ["manual_linking_disabled", "single_identity_not_deletable"].includes(code)
          ? googleErrorMessage(code)
          : "連携の解除に失敗しました。時間をおいて再度お試しください。"
      );
    }
    setIsLoading(false);
  };

  return (
    <section className="card overflow-hidden">
      <div className="border-b border-slate-100 px-3 py-2 sm:px-5 sm:py-4">
        <h2 className="card-title">外部アカウント連携</h2>
      </div>
      <div className="space-y-3 p-3 sm:space-y-4 sm:p-5">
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
            {success}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-4">
          <FcGoogle className="h-7 w-7 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900">Google</p>
            <p className="truncate text-xs text-slate-500">
              {isLinked ? linkedEmail ?? "連携済み" : "未連携"}
            </p>
          </div>
          {!isLinked ? (
            <button
              type="button"
              onClick={handleLink}
              disabled={isLoading}
              className="btn btn-secondary"
            >
              {isLoading ? "移動中..." : "連携する"}
            </button>
          ) : canUnlink ? (
            <button
              type="button"
              onClick={handleUnlink}
              disabled={isLoading}
              className="btn btn-danger"
            >
              {isLoading ? "解除中..." : "連携を解除"}
            </button>
          ) : (
            <span className="badge bg-emerald-50 text-emerald-700">連携済み</span>
          )}
        </div>
        <p className="text-xs text-slate-500">
          {isLinked && !canUnlink
            ? "Google が唯一のログイン方法のため、連携は解除できません。"
            : "連携すると、Google アカウントでもログインできます。"}
        </p>
      </div>
    </section>
  );
}
