"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signUp } from "./actions";
import AuthCard from "@/app/components/auth/AuthCard";
import EmailOption from "@/app/components/auth/EmailOption";
import GoogleLoginButton from "@/app/components/auth/GoogleLoginButton";
import { FiAlertCircle } from "react-icons/fi";

export default function SignUpPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    if (password.length < 6) {
      setError("パスワードは6文字以上で入力してください。");
      setIsLoading(false);
      return;
    }

    const result = await signUp(email, password);
    setIsLoading(false);

    if (result?.error) {
      setError(
        result.code === "over_email_send_rate_limit" ||
          result.code === "email_address_not_authorized"
          ? "確認メールを送信できませんでした。時間をおいて再度お試しください。"
          : "サインアップに失敗しました。このメールアドレスは既に使用されている可能性があります。"
      );
    } else {
      // Redirect to login page with a message to check email
      router.push("/auth/login?message=confirm-email");
    }
  };

  return (
    <AuthCard
      title="アカウント作成"
      description="Google アカウントがあれば、すぐに始められます。"
      footer={
        <>
          すでにアカウントをお持ちですか？{" "}
          <Link
            href="/auth/login"
            className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-400"
          >
            ログイン
          </Link>
        </>
      }
    >
      <GoogleLoginButton />

      <EmailOption label="Google アカウントを使えない方はこちら">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <p role="alert" className="alert-error">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}

          <div>
            <label htmlFor="email" className="label">
              メールアドレス
            </label>
            <input
              id="email"
              type="email"
              name="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input py-3"
              placeholder="example@mail.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="label">
              パスワード
            </label>
            <input
              id="password"
              type="password"
              name="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input py-3"
              placeholder="6文字以上"
            />
            <p className="mt-1.5 text-xs text-slate-400">
              6文字以上で設定してください。
            </p>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-secondary w-full py-3"
          >
            {isLoading && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            )}
            {isLoading ? "登録中..." : "メールアドレスで登録"}
          </button>
        </form>
      </EmailOption>
    </AuthCard>
  );
}
