import { FiTrendingUp } from "react-icons/fi";
import BorderResult from "./BorderResult";

type Props = {
  average: number | null;
  border: number | null; // 選択中の遊技台のボーダー
  expected: number | null; // 期待値（円）
};

// 平均回転数（左）と、ボーダーとの比較（右）を表示する
export default function AverageCard({ average, border, expected }: Props) {
  return (
    <div className="card relative flex items-center justify-between gap-3 overflow-hidden bg-linear-to-br from-indigo-600 via-indigo-600 to-violet-600 px-3 py-2 text-white sm:px-5 sm:py-5">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-violet-400/30 blur-3xl" />
      <div className="relative">
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-white/75">
          <FiTrendingUp className="h-3.5 w-3.5" />
          平均回転数
        </p>
        <p className="flex items-baseline gap-1 sm:mt-2 sm:gap-1.5">
          <span className="text-3xl font-bold leading-9 tabular-nums tracking-tight sm:text-5xl">
            {average ?? "—"}
          </span>
          <span className="text-sm font-medium text-white/75">回</span>
        </p>
      </div>
      <BorderResult average={average} border={border} expected={expected} />
    </div>
  );
}
