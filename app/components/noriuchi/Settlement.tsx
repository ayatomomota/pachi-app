"use client";
import { useState } from "react";
import { FiArrowRight, FiCheck, FiRotateCcw, FiShare } from "react-icons/fi";
import { formatSigned } from "@/lib/balance";
import { buildResultText, memberName, NoriuchiView } from "@/lib/noriuchi";
import ConfirmDialog from "../ui/ConfirmDialog";
import { shareText } from "./shareText";

type Props = {
  view: NoriuchiView;
  isBusy: boolean;
  run: (path: string, method: string, body: unknown) => Promise<boolean>;
};

// 合計と取り分、誰が誰にいくら渡すかを表示し、精算する
export default function Settlement({ view, isBusy, run }: Props) {
  // 確認している間に内容が変わっても、見ていた内容で精算するか判断できるよう版を持つ
  const [confirming, setConfirming] = useState<string | null>(null);
  const [shareMessage, setShareMessage] = useState<string | null>(null);
  const { balance, members, transfers, isSettled } = view;
  const nameOf = new Map(members.map((m) => [m.id, memberName(m)]));
  const share = members.find((m) => m.isMe)?.share ?? 0;
  const blocked =
    members.length < 2
      ? "ほかの参加者を招待するか、手入力で追加してください。"
      : members.some((m) => m.pending > m.empty)
        ? "投資と回収の片方だけを入力した記録と、手入力の参加者の金額がそろうと、精算できます。"
        : null;
  // 投資も回収も空の記録（外して精算する）。例: 「たろう 2件、はなこ 1件」
  const emptyText = members
    .filter((m) => m.empty > 0)
    .map((m) => `${memberName(m)} ${m.empty}件`)
    .join("、");

  const submit = async (action: "settle" | "reopen") => {
    await run("", "POST", {
      action,
      version: confirming,
      skipEmpty: emptyText !== "",
    });
    setConfirming(null);
  };

  const handleShare = async () => {
    setShareMessage(null);
    setShareMessage(
      await shareText(buildResultText(view), {
        copied: "結果の文章をコピーしました。",
        failed: "共有できませんでした。",
      })
    );
  };

  return (
    <section className="card card-pad" aria-labelledby="settlement-title">
      <h2 id="settlement-title" className="sr-only">
        精算
      </h2>
      <dl className="flex flex-wrap justify-between gap-x-4 gap-y-1">
        {[
          { label: `合計（${members.length}人）`, value: balance },
          { label: "自分の取り分", value: share },
        ].map(({ label, value }) => (
          <div key={label}>
            <dt className="text-xs font-medium text-slate-500">{label}</dt>
            <dd
              className={`text-2xl font-bold tabular-nums ${
                value < 0 ? "text-rose-600" : "text-slate-900"
              }`}
            >
              {formatSigned(value)}
              <span className="ml-1 text-sm font-medium text-slate-500">円</span>
            </dd>
          </div>
        ))}
      </dl>

      {members.length > 1 && (
        <div className="mt-2 border-t border-slate-100 pt-2">
          <h3 className="text-xs font-medium text-slate-500">
            {isSettled ? "お金の受け渡し" : "いま精算した場合の受け渡し"}
          </h3>
          {transfers.length === 0 ? (
            <p className="mt-1 text-sm text-slate-700">受け渡しはありません。</p>
          ) : (
            <ul className="mt-1 space-y-1">
              {transfers.map(({ from, to, amount }) => (
                <li
                  key={`${from}-${to}`}
                  className="flex items-center gap-1.5 text-sm text-slate-900"
                >
                  <span className="truncate">{nameOf.get(from)}</span>
                  <FiArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-label="から" />
                  <span className="truncate">{nameOf.get(to)}</span>
                  <span className="ml-auto shrink-0 font-bold tabular-nums">
                    {amount.toLocaleString("ja-JP")}円
                  </span>
                </li>
              ))}
            </ul>
          )}
          {members.some((m) => m.saved) && (
            <p className="mt-1.5 text-xs text-slate-500">
              貯玉は、円に直して本人の投資と回収に含めています。受け渡しは、上の金額を現金で行ってください。
            </p>
          )}
        </div>
      )}

      <div className="mt-3">
        {isSettled ? (
          <>
            <button
              type="button"
              className="btn btn-primary mb-3 w-full"
              onClick={() => void handleShare()}
            >
              <FiShare className="h-4 w-4" aria-hidden />
              結果を送る
            </button>
            <p role="status" className="mb-2 text-xs text-slate-500 empty:hidden">
              {shareMessage}
            </p>
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-1 text-sm font-semibold text-emerald-600">
                <FiCheck className="h-4 w-4" aria-hidden />
                精算済み
              </p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={isBusy}
                onClick={() => setConfirming(view.version)}
              >
                <FiRotateCcw className="h-3.5 w-3.5" aria-hidden />
                精算を取り消す
              </button>
            </div>
          </>
        ) : (
          <>
            {(blocked || emptyText) && (
              <p className="mb-2 text-xs text-slate-500">
                {blocked ?? `収支が空の記録（${emptyText}）は、外して精算します。`}
              </p>
            )}
            <button
              type="button"
              className="btn btn-primary w-full"
              disabled={blocked !== null || isBusy}
              onClick={() => setConfirming(view.version)}
            >
              精算済みにする
            </button>
          </>
        )}
      </div>

      {confirming !== null &&
        (isSettled ? (
          <ConfirmDialog
            title="精算を取り消しますか？"
            text="金額と参加者を変えられるようになります。もう一度精算するまで、全員の合計はノリ打ちをしていない金額に戻ります。"
            submitLabel="取り消す"
            isBusy={isBusy}
            onSubmit={() => void submit("reopen")}
            onClose={() => setConfirming(null)}
          />
        ) : (
          <ConfirmDialog
            title="精算済みにしますか？"
            text={`${
              emptyText &&
              `収支が空の記録（${emptyText}）を外して精算します。入力し忘れがないか確かめてください。`
            }金額を確定し、含めた記録の投資・回収・日付を変えられないようにします。参加者それぞれの遊技履歴とマイページの合計に、取り分が反映されます。あとから取り消せます。`}
            submitLabel="精算済みにする"
            isBusy={isBusy}
            onSubmit={() => void submit("settle")}
            onClose={() => setConfirming(null)}
          />
        ))}
    </section>
  );
}
