type Result<T> = { data: T; error?: never } | { data?: never; error: string };

// API を呼び出し、応答か、画面に表示する失敗の理由を返す
export const send = async <T>(
  url: string,
  method = "GET",
  body?: unknown
): Promise<Result<T>> => {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => null);
  if (!res) return { error: "通信できませんでした。電波の良い場所でお試しください。" };
  // 未ログインだとログイン画面へ転送される
  if (res.redirected) return { error: "ログインが必要です。画面を開き直してください。" };
  const json = await res.json().catch(() => null);
  if (!res.ok || json === null) {
    return { error: json?.error ?? "処理に失敗しました。もう一度お試しください。" };
  }
  return { data: json };
};
