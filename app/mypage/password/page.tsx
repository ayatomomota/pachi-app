import type { Metadata } from "next";
import BackLink from "@/app/components/common/BackLink";
import PasswordForm from "@/app/components/mypage/PasswordForm";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "パスワードの変更 | パチンコ記録",
};

export default async function PasswordPage() {
  const { email } = await requireUser();

  return (
    <div className="page max-w-md">
      <BackLink href="/mypage">マイページに戻る</BackLink>
      <h1 className="page-title mb-3 sm:mb-6">パスワードの変更</h1>
      <PasswordForm email={email ?? ""} />
    </div>
  );
}
