import type { Metadata } from "next";
import BackLink from "@/app/components/common/BackLink";
import SavedBallsList from "@/app/components/saved-balls/SavedBallsList";
import { requireUser } from "@/lib/auth";
import { getSavedBalls } from "@/lib/savedBallsData";
import { getStores } from "../play/queries";

export const metadata: Metadata = { title: "貯玉 | パチンコ記録" };

// 店舗ごとの貯玉の残高
export default async function SavedBallsPage() {
  const user = await requireUser();
  const [stores, savedBalls] = await Promise.all([
    getStores(),
    getSavedBalls(user.id),
  ]);

  return (
    <div className="page max-w-3xl">
      <BackLink href="/mypage">マイページに戻る</BackLink>
      <h1 className="page-title mb-1">貯玉</h1>
      <p className="mb-3 text-sm text-slate-500">
        記録画面で入力した「預けた」「使った」から、残高を計算します。
      </p>
      <SavedBallsList stores={stores} initial={savedBalls} />
    </div>
  );
}
