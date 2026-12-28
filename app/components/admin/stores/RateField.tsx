import { RATE_MAX, RATE_MIN } from "@/lib/savedBalls";

type Props = {
  id: string;
  value: string;
  onChange: (value: string) => void;
};

// 換金率（100円あたりの玉数）の入力欄。追加と編集で共通
export default function RateField({ id, value, onChange }: Props) {
  return (
    <div>
      <label htmlFor={id} className="label">
        換金率（任意）
      </label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        step="0.01"
        min={RATE_MIN}
        max={RATE_MAX}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input tabular-nums"
        placeholder="例：28"
        aria-describedby={`${id}-help`}
      />
      <p id={`${id}-help`} className="mt-1.5 text-xs text-slate-500">
        100円と交換できる玉数。空欄にすると等価（25玉）とみなします。
      </p>
    </div>
  );
}
