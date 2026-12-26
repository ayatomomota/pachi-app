import React from "react";

type LabelRowProps = {
  label: string;
  icon?: React.ReactNode;
  inline?: boolean; // 見出しを入力欄の左に置いて、高さを抑える
  children: React.ReactNode;
};

export default function RotationLabel({
  label,
  icon,
  inline = false,
  children,
}: LabelRowProps) {
  return (
    <div className={inline ? "flex items-center gap-2" : "flex flex-col"}>
      <label
        className={`label flex items-center gap-1.5 ${
          inline ? "mb-0 w-9 shrink-0 tracking-normal" : ""
        }`}
      >
        {icon}
        {label}
      </label>
      {inline ? <div className="min-w-0 flex-1">{children}</div> : children}
    </div>
  );
}
