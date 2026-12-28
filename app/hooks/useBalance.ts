import { useState } from "react";
import { Money, parseYen } from "@/lib/balance";
import { ballsToYen, parseBalls } from "@/lib/savedBalls";
import type { Play } from "@/types";
import { usePlayAutosave } from "./usePlayAutosave";

// 保存する値。investment と payout は、貯玉を円に直した分を含む合計
type Values = Pick<
  Play,
  "investment" | "payout" | "savedUsed" | "savedAdded" | "ballRate"
>;

// 入力欄の内容。investment と payout は現金の分だけ
export type BalanceTexts = Record<Exclude<keyof Values, "ballRate">, string>;
export type BalanceField = keyof BalanceTexts;

const toText = (value: number | null) => value?.toLocaleString("ja-JP") ?? "";

// 貯玉で足した分を合計から引き、現金の分に戻す
const cashOf = (total: number | null, balls: number | null, rate: number | null) =>
  total === null ? null : Math.max(0, total - ballsToYen(balls ?? 0, rate));

const parseTexts = (texts: BalanceTexts) => ({
  investment: parseYen(texts.investment),
  payout: parseYen(texts.payout),
  savedUsed: parseBalls(texts.savedUsed),
  savedAdded: parseBalls(texts.savedAdded),
});

// 入力欄の内容から保存する値を計算する。貯玉だけなら、現金は 0 円とみなす
const toValues = (texts: BalanceTexts, rate: number | null): Values => {
  const { investment, payout, savedUsed, savedAdded } = parseTexts(texts);
  const total = (cash: number | null = null, balls: number | null = null) =>
    balls ? (cash ?? 0) + ballsToYen(balls, rate) : cash;
  return {
    investment: total(investment.value, savedUsed.value),
    payout: total(payout.value, savedAdded.value),
    savedUsed: savedUsed.value ?? null,
    savedAdded: savedAdded.value ?? null,
    ballRate: rate,
  };
};

const hasSaved = (texts: BalanceTexts) => {
  const { savedUsed, savedAdded } = parseTexts(texts);
  return !!savedUsed.value || !!savedAdded.value;
};

// 投資と回収、貯玉の入力と自動保存を管理するフック。storeRate は選択中の店舗の換金率
export const useBalance = (
  playId: string,
  { investment, payout, savedUsed, savedAdded, ballRate }: Values,
  storeRate: number | null
) => {
  const { initial, status, update, cancel, flush } = usePlayAutosave<Values>(
    playId,
    { investment, payout, savedUsed, savedAdded, ballRate }
  );
  const [texts, setTexts] = useState<BalanceTexts>({
    investment: toText(cashOf(initial.investment, initial.savedUsed, initial.ballRate)),
    payout: toText(cashOf(initial.payout, initial.savedAdded, initial.ballRate)),
    savedUsed: toText(initial.savedUsed),
    savedAdded: toText(initial.savedAdded),
  });
  // 円に直すときに使う換金率。あとで店舗の換金率が変わっても、入力済みの貯玉には前の値を使う
  const [usedRate, setUsedRate] = useState(initial.ballRate);
  const rate = hasSaved(texts) ? usedRate : storeRate;

  const parsed = parseTexts(texts);
  const values = toValues(texts, rate);

  const apply = (next: BalanceTexts, nextRate: number | null) => {
    setTexts(next);
    setUsedRate(nextRate);
    if (Object.values(parseTexts(next)).some((p) => p.error !== undefined)) {
      return cancel();
    }
    update(toValues(next, hasSaved(next) ? nextRate : null));
  };

  const change = (field: BalanceField, text: string) =>
    apply({ ...texts, [field]: text }, rate);

  // 計算した値を入力し、すぐに保存する
  const fill = (items: Partial<Record<BalanceField, number>>) => {
    const filled = Object.entries(items).map(([key, v]) => [key, toText(v)]);
    apply({ ...texts, ...Object.fromEntries(filled) }, rate);
    void flush();
  };

  // 入力済みの貯玉を、別の換金率で計算し直す（店舗を変えたとき）
  const applyRate = (next: number | null) => {
    if (!hasSaved(texts) || next === usedRate) return;
    apply(texts, next);
    void flush();
  };

  // 入力欄を離れたら桁区切りにそろえ、すぐに保存する
  const blur = (field: BalanceField) => {
    const { value } = parsed[field];
    if (value !== undefined) {
      setTexts((prev) => ({ ...prev, [field]: toText(value) }));
    }
    void flush();
  };

  const money: Money = values;
  return {
    texts,
    errors: {
      investment: parsed.investment.error,
      payout: parsed.payout.error,
      savedUsed: parsed.savedUsed.error,
      savedAdded: parsed.savedAdded.error,
    },
    money, // 貯玉を含む合計
    cash: parsed.investment.value ?? null, // 現金の投資
    savedUsed: values.savedUsed,
    savedAdded: values.savedAdded,
    rate,
    status,
    change,
    fill,
    applyRate,
    blur,
    retry: flush,
  };
};

export type BalanceState = ReturnType<typeof useBalance>;
