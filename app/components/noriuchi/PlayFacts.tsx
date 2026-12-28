import { compareWithBorder } from "@/lib/machine";
import type { NoriuchiPlay } from "@/lib/noriuchi";
import { formatSavedPart } from "@/lib/savedBalls";
import BalanceBadge from "../play/BalanceBadge";
import { BORDER_LEVELS } from "../play/borderLevels";

// 1 件の記録（台の名前、平均回転数、ボーダーとの差、投資と回収、収支）
export default function PlayFacts({ play }: { play: NoriuchiPlay }) {
  const result = compareWithBorder(play.average, play.border);
  const yen = (value: number | null) => value?.toLocaleString("ja-JP") ?? "—";

  return (
    <div className="min-w-0 flex-1">
      <p className="truncate text-sm font-medium text-slate-900">
        {play.machine ?? <span className="text-slate-500">遊技台 未設定</span>}
      </p>
      <p className="text-xs tabular-nums text-slate-500">
        投資 {yen(play.investment)}・回収 {yen(play.payout)}
      </p>
      {play.saved && (
        <p className="text-xs tabular-nums text-slate-500">
          {formatSavedPart(play.saved)}
        </p>
      )}
      <div className="mt-0.5 flex flex-wrap items-center gap-1">
        <span className="badge bg-indigo-50 text-indigo-700">
          平均 {play.average ?? "—"} 回
        </span>
        {result && (
          <span
            className={`badge tabular-nums ${BORDER_LEVELS[result.level].badge}`}
          >
            <span className="sr-only">ボーダーとの差</span>
            {result.diff}
          </span>
        )}
        <BalanceBadge money={play} />
      </div>
    </div>
  );
}
