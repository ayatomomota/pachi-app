import type { RecordSource } from "@prisma/client";

export const SOURCES: {
  value: RecordSource;
  label: string;
  mark: string; // 記録一覧に付ける印（現金は付けない）
}[] = [
  { value: "CASH", label: "現金", mark: "" },
  { value: "BALLS", label: "持ち玉", mark: "持" },
  { value: "SAVED", label: "貯玉", mark: "貯" },
];

type Props = {
  value: RecordSource;
  onChange: (value: RecordSource) => void;
};

// 何で打った分を追加するか。選んだものは、次の追加にも引き継ぐ
export default function SourceToggle({ value, onChange }: Props) {
  return (
    <div
      role="radiogroup"
      aria-label="何で打ったか"
      className="grid grid-cols-[1fr_1.3fr_1fr] rounded-lg bg-slate-100 p-0.5"
    >
      {SOURCES.map((source) => {
        const isSelected = source.value === value;
        return (
          <button
            key={source.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(source.value)}
            className={`whitespace-nowrap rounded-md py-1.5 text-xs font-semibold transition-colors ${
              isSelected
                ? "bg-surface text-indigo-700 shadow-sm"
                : "text-slate-500"
            }`}
          >
            {source.label}
          </button>
        );
      })}
    </div>
  );
}
