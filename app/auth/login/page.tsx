import LoginForm from "@/app/components/login/LoginForm";
import { googleErrorMessage } from "@/lib/googleAuth";

type Props = {
  searchParams: Promise<{ google_error?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const { google_error: code } = await searchParams;
  return (
    <LoginForm
      initialError={code ? googleErrorMessage(String(code)) : null}
    />
  );
}
