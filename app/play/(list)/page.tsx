import Play from "@/app/components/play/Play";
import { getCurrentUser } from "@/lib/auth";
import { getMachines, getPlays, getStores } from "../queries";

// loading.tsx が記録詳細（/play/[id]）にも適用されないよう (list) に分けている。
// 読み込み中表示を挟むと React が次の表示を最低 300ms 遅らせるため、詳細への移動では使わない。
// サーバー側でユーザーと遊技記録を取得し、初期表示に必要なデータを一度に渡す
export default async function PlayListPage() {
  const userId = (await getCurrentUser())?.id ?? null;

  // 遊技台と店舗は「新しい記録」を押した直後に記録画面を表示するために使う
  const [plays, machines, stores] = userId
    ? await Promise.all([getPlays(userId), getMachines(), getStores()])
    : [[], [], []];

  return (
    <Play
      userId={userId}
      serverPlays={plays}
      machines={machines}
      stores={stores}
    />
  );
}
