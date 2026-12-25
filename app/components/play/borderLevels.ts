import type { BorderResult } from "@/lib/machine";

// ボーダーとの比較結果の表示（色だけに頼らず、必ず文言か符号と一緒に使う）
export const BORDER_LEVELS: Record<
  BorderResult["level"],
  {
    label: string;
    badge: string; // 一覧用
    panel: string; // 平均回転数のパネル用（背景が濃いので、テーマによらず同じ配色にする）
  }
> = {
  above: {
    label: "ボーダー以上",
    badge: "bg-emerald-50 text-emerald-700",
    panel: "bg-[#ecfdf5] text-[#065f46]",
  },
  even: {
    label: "ボーダー付近",
    badge: "bg-slate-100 text-slate-700",
    panel: "bg-[#f1f5f9] text-[#334155]",
  },
  below: {
    label: "ボーダー未満",
    badge: "bg-rose-50 text-rose-700",
    panel: "bg-[#fff1f2] text-[#9f1239]",
  },
};
