"use client";
import { useState } from "react";
import LoginSubmitButton from "./LoginSubmitButton";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { login } from "./actions";
import LoginInputBox from "./LoginInputBox";
import AuthCard from "../auth/AuthCard";
import GoogleLoginButton from "../auth/GoogleLoginButton";
import { FiAlertCircle, FiMail } from "react-icons/fi";

type Props = {
  initialError: string | null;
  showConfirmNotice: boolean; // 新規登録の直後に、確認メールの案内を表示する
};

const LoginForm = ({ initialError, showConfirmNotice }: Props) => {
  const router = useRouter();
  const [error, setError] = useState<string | null>(initialError);
  const [email, setEmail] = useState(""); // Add state for email

  const formAction = async (formData: FormData) => {
    setError(null);
    const password = formData.get("password") as string;

    const result = await login(email, password);

    if (result?.error) {
      setError(result.error);
    } else {
      // refresh を先に呼ぶと画面移動で破棄され、ヘッダーが未ログインのまま残る
      router.replace("/play");
      router.refresh();
    }
  };

  return (
    <AuthCard
      title="おかえりなさい"
      description="アカウントにログインして記録を続けましょう。"
      footer={
        <>
          アカウントをお持ちでないですか？{" "}
          <Link
            href="/auth/signUp"
            className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-400"
          >
            新規登録
          </Link>
        </>
      }
    >
      {showConfirmNotice && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700 ring-1 ring-emerald-200/70"
        >
          <FiMail className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-medium">確認メールを送信しました。</p>
            <p className="mt-1">
              メール内のリンクを開いてから、ログインしてください。届かない場合は、迷惑メールフォルダを確認してください。すでに登録済みのメールアドレスには届きません。
            </p>
          </div>
        </div>
      )}

      {/* エラーメッセージ */}
      {error && (
        <p className="alert-error">
          <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </p>
      )}

      {/* ログインフォーム */}
      <form action={formAction} className="space-y-5">
        <LoginInputBox
          label="メールアドレス"
          type="email"
          name="email"
          placeholder="example@mail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <LoginInputBox
          label="パスワード"
          type="password"
          name="password"
          placeholder="••••••"
        />
        <LoginSubmitButton text="ログイン" loadingText="ログイン中..." />
      </form>

      <GoogleLoginButton />
    </AuthCard>
  );
};

export default LoginForm;
