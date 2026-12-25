import { Play } from "@/types";
import { whenPlayCreated } from "../playCreation";

export const updatePlayField = async (
  playId: string,
  fields: Partial<Play>
) => {
  try {
    await whenPlayCreated(playId);
    const res = await fetch(`/api/play/${playId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fields),
    });
    const updated = res.json();
    return updated;
  } catch (err) {
    console.error("Playの更新に失敗しました", err);
    throw err;
  }
};

// 遊戯の項目を保存し、成功したかどうかを返す
export const savePlayFields = async (
  playId: string,
  fields: Partial<Play>
): Promise<boolean> => {
  await whenPlayCreated(playId);
  const res = await fetch(`/api/play/${playId}`, {
    method: "PUT",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(fields),
  }).catch(() => null);
  // 未ログインだとログイン画面へ転送されるため、転送された応答は成功とみなさない
  return !!res?.ok && !res.redirected;
};
