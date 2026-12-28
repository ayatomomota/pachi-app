"use client";
import { useState } from "react";
import { FiShare } from "react-icons/fi";
import { formatCode, formatDateKey, invitePath } from "@/lib/noriuchi";

// 招待リンクと招待コード
export default function InviteCard({
  code,
  dateKey,
}: {
  code: string;
  dateKey: string;
}) {
  const [message, setMessage] = useState<string | null>(null);

  const share = async () => {
    // LINE の中のブラウザでは Google でログインできないため、普段のブラウザで開かせる
    const url = `${location.origin}${invitePath(code)}?openExternalBrowser=1`;
    const text = `${formatDateKey(dateKey)}のノリ打ちに参加してください。\n招待コード: ${formatCode(code)}\n${url}`;
    setMessage(null);
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setMessage("招待の文章をコピーしました。");
    } catch (err) {
      // 共有の画面を閉じただけなら、何も表示しない
      if ((err as Error)?.name === "AbortError") return;
      setMessage("共有できませんでした。招待コードを相手に伝えてください。");
    }
  };

  return (
    <section className="card card-pad" aria-labelledby="invite-title">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 id="invite-title" className="text-xs font-medium text-slate-500">
            招待コード
          </h2>
          <p className="select-all text-lg font-bold tracking-wider text-slate-900">
            {formatCode(code)}
          </p>
        </div>
        <button type="button" className="btn btn-primary shrink-0" onClick={share}>
          <FiShare className="h-4 w-4" aria-hidden />
          招待を送る
        </button>
      </div>
      <p className="mt-1.5 text-xs text-slate-500">
        参加した人どうしで、このノリ打ちに含めた記録の台、回転数、収支が見えます。精算すると招待できなくなります。
      </p>
      <p role="status" className="text-xs font-medium text-slate-700">
        {message}
      </p>
    </section>
  );
}
