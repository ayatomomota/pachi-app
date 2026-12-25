import { balanceOf, formatSigned, isPending, Money } from "@/lib/balance";

// 収支のバッジ。両方とも未入力なら何も表示しない
export default function BalanceBadge({ money }: { money: Money }) {
  const balance = balanceOf(money);
  if (balance === null) {
    return isPending(money) ? (
      <span className="badge bg-slate-100 text-slate-600">収支 未確定</span>
    ) : null;
  }
  return (
    <span
      className={`badge tabular-nums ${
        balance < 0 ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-700"
      }`}
    >
      <span className="sr-only">収支</span>
      {formatSigned(balance)}円
    </span>
  );
}
