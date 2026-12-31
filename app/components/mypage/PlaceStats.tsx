import {
  buildMachineStats,
  buildStoreStats,
  PlayStat,
} from "@/app/mypage/stats";
import GroupStats from "./GroupStats";

// 遊技台別と店舗別の成績
export default function PlaceStats({ plays }: { plays: PlayStat[] }) {
  return (
    <div className="grid grid-cols-1 items-start gap-3 sm:gap-6 lg:grid-cols-2">
      <GroupStats
        title="遊技台別の成績"
        groups={buildMachineStats(plays)}
        notSetLabel="遊技台 未設定"
        emptyText="この期間の遊技がありません。"
      />
      <GroupStats
        title="店舗別の成績"
        groups={buildStoreStats(plays)}
        notSetLabel="店舗 未設定"
        emptyText="記録画面で店舗を選ぶと、ここに集計が表示されます。"
      />
    </div>
  );
}
