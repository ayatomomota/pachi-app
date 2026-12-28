"use client";
import { FilterOptions, NO_FILTER, PlayFilter } from "./playFilter";

type Props = {
  options: FilterOptions;
  filter: PlayFilter;
  setFilter: (filter: PlayFilter) => void;
  shownCount: number;
  totalCount: number;
};

// 遊技履歴を月、遊技台、店舗、メモで絞り込む
export default function PlayFilterBar({
  options,
  filter,
  setFilter,
  shownCount,
  totalCount,
}: Props) {
  const hasStores = options.stores.length > 0;
  const isFiltered = Object.values(filter).some((value) => value.trim() !== "");

  return (
    <div className="space-y-2">
      <div className={`grid gap-2 sm:gap-3 ${hasStores ? "grid-cols-3" : "grid-cols-2"}`}>
        <select
          aria-label="月で絞り込む"
          className="input min-w-0 truncate px-2 sm:px-3.5"
          value={filter.month}
          onChange={(e) => setFilter({ ...filter, month: e.target.value })}
        >
          <option value="">全期間</option>
          {options.months.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="遊技台で絞り込む"
          className="input min-w-0 truncate px-2 sm:px-3.5"
          value={filter.machineId}
          onChange={(e) => setFilter({ ...filter, machineId: e.target.value })}
        >
          <option value="">全遊技台</option>
          {options.machines.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {hasStores && (
          <select
            aria-label="店舗で絞り込む"
            className="input min-w-0 truncate px-2 sm:px-3.5"
            value={filter.storeId}
            onChange={(e) => setFilter({ ...filter, storeId: e.target.value })}
          >
            <option value="">全店舗</option>
            {options.stores.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        )}
      </div>
      {options.hasMemo && (
        <input
          type="search"
          aria-label="メモを検索"
          placeholder="メモを検索"
          className="input"
          autoComplete="off"
          enterKeyHint="search"
          value={filter.memo}
          onChange={(e) => setFilter({ ...filter, memo: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.currentTarget.blur(); // キーボードを閉じる
            }
          }}
        />
      )}
      {isFiltered && (
        <div className="flex items-center justify-between gap-3">
          <p role="status" className="text-xs text-slate-500 tabular-nums">
            全{totalCount}件中 {shownCount}件を表示
          </p>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setFilter(NO_FILTER)}
          >
            絞り込みを解除
          </button>
        </div>
      )}
    </div>
  );
}
