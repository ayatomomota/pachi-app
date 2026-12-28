import Play from "@/app/components/play/Play";
import { getCurrentUser, getPermissions } from "@/lib/auth";
import { getPlayList } from "../queries";

// loading.tsx が記録詳細（/play/[id]）にも適用されないよう (list) に分けている。
// 読み込み中表示を挟むと React が次の表示を最低 300ms 遅らせるため、詳細への移動では使わない。
// サーバー側でユーザーと遊技記録を取得し、初期表示に必要なデータを一度に渡す
export default async function PlayListPage() {
  const user = await getCurrentUser();
  const userId = user?.id ?? null;

  // 遊技台と店舗は「新しい記録」を押した直後に記録画面を表示するために使う
  const [list, permissions] = await Promise.all([
    userId
      ? getPlayList(userId)
      : {
          plays: [],
          machines: [],
          stores: [],
          savedBalls: {},
          noriuchis: [],
          adjustments: [],
        },
    getPermissions(user),
  ]);

  return (
    <Play
      userId={userId}
      serverPlays={list.plays}
      machines={list.machines}
      stores={list.stores}
      savedBalls={list.savedBalls}
      permissions={permissions}
      noriuchis={list.noriuchis}
      adjustments={list.adjustments}
    />
  );
}
