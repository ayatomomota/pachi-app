import { useState } from "react";
import { Money, parseYen } from "@/lib/balance";
import { usePlayAutosave } from "./usePlayAutosave";

type Field = keyof Money;

const toText = (value: number | null) => value?.toLocaleString("ja-JP") ?? "";

// 投資と回収の入力と自動保存を管理するフック
export const useBalance = (
  playId: string,
  { investment, payout }: Money
) => {
  const { initial, status, update, cancel, flush } = usePlayAutosave<Money>(
    playId,
    { investment, payout }
  );
  const [texts, setTexts] = useState({
    investment: toText(initial.investment),
    payout: toText(initial.payout),
  });

  const parsed = {
    investment: parseYen(texts.investment),
    payout: parseYen(texts.payout),
  };

  const change = (field: Field, text: string) => {
    setTexts((prev) => ({ ...prev, [field]: text }));
    const { value, error } = parseYen(text);
    if (error !== undefined) return cancel();
    update({ [field]: value });
  };

  // 計算した金額を入力し、すぐに保存する
  const fill = (field: Field, value: number) => {
    setTexts((prev) => ({ ...prev, [field]: toText(value) }));
    update({ [field]: value });
    void flush();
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
    fill,
    blur,
    retry: flush,
  };
};
