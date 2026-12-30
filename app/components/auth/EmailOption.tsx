import React from "react";
import { FiChevronDown } from "react-icons/fi";

type Props = {
  label: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
};

// Google を使わない人向けの、メールアドレスでのログイン・新規登録。
// Google を優先してもらうため、ふだんは閉じておく
export default function EmailOption({
  label,
  defaultOpen = false,
  children,
}: Props) {
  return (
    <details open={defaultOpen} className="group border-t border-slate-100 pt-2">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center gap-1 text-xs text-slate-500 hover:text-slate-700 [&::-webkit-details-marker]:hidden">
        {label}
        <FiChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="pt-3">{children}</div>
    </details>
  );
}
