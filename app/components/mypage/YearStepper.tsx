import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import type { YearRange } from "@/app/mypage/stats";

type Props = {
  year: number;
  range: YearRange;
  onChange: (year: number) => void;
};

// 表示する年を前後に切り替える
export default function YearStepper({ year, range, onChange }: Props) {
  const stepTo = (to: number, Icon: typeof FiChevronLeft) => (
    <button
      type="button"
      className="btn btn-secondary btn-sm h-11 w-11 p-0"
      aria-label={`${to}年を表示`}
      disabled={to < range.first || to > range.last}
      onClick={() => onChange(to)}
    >
      <Icon className="h-5 w-5" aria-hidden />
    </button>
  );

  return (
    <div role="group" aria-label="集計する年" className="flex items-center justify-center gap-4">
      {stepTo(year - 1, FiChevronLeft)}
      <p
        aria-live="polite"
        className="min-w-20 text-center text-lg font-bold tabular-nums text-slate-900"
      >
        {year}年
      </p>
      {stepTo(year + 1, FiChevronRight)}
    </div>
  );
}
