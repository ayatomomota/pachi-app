import Play from "@/app/components/play/Play";
import { getCurrentUser } from "@/lib/auth";
import { getPlays } from "../queries";

// loading.tsx が記録詳細（/play/[id]）にも適用されないよう (list) に分けている。
// 読み込み中表示を挟むと React が次の表示を最低 300ms 遅らせるため、詳細への移動では使わない。
// サーバー側でユーザーと遊戯記録を取得し、初期表示に必要なデータを一度に渡す
export default async function PlayListPage() {
  const userId = (await getCurrentUser())?.id ?? null;

  const plays = userId ? await getPlays(userId) : [];

  return <Play userId={userId} initialPlays={plays} />;
}
