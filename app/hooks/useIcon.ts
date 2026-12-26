import { useSyncExternalStore } from "react";

type IconVersion = Date | string | null;

// この画面で変更したアイコン（ユーザー ID → 設定した日時。削除したら null）。
// ページを開いた直後は router.refresh が反映されないことがあるため、
// 再取得を待たずに、ヘッダーなどすべてのアイコンをここから切り替える
const changed = new Map<string, IconVersion>();
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const setIcon = (userId: string, version: IconVersion) => {
  changed.set(userId, version);
  listeners.forEach((listener) => listener());
};

// アイコンを設定した日時（未設定なら null）。変更していなければサーバーの値を使う
export const useIcon = (userId: string, initial?: IconVersion) => {
  const version = useSyncExternalStore(
    subscribe,
    () => changed.get(userId),
    () => undefined
  );
  return version === undefined ? (initial ?? null) : version;
};
