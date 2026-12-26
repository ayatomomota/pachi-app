import { FiArrowDownRight, FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { formatSigned } from "@/lib/balance";
import { compareWithBorder } from "@/lib/machine";
import { BORDER_LEVELS } from "../borderLevels";

type Props = {
  average: number | null;
  border: number | null;
  expected: number | null;
};

const ICONS = {
  above: <FiArrowUpRight className="h-4 w-4" aria-hidden />,
  even: <FiArrowRight className="h-4 w-4" aria-hidden />,
  below: <FiArrowDownRight className="h-4 w-4" aria-hidden />,
};

// 平均回転数の右に、遊技台のボーダーと比べた結果と期待値を表示する
export default function BorderResult({ average, border, expected }: Props) {
  if (border === null) return null;

  const result = compareWithBorder(average, border);

  return (
    <div className="relative flex min-w-0 flex-col items-end gap-1 sm:gap-1.5">
      <p className="flex flex-wrap justify-end gap-x-2 text-xs font-medium text-white/85 sm:text-sm">
        <span className="whitespace-nowrap">
          ボーダー <span className="tabular-nums">{border}</span> 回
        </span>
        {expected !== null && (
          <span className="whitespace-nowrap">
            期待値{" "}
            <span className="font-bold tabular-nums text-white">
              {formatSigned(expected)}円
            </span>
          </span>
        )}
      </p>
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
