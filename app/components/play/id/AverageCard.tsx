import { FiTrendingUp } from "react-icons/fi";
import BorderResult from "./BorderResult";

type Props = {
  average: number | null;
  border: number | null; // 選択中の遊技台のボーダー
};

// 平均回転数と、ボーダーとの比較を表示する
export default function AverageCard({ average, border }: Props) {
  return (
    <div className="card relative overflow-hidden bg-linear-to-br from-indigo-600 via-indigo-600 to-violet-600 px-5 py-5 text-white">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-violet-400/30 blur-3xl" />
      <p className="relative flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-white/75">
        <FiTrendingUp className="h-3.5 w-3.5" />
        平均回転数
      </p>
      <p className="relative mt-2 flex items-baseline gap-1.5">
        <span className="text-5xl font-bold tabular-nums tracking-tight">
          {average ?? "—"}
        </span>
        <span className="text-sm font-medium text-white/75">回</span>
      </p>
      <BorderResult average={average} border={border} />
    </div>
  );
}
