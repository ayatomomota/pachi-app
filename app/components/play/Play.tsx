"use client";

import Link from "next/link";
import { FiAlertCircle, FiLogIn } from "react-icons/fi";
import PlayListHeader from "@/app/components/play/PlayListHeader";
import PlayFilterBar from "@/app/components/play/PlayFilterBar";
import PlayList from "@/app/components/play/PlayList";
import NoriuchiLink from "@/app/components/noriuchi/NoriuchiLink";
import ErrorAlert from "@/app/components/noriuchi/ErrorAlert";
import PlayDetail from "@/app/components/play/id/PlayDetail";
import Loading from "@/app/components/common/loading";
import {
  filterAdjustments,
  latestStoreOfToday,
} from "@/app/components/play/playFilter";
import { useNewPlay } from "@/app/hooks/useNewPlay";
import { usePlayFilter } from "@/app/hooks/usePlayFilter";
import { usePlayList } from "@/app/hooks/usePlayList";
import type { Permission } from "@prisma/client";
import type { SavedBallsMap } from "@/lib/savedBalls";
import type { Adjustment, NoriuchiSummary } from "@/lib/noriuchi";
import { Machine, PlaySummary, Store } from "@/types";

type Props = {
  userId: string | null;
  serverPlays: PlaySummary[];
  machines: Machine[];
  stores: Store[];
  savedBalls: SavedBallsMap; // 店舗ごとの貯玉の残高
  permissions: Permission[]; // ログイン中のユーザーが持つ権限
  noriuchis: NoriuchiSummary[]; // 精算していないノリ打ち
  adjustments: Adjustment[]; // ノリ打ちの精算
};

const Play = ({
  userId,
  serverPlays,
  machines,
  stores,
  savedBalls,
  permissions,
  noriuchis,
  adjustments,
}: Props) => {
  const { plays, addPlay, handleDelete, deleteError } = usePlayList(serverPlays);
  const { options, filter, setFilter, filteredPlays } = usePlayFilter(
    userId,
    plays
  );
  const { openPlay, isMissing, failed, start, retry } = useNewPlay(userId);

  const handleCreate = () => {
    // 台を移動したときに店舗を選び直さなくて済むよう、今日の最後の記録から引き継ぐ
    const play = start(latestStoreOfToday(plays));
    if (play) addPlay(play);
  };

  if (openPlay) {
    return (
      <PlayDetail
        key={openPlay.id}
        play={openPlay}
        machines={machines}
        stores={stores}
        savedBalls={savedBalls}
        permissions={permissions}
        pastPlays={plays}
        notice={
          failed && (
            // 入力中にスクロールしていても見えるよう、ヘッダーの下に固定する
            <div
              role="alert"
              className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] sm:top-[calc(5rem+env(safe-area-inset-top))] z-40 rounded-xl bg-surface shadow-lg"
            >
              <div className="alert-error items-center">
                <FiAlertCircle className="h-4 w-4 shrink-0" />
                <span className="flex-1">
                  記録を作成できませんでした。このままでは入力内容が保存されません。
                </span>
                <button
                  type="button"
                  className="btn btn-danger btn-sm shrink-0"
                  onClick={retry}
                >
                  再試行
                </button>
              </div>
            </div>
          )
        }
      />
    );
  }
  if (isMissing) return <Loading />;

  return (
    <div className="page space-y-3 sm:space-y-6">
      <PlayListHeader
        userId={userId}
        plays={filteredPlays}
        adjustments={filterAdjustments(adjustments, filter)}
        handleCreate={handleCreate}
      />
      {noriuchis.map((item) => (
        <NoriuchiLink key={item.id} item={item} />
      ))}
      <ErrorAlert message={deleteError} />
      {plays.length > 0 && (
        <PlayFilterBar
          options={options}
          filter={filter}
          setFilter={setFilter}
          shownCount={filteredPlays.length}
          totalCount={plays.length}
        />
      )}
      {userId ? (
        <PlayList
          plays={filteredPlays}
          hasOthers={plays.length > filteredPlays.length}
          handleDelete={handleDelete}
        />
      ) : (
        <div className="card flex flex-col items-center gap-4 px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:text-indigo-400">
            <FiLogIn className="h-6 w-6" />
          </span>
          <p className="text-sm text-slate-500">
            記録を見るにはログインしてください。
          </p>
          <Link href="/auth/login" className="btn btn-primary">
            ログイン
          </Link>
        </div>
      )}
    </div>
  );
};

export default Play;
