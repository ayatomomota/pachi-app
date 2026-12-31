import type { Metadata } from "next";
import BackLink from "@/app/components/common/BackLink";
import YearStats from "@/app/components/mypage/YearStats";
import { requireUser } from "@/lib/auth";
import { getPlayStats } from "../data";

export const metadata: Metadata = {
  title: "年間のまとめ | パチンコ記録",
};

export default async function YearPage() {
  const { id } = await requireUser();
  const { plays, adjustments, today } = await getPlayStats(id);

  return (
    <div className="page">
      <BackLink href="/mypage">マイページに戻る</BackLink>
      <h1 className="page-title mb-3 sm:mb-6">年間のまとめ</h1>
      <YearStats plays={plays} adjustments={adjustments} today={today} />
    </div>
  );
}
