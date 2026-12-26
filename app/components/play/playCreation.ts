// 新しい遊技記録は、画面を先に表示して裏で作成する。
// 作成が終わる前に行われた編集は、ここで完了を待ってから送信する。

type Creation = {
  created: Promise<void>; // 作成に成功すると完了する（失敗中は再試行の成功まで待つ）
  attempt: () => Promise<boolean>;
};

const creations = new Map<string, Creation>();

// ブラウザ側で決める ID（HTTP でも動くよう randomUUID は使わない）
export const newPlayId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");

// 遊技記録を作成する。失敗したら false を返し、同じ ID でもう一度呼ぶと再試行する
export const createPlay = (
  id: string,
  storeId: string | null
): Promise<boolean> => {
  let creation = creations.get(id);
  if (!creation) {
    let done = () => {};
    const created = new Promise<void>((resolve) => (done = resolve));
    const attempt = async () => {
      const res = await fetch("/api/plays", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, storeId }),
      }).catch(() => null);
      // 未ログインだとログイン画面へ転送されるため、転送された応答は成功とみなさない
      if (!res?.ok || res.redirected) return false;
      creations.delete(id);
      done();
      return true;
    };
    creation = { created, attempt };
    creations.set(id, creation);
  }
  return creation.attempt();
};

// 作成中なら完了を待つ（作成済みの記録ならすぐに完了する）
export const whenPlayCreated = (id: string): Promise<void> =>
  creations.get(id)?.created ?? Promise.resolve();
