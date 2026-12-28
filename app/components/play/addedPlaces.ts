import type { Machine, Store } from "@/types";

// 記録画面で追加した遊技台と店舗。
// サーバーから受け取った一覧には、読み込み直すまで含まれないため、こちらで補う。
type Added = { readonly machines: Machine[]; readonly stores: Store[] };

export const NO_ADDED: Added = { machines: [], stores: [] };

let added = NO_ADDED;
const listeners = new Set<() => void>();

const replace = (next: Added) => {
  added = next;
  listeners.forEach((listener) => listener());
};

export const getAddedPlaces = () => added;

export const subscribeAddedPlaces = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const rememberMachine = (machine: Machine) =>
  replace({ ...added, machines: [...added.machines, machine] });

export const rememberStore = (store: Store) =>
  replace({ ...added, stores: [...added.stores, store] });

// 管理画面で削除・統合したものを、選択肢に残さない
export const forgetPlace = (id: string) =>
  replace({
    machines: added.machines.filter((m) => m.id !== id),
    stores: added.stores.filter((s) => s.id !== id),
  });
