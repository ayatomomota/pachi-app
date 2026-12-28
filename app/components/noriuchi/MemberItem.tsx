import { FiEdit2, FiUserMinus } from "react-icons/fi";
import { formatSigned } from "@/lib/balance";
import { memberName, NoriuchiMemberView } from "@/lib/noriuchi";
import { formatSavedPart } from "@/lib/savedBalls";
import PlayFacts from "./PlayFacts";

type Props = {
  member: NoriuchiMemberView;
  onEdit: (() => void) | null; // 手入力の参加者を編集できるとき
  onRemove: (() => void) | null; // アプリのユーザーを外せるとき
};

// 参加者 1 人の投資・回収・収支と、含めた記録
export default function MemberItem({ member, onEdit, onRemove }: Props) {
  const { investment, payout, balance, pending, plays, kind } = member;

  return (
    <li className="py-2.5 first:pt-0 last:pb-0">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
            <span className="truncate">{memberName(member)}</span>
            {member.isMe && (
              <span className="badge shrink-0 bg-indigo-50 text-indigo-700">
                自分
              </span>
            )}
            {kind === "manual" && (
              <span className="badge shrink-0 bg-slate-100 text-slate-600">
                手入力
              </span>
            )}
          </p>
          <p className="text-xs tabular-nums text-slate-500">
            投資 {investment.toLocaleString("ja-JP")}・回収{" "}
            {payout.toLocaleString("ja-JP")}
          </p>
          {member.saved && (
            <p className="text-xs tabular-nums text-slate-500">
              {formatSavedPart(member.saved)}
            </p>
          )}
          {pending > 0 && (
            <p className="text-xs font-medium text-rose-600">
              {kind === "user"
                ? `投資か回収が未入力の記録 ${pending}件`
                : "投資か回収が未入力"}
            </p>
          )}
        </div>
        <p
          className={`shrink-0 font-bold tabular-nums ${
            balance < 0 ? "text-rose-600" : "text-slate-900"
          }`}
        >
          {formatSigned(balance)}
          <span className="ml-0.5 text-xs font-medium text-slate-500">円</span>
        </p>
        {onEdit && (
          <button
            type="button"
            className="btn btn-ghost btn-icon shrink-0"
            aria-label={`${memberName(member)}を編集`}
            onClick={onEdit}
          >
            <FiEdit2 className="h-4 w-4" />
          </button>
        )}
        {onRemove && (
          <button
            type="button"
            className="btn btn-ghost btn-icon shrink-0 hover:bg-rose-50 hover:text-rose-600"
            aria-label={`${memberName(member)}を外す`}
            onClick={onRemove}
          >
            <FiUserMinus className="h-4 w-4" />
          </button>
        )}
      </div>
      {plays.length > 0 && (
        <details className="mt-1">
          <summary className="cursor-pointer py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400">
            記録 {plays.length}件
          </summary>
          <ul className="space-y-2 border-l-2 border-slate-100 pl-3 pt-1">
            {plays.map((play) => (
              <li key={play.id}>
                <PlayFacts play={play} />
              </li>
            ))}
          </ul>
        </details>
      )}
    </li>
  );
}
