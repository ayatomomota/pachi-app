import type { Permission } from "@prisma/client";

// 一般ユーザーに個別に付けられる権限。管理者は、付けなくてもすべての操作ができる
// （ユーザー管理は、自分の権限を増やせてしまうため管理者だけに限り、ここには含めない）
export const PERMISSIONS: { key: Permission; label: string }[] = [
  { key: "MACHINE_CREATE", label: "遊技台の追加" },
  { key: "MACHINE_EDIT", label: "遊技台の編集" },
  { key: "MACHINE_DELETE", label: "遊技台の削除" },
  { key: "STORE_CREATE", label: "店舗の追加" },
  { key: "STORE_EDIT", label: "店舗の編集" },
  { key: "STORE_DELETE", label: "店舗の削除" },
];

export const ALL_PERMISSIONS = PERMISSIONS.map((p) => p.key);
// 新規登録したユーザーに最初から付ける権限（登録時は DB の初期値が使われるので、schema.prisma とそろえる）
export const DEFAULT_PERMISSIONS: Permission[] = [
  "MACHINE_CREATE",
  "STORE_CREATE",
];

export const MACHINE_PERMISSIONS: Permission[] = [
  "MACHINE_CREATE",
  "MACHINE_EDIT",
  "MACHINE_DELETE",
];
export const STORE_PERMISSIONS: Permission[] = [
  "STORE_CREATE",
  "STORE_EDIT",
  "STORE_DELETE",
];

export const NO_PERMISSION_MESSAGE =
  "この操作の権限がありません。管理者に確認してください。";

// 外部から受け取った値を検証する。重複は除き、不正な値が 1 つでもあれば null
export const parsePermissions = (input: unknown): Permission[] | null => {
  if (!Array.isArray(input)) return null;
  if (!input.every((v) => ALL_PERMISSIONS.includes(v))) return null;
  return ALL_PERMISSIONS.filter((key) => input.includes(key));
};
