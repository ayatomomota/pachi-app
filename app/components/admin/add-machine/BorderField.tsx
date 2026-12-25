import { BORDER_MAX } from "@/lib/machine";

type Props = {
  id: string;
  value: string;
  onChange: (value: string) => void;
};

// ボーダー（1,000円あたりの回転数）の入力欄。追加と編集で共通
export default function BorderField({ id, value, onChange }: Props) {
  return (
    <div>
      <label htmlFor={id} className="label">
        ボーダー（任意）
      </label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        step="0.01"
        min="0.01"
        max={BORDER_MAX}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input tabular-nums"
        placeholder="例：18.5"
        aria-describedby={`${id}-help`}
      />
      <p id={`${id}-help`} className="mt-1.5 text-xs text-slate-500">
        1,000円あたりの回転数。空欄にすると判定を表示しません。
      </p>
    </div>
  );
}
