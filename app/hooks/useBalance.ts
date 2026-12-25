import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Money, parseYen } from "@/lib/balance";
import { savePlayFields } from "../components/play/id/rotationActions";
import {
  clearMoneyEdits,
  getMoneyEdits,
  isSameMoney,
  setMoneyEdit,
} from "../components/play/moneyEdits";

type Field = keyof Money;
type SaveStatus = "idle" | "saving" | "saved" | "failed";

const SAVE_DELAY_MS = 800; // 入力が止まってから保存するまでの時間

const toText = (value: number | null) => value?.toLocaleString("ja-JP") ?? "";

// 投資と回収の入力と自動保存を管理するフック
export const useBalance = (playId: string, serverMoney: Money) => {
  const router = useRouter();
  // 直前の入力がまだサーバーから届いていなければ、そちらを使う
  const [initial] = useState(() => getMoneyEdits().get(playId) ?? serverMoney);
  const [texts, setTexts] = useState({
    investment: toText(initial.investment),
    payout: toText(initial.payout),
  });
  const [status, setStatus] = useState<SaveStatus>("idle");

  const saved = useRef<Money>({
    investment: initial.investment,
    payout: initial.payout,
  });
  const wanted = useRef<Money>({
    investment: initial.investment,
    payout: initial.payout,
  });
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
    while (ok && !isSameMoney(wanted.current, saved.current)) {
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
    if (!isMounted.current && !ok) clearMoneyEdits([playId]);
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

  const parsed = {
    investment: parseYen(texts.investment),
    payout: parseYen(texts.payout),
  };

  const change = (field: Field, text: string) => {
    setTexts((prev) => ({ ...prev, [field]: text }));
    clearTimeout(timer.current);
    const { value, error } = parseYen(text);
    if (error !== undefined) return;
    wanted.current = { ...wanted.current, [field]: value };
    setMoneyEdit(playId, wanted.current);
    timer.current = setTimeout(flush, SAVE_DELAY_MS);
  };

  // 入力欄を離れたら桁区切りにそろえ、すぐに保存する
  const blur = (field: Field) => {
    const { value } = parsed[field];
    if (value !== undefined) {
      setTexts((prev) => ({ ...prev, [field]: toText(value) }));
    }
    void flush();
  };

  return {
    texts,
    errors: {
      investment: parsed.investment.error,
      payout: parsed.payout.error,
    },
    money: {
      investment: parsed.investment.value ?? null,
      payout: parsed.payout.value ?? null,
    },
    status,
    change,
    blur,
    retry: flush,
  };
};
