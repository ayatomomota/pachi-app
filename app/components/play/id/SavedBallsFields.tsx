import type { BalanceField, BalanceState } from "@/app/hooks/useBalance";
import { ballsToYen, formatRate } from "@/lib/savedBalls";
import type { Store } from "@/types";
import BalanceInput from "./BalanceInput";

type Props = {
  balance: BalanceState;
  store: Store | null; // 選択中の店舗
  remaining: number; // その店舗の残高（この記録の分を含む）
  isLocked: boolean;
};

const FIELDS: { key: BalanceField; label: string }[] = [
  { key: "savedUsed", label: "使った" },
  { key: "savedAdded", label: "預けた" },
];

// 使った貯玉と預けた玉の入力。円に直して、投資と回収に加える
export default function SavedBallsFields({
  balance,
  store,
  remaining,
  isLocked,
}: Props) {
  const { savedUsed, savedAdded, rate } = balance;
  const yen = (balls: number | null) =>
    `${ballsToYen(balls ?? 0, rate).toLocaleString("ja-JP")}円`;
  const hasValue = !!savedUsed || !!savedAdded;

  return (
    <div className="mt-2 rounded-xl bg-slate-50 p-2 sm:mt-3 sm:p-3">
      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
        <h3 className="font-semibold text-slate-700">貯玉（玉）</h3>
        {store && (
          <p className="text-slate-500">
            残高{" "}
            <span
              className={`font-semibold tabular-nums ${
                remaining < 0 ? "text-rose-600" : "text-slate-700"
              }`}
            >
              {remaining.toLocaleString("ja-JP")}玉
            </span>
          </p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {FIELDS.map(({ key, label }) => (
          <BalanceInput
            key={key}
            field={key}
            label={label}
            placeholder="例：2,500"
            balance={balance}
            disabled={isLocked || (!store && !hasValue)}
          />
        ))}
      </div>
      <p className="mt-1.5 text-xs text-slate-500">
        {!store
          ? "店舗を選ぶと、貯玉を入力できます。"
          : hasValue
            ? `${formatRate(rate)}で計算し、投資に${yen(savedUsed)}、回収に${yen(savedAdded)}を加えています。`
            : "投資と回収には現金の分だけを入力してください。貯玉は円に直して収支に加えます。"}
        {store && hasValue && !isLocked && store.exchangeRate !== rate && (
          <button
            type="button"
            className="ml-1 font-semibold text-indigo-600 underline dark:text-indigo-400"
            onClick={() => balance.applyRate(store.exchangeRate)}
          >
            今の換金率（{formatRate(store.exchangeRate)}）で計算し直す
          </button>
        )}
      </p>
    </div>
  );
}
