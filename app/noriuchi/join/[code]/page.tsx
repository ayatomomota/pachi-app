import type { Metadata } from "next";
import { redirect } from "next/navigation";
import BackLink from "@/app/components/common/BackLink";
import JoinButton from "@/app/components/noriuchi/JoinButton";
import { requireUser } from "@/lib/auth";
import { formatDateKey, parseCode } from "@/lib/noriuchi";
import { findInvite } from "@/lib/noriuchiData";

export const metadata: Metadata = {
  title: "ノリ打ちへの招待 | パチンコ記録",
  referrer: "no-referrer", // 招待コードを含む URL を外部に伝えない
};

type Props = { params: Promise<{ code: string }> };

// 招待リンクを開いた画面
export default async function JoinPage({ params }: Props) {
  const [{ code: rawCode }, user] = await Promise.all([params, requireUser()]);
  const code = parseCode(rawCode);
  const invite = code && (await findInvite(code, user.id));
  if (invite && invite.isMember) redirect(`/noriuchi/${invite.id}`);

  return (
    <div className="page animate-fade-in max-w-md">
      <BackLink href="/noriuchi">ノリ打ちの一覧</BackLink>
      <h1 className="page-title mb-3">ノリ打ちへの招待</h1>
      <div className="card space-y-4 p-4 sm:p-6">
        {invite ? (
          <>
            <div>
              <p className="text-sm text-slate-700">
                {invite.ownerName ?? "名前未設定のユーザー"}
                さんのノリ打ちに招待されています。
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {formatDateKey(invite.dateKey)}
              </p>
              <p className="text-sm text-slate-500">
                参加者 {invite.memberCount}人
              </p>
            </div>
            <ul className="list-disc space-y-1 pl-5 text-xs text-slate-500">
              <li>参加した全員の収支を合計し、均等に分けます。</li>
              <li>
                {invite.day === "past"
                  ? "この日の自分の記録は、参加したあとに、含めるものを選びます。"
                  : "参加後に作成したこの日の記録は、自動で含まれます（1 件ずつ外せます）。"}
              </li>
              <li>
                含めた記録の台、回転数、収支と、プレイヤー名が、ほかの参加者に見えます。
              </li>
            </ul>
            <JoinButton code={code!} />
          </>
        ) : (
          <p className="text-sm text-slate-700">
            この招待は使えません。精算済みか、リンクが間違っている可能性があります。
          </p>
        )}
      </div>
    </div>
  );
}
