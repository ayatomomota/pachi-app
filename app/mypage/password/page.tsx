import type { Metadata } from "next";
import { PasswordHeading } from "@/app/components/mypage/headings";
import PasswordForm from "@/app/components/mypage/PasswordForm";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "パスワードの変更 | パチンコ記録",
};

export default async function PasswordPage() {
  const { email } = await requireUser();

  return (
    <div className="page max-w-md">
      <PasswordHeading />
      <PasswordForm email={email ?? ""} />
    </div>
  );
}
