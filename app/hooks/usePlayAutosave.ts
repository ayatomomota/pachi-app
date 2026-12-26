import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { savePlayFields } from "../components/play/id/rotationActions";
import {
  clearPlayEdits,
  getPlayEdits,
  isSameEdit,
  PlayEdit,
  setPlayEdit,
} from "../components/play/playEdits";

export type SaveStatus = "idle" | "saving" | "saved" | "failed";

const SAVE_DELAY_MS = 800; // 入力が止まってから保存するまでの時間

// 遊技の項目を自動で保存するフック。serverValues に渡した項目だけを扱う
export const usePlayAutosave = <T extends PlayEdit>(
  playId: string,
  serverValues: T
) => {
  const router = useRouter();
  // 直前の入力がまだサーバーから届いていなければ、そちらを使う
  const [initial] = useState<T>(() => {
    const edit = getPlayEdits().get(playId) ?? {};
    return Object.fromEntries(
      Object.entries({ ...serverValues, ...edit }).filter(
        ([key]) => key in serverValues
      )
    ) as T;
  });
  const [status, setStatus] = useState<SaveStatus>("idle");

  const saved = useRef<T>(initial);
  const wanted = useRef<T>(initial);
  const isRunning = useRef(false);
  const hasChanged = useRef(false);
  const isMounted = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // 保存は 1 件ずつ行い、保存中に変わった分は続けて保存する（順番の入れ替わりを防ぐ）
  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    if (isRunning.current) return;
    isRunning.current = true;
    let ok = true;
    while (ok && !isSameEdit(wanted.current, saved.current)) {
      setStatus("saving");
      const target = wanted.current;
      ok = await savePlayFields(playId, target);
      if (ok) {
        saved.current = target;
        hasChanged.current = true;
        setStatus("saved");
      } else {
        setStatus("failed");
      }
    }
    isRunning.current = false;
    // 画面を離れたあとに失敗した場合は、保存されていない値を一覧に残さない
    if (!isMounted.current && !ok) {
      clearPlayEdits([playId], Object.keys(wanted.current));
    }
    // 画面を離れたあとに保存が終わったら、移動先の一覧などを最新の内容にする
    if (!isMounted.current && hasChanged.current) {
      hasChanged.current = false;
      router.refresh();
    }
  }, [playId, router]);

  // アプリの切り替えや画面の移動で、保存前の入力を失わないようにする
  useEffect(() => {
    isMounted.current = true;
    const onHide = () => {
      if (document.visibilityState === "hidden") void flush();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      isMounted.current = false;
      void flush();
    };
  }, [flush]);

  // 入力の途中。まだ正しくない値の間は、直前の保存の予定だけを取り消す
  const cancel = () => clearTimeout(timer.current);

  // 値を変える。入力が止まると保存する
  const update = (values: Partial<T>) => {
    cancel();
    wanted.current = { ...wanted.current, ...values };
    setPlayEdit(playId, wanted.current);
    timer.current = setTimeout(flush, SAVE_DELAY_MS);
  };

  return { initial, status, update, cancel, flush };
};
