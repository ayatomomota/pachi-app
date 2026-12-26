import { createClient } from "@/lib/supabase/server";
import { googleErrorMessage } from "@/lib/googleAuth";
import GoogleLink from "./GoogleLink";

type Props = { errorCode: string | null; justLinked: boolean };

// 連携状態は JWT に含まれないため、Supabase に問い合わせる
export default async function GoogleLinkSection({ errorCode, justLinked }: Props) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return (
      <section className="card card-pad text-sm text-slate-500">
        外部アカウントの連携状態を取得できませんでした。
      </section>
    );
  }
  const identities = data.user.identities ?? [];
  const google = identities.find((i) => i.provider === "google");

  return (
    <GoogleLink
      isLinked={!!google}
      linkedEmail={(google?.identity_data?.email as string | undefined) ?? null}
      canUnlink={identities.length > 1}
      initialError={errorCode ? googleErrorMessage(errorCode) : null}
      justLinked={justLinked}
    />
  );
}
