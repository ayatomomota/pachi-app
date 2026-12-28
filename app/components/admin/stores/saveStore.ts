import { NO_PERMISSION_MESSAGE } from "@/lib/permissions";
import { parseStoreName } from "@/lib/store";
import { Store } from "@/types";

type Result =
  | { store: Store; error?: never }
  | { store?: never; error: string };

// 店舗を保存する。id があれば更新、なければ追加
export const saveStore = async (input: {
  id?: string;
  name: string;
}): Promise<Result> => {
  const { name, error } = parseStoreName(input.name);
  if (error !== undefined) return { error };

  const res = await fetch("/api/stores", {
    method: input.id ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: input.id, name }),
  }).catch(() => null);
  // 未ログインだとログイン画面へ転送されるため、転送された応答は成功とみなさない
  if (res?.ok && !res.redirected) return { store: await res.json() };
  if (res?.status === 403) return { error: NO_PERMISSION_MESSAGE };
  return {
    error:
      res && [400, 404, 409].includes(res.status)
        ? await res.text()
        : "保存に失敗しました。もう一度お試しください。",
  };
};
