"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiRefreshCw, FiUserPlus } from "react-icons/fi";
import { useNoriuchi } from "@/app/hooks/useNoriuchi";
import {
  formatDateKey,
  memberName,
  MEMBERS_MAX,
  NoriuchiMemberView,
  NoriuchiView,
} from "@/lib/noriuchi";
import ConfirmDialog from "../ui/ConfirmDialog";
import ErrorAlert from "./ErrorAlert";
import InviteCard from "./InviteCard";
import ManualMemberDialog from "./ManualMemberDialog";
import MemberItem from "./MemberItem";
import OwnPlays from "./OwnPlays";
import Settlement from "./Settlement";

export default function NoriuchiDetail({ initial }: { initial: NoriuchiView }) {
  const router = useRouter();
  const {
    view,
    error,
    isBusy,
    isGone,
    isRefreshing,
    reload,
    refresh,
    request,
    run,
  } = useNoriuchi(initial);
  const [editing, setEditing] = useState<NoriuchiMemberView | "new" | null>(null);
  const [removing, setRemoving] = useState<NoriuchiMemberView | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);
  const { members, isSettled, isOwner } = view;
  const canInvite = view.code !== null && members.length < MEMBERS_MAX;
  const me = members.find((m) => m.isMe);

  // 作成した人は削除、ほかの人は参加をやめる
  const handleLeave = async () => {
    const ok = isOwner
      ? await run("", "DELETE", {})
      : await run("", "POST", { action: "leave" });
    if (ok) router.replace("/noriuchi");
    else setIsLeaving(false);
  };

  if (isGone) {
    return (
      <div className="card card-pad space-y-3 text-center">
        <h1 className="card-title">このノリ打ちは開けません</h1>
        <p role="alert" className="text-sm text-slate-700">
          作成した人が削除したか、参加者から外れています。自分の遊技の記録は残っています。
        </p>
        <Link href="/noriuchi" className="btn btn-secondary">
          ノリ打ちの一覧へ
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-2 sm:space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="page-title">ノリ打ち</h1>
          <p className="text-sm text-slate-500">{formatDateKey(view.dateKey)}</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={isBusy || isRefreshing}
          onClick={() => void refresh()}
        >
          <FiRefreshCw
            className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            aria-hidden
          />
          {isRefreshing ? "更新中..." : "最新にする"}
        </button>
      </div>

      <ErrorAlert message={error} />
      <Settlement view={view} isBusy={isBusy} run={run} />
      {canInvite && <InviteCard code={view.code!} dateKey={view.dateKey} />}
      {me?.name === null && (
        <p className="px-1 text-xs text-slate-500">
          プレイヤー名が未設定のため、ほかの人には「名前未設定」と表示されます。
          <Link
            href="/mypage"
            className="font-semibold text-indigo-600 dark:text-indigo-400"
          >
            マイページで設定
          </Link>
        </p>
      )}

      <section className="card card-pad" aria-labelledby="members-title">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 id="members-title" className="card-title">
            参加者
          </h2>
          {canInvite && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setEditing("new")}
            >
              <FiUserPlus className="h-3.5 w-3.5" aria-hidden />
              手入力で追加
            </button>
          )}
        </div>
        <ul className="divide-y divide-slate-100">
          {members.map((member) => (
            <MemberItem
              key={member.id}
              member={member}
              onEdit={
                member.kind !== "user" && !isSettled
                  ? () => setEditing(member)
                  : null
              }
              onRemove={
                isOwner && member.kind === "user" && !member.isMe && !isSettled
                  ? () => setRemoving(member)
                  : null
              }
            />
          ))}
        </ul>
      </section>

      <OwnPlays view={view} reload={reload} />

      {(isOwner || !isSettled) && (
        <div className="pt-2 text-center">
          <button
            type="button"
            className="btn btn-ghost btn-sm text-rose-600"
            onClick={() => setIsLeaving(true)}
          >
            {isOwner ? "このノリ打ちを削除" : "参加をやめる"}
          </button>
        </div>
      )}

      {editing && (
        <ManualMemberDialog
          member={editing === "new" ? null : editing}
          isBusy={isBusy}
          onSave={(body) => request("/members", "PUT", body)}
          onRemove={async () => {
            if (editing === "new") return;
            await run("/members", "DELETE", { memberId: editing.id });
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
      )}
      {removing && (
        <ConfirmDialog
          title={`${memberName(removing)}さんを外しますか？`}
          text="この人の記録がノリ打ちから外れます。遊技の記録は残ります。招待コードを使えば、もう一度参加できます。"
          submitLabel="外す"
          isDanger
          isBusy={isBusy}
          onSubmit={async () => {
            await run("/members", "DELETE", { memberId: removing.id });
            setRemoving(null);
          }}
          onClose={() => setRemoving(null)}
        />
      )}
      {isLeaving && (
        <ConfirmDialog
          title={isOwner ? "このノリ打ちを削除しますか？" : "参加をやめますか？"}
          text={
            isOwner
              ? "全員の画面から消え、元に戻せません。精算済みなら、合計に反映した取り分も元に戻ります。それぞれの遊技の記録は残ります。"
              : "自分の記録がノリ打ちから外れます。遊技の記録は残ります。"
          }
          submitLabel={isOwner ? "削除する" : "参加をやめる"}
          isDanger
          isBusy={isBusy}
          onSubmit={() => void handleLeave()}
          onClose={() => setIsLeaving(false)}
        />
      )}
    </div>
  );
}
