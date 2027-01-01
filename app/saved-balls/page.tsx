import type { Metadata } from "next";
import SavedBallsIntro from "@/app/components/saved-balls/SavedBallsIntro";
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
      <SavedBallsIntro />
      <SavedBallsList stores={stores} initial={savedBalls} />
    </div>
  );
}
