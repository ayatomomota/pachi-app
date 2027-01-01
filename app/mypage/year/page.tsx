import type { Metadata } from "next";
import { YearHeading } from "@/app/components/mypage/headings";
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
      <YearHeading />
      <YearStats plays={plays} adjustments={adjustments} today={today} />
    </div>
  );
}
