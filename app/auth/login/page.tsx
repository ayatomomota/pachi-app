import LoginForm from "@/app/components/login/LoginForm";
import { googleErrorMessage } from "@/lib/googleAuth";

type Props = {
  searchParams: Promise<{
    google_error?: string | string[];
    message?: string | string[];
    error_code?: string | string[]; // 確認メールのリンクが無効なときに Supabase が付ける
  }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const { google_error: code, message, error_code: linkError } = await searchParams;
  const initialError = code
    ? googleErrorMessage(String(code))
    : linkError === "otp_expired"
      ? "確認リンクの有効期限が切れているか、すでに使用されています。ログインできない場合は、もう一度新規登録すると確認メールが再送されます。"
      : null;
  return (
    <LoginForm
      initialError={initialError}
      showConfirmNotice={message === "confirm-email"}
      emailOpen={message === "confirm-email" || linkError === "otp_expired"}
    />
  );
}
