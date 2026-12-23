import Play from "../components/play/Play";
import { createClient } from "@/lib/supabase/server";
import { getPlays } from "./queries";

// サーバー側でユーザーと遊戯記録を取得し、初期表示に必要なデータを一度に渡す
export default async function PlayListPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub ?? null;

  const plays = userId ? await getPlays(userId) : [];

  return <Play userId={userId} initialPlays={plays} />;
}
