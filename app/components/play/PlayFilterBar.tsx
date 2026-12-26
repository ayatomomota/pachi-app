"use client";
import { FilterOptions, PlayFilter } from "./playFilter";

type Props = {
  options: FilterOptions;
  filter: PlayFilter;
  setFilter: (filter: PlayFilter) => void;
  shownCount: number;
  totalCount: number;
};

// 遊技履歴を月と遊技台で絞り込む
export default function PlayFilterBar({
  options,
  filter,
  setFilter,
  shownCount,
  totalCount,
}: Props) {
  const isFiltered = filter.month !== "" || filter.machineId !== "";

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-3">
        <select
          aria-label="月で絞り込む"
          className="input min-w-0 truncate"
          value={filter.month}
          onChange={(e) => setFilter({ ...filter, month: e.target.value })}
        >
          <option value="">すべての月</option>
          {options.months.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="遊技台で絞り込む"
          className="input min-w-0 truncate"
          value={filter.machineId}
          onChange={(e) => setFilter({ ...filter, machineId: e.target.value })}
        >
          <option value="">すべての遊技台</option>
          {options.machines.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {isFiltered && (
        <div className="flex items-center justify-between gap-3">
          <p role="status" className="text-xs text-slate-500 tabular-nums">
            全{totalCount}件中 {shownCount}件を表示
          </p>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setFilter({ month: "", machineId: "" })}
          >
            絞り込みを解除
          </button>
        </div>
      )}
    </div>
  );
}
