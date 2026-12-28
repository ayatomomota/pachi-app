import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Play, Store } from "@/types";
import { todayAsPlayDate } from "@/lib/date";
import {
  createPlay,
  newPlayId,
  whenPlayCreated,
} from "../components/play/playCreation";

// 「新しい記録」を押した直後に、一覧ページの中で記録画面を表示するためのフック。
// URL だけ /play/[id] に変えるので、再読み込みすると通常の記録詳細ページが開く。
export const useNewPlay = (userId: string | null) => {
  const router = useRouter();
  const pathname = usePathname();
  const [newPlay, setNewPlay] = useState<Play | null>(null); // 記録画面で表示中の新しい記録
  const [failed, setFailed] = useState(false); // 作成に失敗したかどうか
  const starting = useRef(false); // 連打で 2 件作らないためのフラグ
  const openedId = useRef<string | null>(null);

  const openId =
    newPlay && pathname === `/play/${newPlay.id}` ? newPlay.id : null;
  // 「進む」などで、手元にない記録の URL に戻ってきた
  const isMissing = !openId && pathname.startsWith("/play/");

  useEffect(() => {
    if (openId) {
      starting.current = false;
      openedId.current = openId;
      window.scrollTo(0, 0);
      return;
    }
    const closedId = openedId.current;
    if (!closedId) return;
    // 一覧に戻ったら、記録した内容を反映した最新の一覧に更新する
    openedId.current = null;
    whenPlayCreated(closedId).then(() => {
      setNewPlay((current) => (current?.id === closedId ? null : current));
      router.refresh();
    });
  }, [openId, router]);

  useEffect(() => {
    if (isMissing) window.location.reload();
  }, [isMissing]);

  const create = async ({ id, storeId }: Play) => {
    setFailed(false);
    if (!(await createPlay(id, storeId))) setFailed(true);
  };

  // store: 最初から選んでおく店舗
  const start = (store: Store | null): Play | null => {
    if (!userId || starting.current) return null;
    starting.current = true;
    const play: Play = {
      id: newPlayId(),
      userId,
      machineId: null,
      createdDate: new Date(),
      playDate: todayAsPlayDate(),
      average: null,
      startCount: null,
      investment: null,
      payout: null,
      savedUsed: null,
      savedAdded: null,
      ballRate: null,
      storeId: store?.id ?? null,
      store,
      seatNumber: null,
      memo: null,
      noriuchiId: null,
      machine: null,
      records: [],
    };
    setNewPlay(play);
    window.history.pushState(null, "", `/play/${play.id}`);
    void create(play);
    return play;
  };

  return {
    openPlay: openId ? newPlay : null, // 記録画面を表示する新しい記録（なければ一覧を表示）
    isMissing,
    failed,
    start,
    retry: () => newPlay && create(newPlay),
  };
};
