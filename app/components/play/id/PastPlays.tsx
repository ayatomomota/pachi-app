import { FiChevronDown, FiFileText } from "react-icons/fi";
import { compareWithBorder } from "@/lib/machine";
import type { Store } from "@/types";
import BalanceBadge from "../BalanceBadge";
import { BORDER_LEVELS } from "../borderLevels";
import type { PastData } from "../pastPlays";
import { dateKey } from "../playFilter";

type Props = {
  data: PastData;
  border: number | null; // 選択中の遊技台のボーダー
  stores: Store[];
  defaultOpen: boolean;
};

const badgeOf = (level: keyof typeof BORDER_LEVELS) =>
  `badge tabular-nums ${BORDER_LEVELS[level].badge}`;

// 回数と、ボーダーとの差の平均
function Total({ label, total }: { label: string; total: PastData["machine"] }) {
  return (
    <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5">
      <span className="tabular-nums">
        {label} <span className="font-semibold text-slate-900">{total.count}回</span>
      </span>
      {total.border && (
        <span className={badgeOf(total.border.level)}>
          ボーダー差 平均 {total.border.diff}
        </span>
      )}
    </span>
  );
}

// 選んだ遊技台を前に打ったときのデータ。台を選ぶときの参考にする
export default function PastPlays({ data, border, stores, defaultOpen }: Props) {
  const { last, machine, seat } = data;
  const result = compareWithBorder(last.average, border);
  const store = stores.find((s) => s.id === last.storeId);

  return (
    <details
      open={defaultOpen}
      className="group rounded-xl bg-slate-50 text-xs text-slate-600 sm:col-span-2 sm:text-sm"
    >
      <summary className="flex min-h-9 cursor-pointer list-none items-center gap-2 rounded-xl px-3 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 [&::-webkit-details-marker]:hidden">
        <Total label="この機種の過去" total={machine} />
        <FiChevronDown
          className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <div className="space-y-1.5 border-t border-slate-200/70 px-3 py-2">
        {seat && <Total label={`同じ${last.seatNumber}番台`} total={seat} />}
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <span className="font-semibold text-slate-900">
            {seat ? "この台の前回" : "前回"}
          </span>
          <span className="tabular-nums">
            {dateKey(last).split("-").map(Number).join("/")}
          </span>
          {/* 同じ台なら、店舗と台番号は上の入力欄と同じ */}
          {!seat && store && <span className="min-w-0 truncate">{store.name}</span>}
          {!seat && last.seatNumber !== null && (
            <span className="shrink-0 tabular-nums">{last.seatNumber}番台</span>
          )}
        </p>
        <p className="flex flex-wrap items-center gap-1.5">
          <span className="badge bg-indigo-50 text-indigo-700">
            平均 {last.average ?? "—"} 回
          </span>
          {result && (
            <span className={badgeOf(result.level)}>
              <span className="sr-only">ボーダーとの差</span>
              {result.diff}
            </span>
          )}
          <BalanceBadge money={last} />
        </p>
        {last.memo && (
          <div className="flex gap-1.5">
            <FiFileText className="mt-0.5 h-3.5 w-3.5 shrink-0" role="img" aria-label="メモ" />
            <p className="max-h-24 min-w-0 flex-1 overflow-y-auto whitespace-pre-wrap break-words text-slate-900">
              {last.memo}
            </p>
          </div>
        )}
      </div>
    </details>
  );
}
