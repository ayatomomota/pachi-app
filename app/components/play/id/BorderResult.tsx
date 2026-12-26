import { FiArrowDownRight, FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { compareWithBorder } from "@/lib/machine";
import { BORDER_LEVELS } from "../borderLevels";

type Props = {
  average: number | null;
  border: number | null;
};

const ICONS = {
  above: <FiArrowUpRight className="h-4 w-4" aria-hidden />,
  even: <FiArrowRight className="h-4 w-4" aria-hidden />,
  below: <FiArrowDownRight className="h-4 w-4" aria-hidden />,
};

// 平均回転数の右に、遊技台のボーダーと比べた結果を表示する
export default function BorderResult({ average, border }: Props) {
  if (border === null) return null;

  const result = compareWithBorder(average, border);

  return (
    <div className="relative flex shrink-0 flex-col items-end gap-1 sm:gap-1.5">
      <span className="text-xs font-medium text-white/85 sm:text-sm">
        ボーダー <span className="tabular-nums">{border}</span> 回
      </span>
      {result && (
        <span
          role="status"
          className={`badge whitespace-nowrap px-2 text-sm font-bold sm:px-3 sm:py-1 ${BORDER_LEVELS[result.level].panel}`}
        >
          {ICONS[result.level]}
          <span className="tabular-nums">{result.diff}</span>
          {BORDER_LEVELS[result.level].label}
        </span>
      )}
    </div>
  );
}
