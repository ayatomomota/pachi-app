import { useSyncExternalStore } from "react";
import { PlaySummary } from "@/types";
import {
  buildFilterOptions,
  filterPlays,
  PlayFilter,
  resolveFilter,
} from "../components/play/playFilter";

// 絞り込みの条件は、記録画面から戻ったときや再読み込みのあとも残るよう、
// タブを閉じるまで sessionStorage に保存する
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const usePlayFilter = (userId: string | null, plays: PlaySummary[]) => {
  const key = `playFilter:${userId}`;
  const saved = useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem(key) ?? "",
    () => ""
  );

  const params = new URLSearchParams(saved);
  const options = buildFilterOptions(plays);
  const filter = resolveFilter(
    {
      month: params.get("month") ?? "",
      machineId: params.get("machineId") ?? "",
      storeId: params.get("storeId") ?? "",
      memo: params.get("memo") ?? "",
    },
    options
  );

  const setFilter = (next: PlayFilter) => {
    sessionStorage.setItem(key, new URLSearchParams(next).toString());
    listeners.forEach((listener) => listener());
  };

  return {
    options,
    filter,
    setFilter,
    filteredPlays: filterPlays(plays, filter),
  };
};
