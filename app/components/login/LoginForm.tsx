"use client";
import { useState } from "react";
import LoginSubmitButton from "./LoginSubmitButton";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { login } from "./actions";
import LoginInputBox from "./LoginInputBox";
import AuthCard from "../auth/AuthCard";
import EmailOption from "../auth/EmailOption";
import GoogleLoginButton from "../auth/GoogleLoginButton";
import { FiAlertCircle, FiMail } from "react-icons/fi";

type Props = {
  initialError: string | null;
  showConfirmNotice: boolean; // 新規登録の直後に、確認メールの案内を表示する
  emailOpen: boolean; // メールアドレスの入力欄を最初から開く
};

const LoginForm = ({ initialError, showConfirmNotice, emailOpen }: Props) => {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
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
      description="Google アカウントでログインして記録を続けましょう。"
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

      {initialError && (
        <p role="alert" className="alert-error">
          <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {initialError}
        </p>
      )}

      <GoogleLoginButton />

      <EmailOption label="メールアドレスで登録した方はこちら" defaultOpen={emailOpen}>
        <form action={formAction} className="space-y-5">
          {error && (
            <p role="alert" className="alert-error">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}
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
      </EmailOption>
    </AuthCard>
  );
};

export default LoginForm;
