import { useSyncExternalStore } from "react";
import type { Machine, Store } from "@/types";
import {
  getAddedPlaces,
  NO_ADDED,
  subscribeAddedPlaces,
} from "../components/play/addedPlaces";

// サーバーの一覧にまだ含まれないものを加える（同じものはサーバーの値を使う）
const merge = <T extends { id: string; name: string }>(items: T[], added: T[]) => {
  const missing = added.filter((a) => !items.some((item) => item.id === a.id));
  return missing.length === 0
    ? items
    : [...items, ...missing].sort((a, b) => a.name.localeCompare(b.name, "ja"));
};

// 記録画面で選べる遊技台と店舗（この端末で追加したばかりのものを含む）
export const usePlaces = (machines: Machine[], stores: Store[]) => {
  const added = useSyncExternalStore(
    subscribeAddedPlaces,
    getAddedPlaces,
    () => NO_ADDED
  );
  return {
    machines: merge(machines, added.machines),
    stores: merge(stores, added.stores),
  };
};
