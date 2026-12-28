// Google 認証から戻ったときのエラーメッセージ（code は Supabase の error_code）
export const googleErrorMessage = (code: string) => {
  switch (code) {
    case "access_denied":
      return "Google での認証がキャンセルされました。";
    case "identity_already_exists":
      return "この Google アカウントは、すでに別のユーザーと連携されています。";
    case "manual_linking_disabled":
    case "provider_disabled":
      return "Google 連携は現在利用できません。";
    case "single_identity_not_deletable":
      return "他のログイン方法がないため、連携を解除できません。";
    default:
      return "Google での認証に失敗しました。時間をおいて再度お試しください。";
  }
};

// Google が無効のまま遷移すると Supabase の JSON エラー画面が表示されるため、事前に確認する
const isGoogleEnabled = async () => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`,
    { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! } }
  );
  if (!res.ok) throw new Error(`settings: ${res.status}`);
  return (await res.json()).external?.google === true;
};

// Google の認証画面へ移動する（ブラウザ専用）。移動できない場合はエラーメッセージを返す
//   login: ログイン・新規登録 / link: ログイン中のユーザーに連携を追加
export const startGoogleAuth = async (
  mode: "login" | "link"
): Promise<string | null> => {
  try {
    if (!(await isGoogleEnabled())) return googleErrorMessage("provider_disabled");

    // 大きいので、使うときに読み込む
    const { createClient } = await import("@/lib/supabase/client");
    const { auth } = createClient();
    const credentials = {
      provider: "google" as const,
      options: {
        redirectTo: `${window.location.origin}/auth/callback/${mode}`,
        queryParams: { prompt: "select_account" },
      },
    };
    const { error } =
      mode === "link"
        ? await auth.linkIdentity(credentials)
        : await auth.signInWithOAuth(credentials);
    return error ? googleErrorMessage(error.code ?? "") : null;
  } catch (error) {
    console.error("Google auth error:", error);
    return googleErrorMessage("");
  }
};
