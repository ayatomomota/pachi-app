import { whenPlayCreated } from "../playCreation";
import { clearPlayEdits, PlayEdit, setPlayEdit } from "../playEdits";

// 遊技の項目を保存し、成功したかどうかを返す
export const savePlayFields = async (
  playId: string,
  fields: PlayEdit
): Promise<boolean> => {
  await whenPlayCreated(playId);
  const res = await fetch(`/api/play/${playId}`, {
    method: "PUT",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    // machine と store は一覧の表示用なので送らない
    body: JSON.stringify({ ...fields, machine: undefined, store: undefined }),
  }).catch(() => null);
  // 未ログインだとログイン画面へ転送されるため、転送された応答は成功とみなさない
  return !!res?.ok && !res.redirected;
};

// 遊技の項目を保存し、一覧にもすぐに反映する（保存に失敗したら一覧の表示を戻す）
export const updatePlayFields = async (
  playId: string,
  fields: PlayEdit
) => {
  setPlayEdit(playId, fields);
  if (await savePlayFields(playId, fields)) return;
  console.error("遊技の更新に失敗しました");
  clearPlayEdits([playId], Object.keys(fields));
};
