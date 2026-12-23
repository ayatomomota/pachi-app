import React from "react";

type LabelRowProps = {
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
};

export default function RotationLabel({
  label,
  icon,
  children,
}: LabelRowProps) {
  return (
    <div className="flex flex-col">
      <label className="label flex items-center gap-1.5">
        {icon}
        {label}
      </label>
      {children}
    </div>
  );
}
