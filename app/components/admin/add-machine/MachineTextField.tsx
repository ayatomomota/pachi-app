type Props = {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

// 型式名と、検索用の読み仮名・略称の入力欄。追加と編集で共通
export default function MachineTextField({ label, id, value, onChange, placeholder }: Props) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}（任意）
      </label>
      <input
        id={id}
        type="text"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input"
        placeholder={placeholder}
      />
    </div>
  );
}
