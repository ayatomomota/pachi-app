"use client";
import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { extractCode, formatCode } from "@/lib/noriuchi";
import ErrorAlert from "./ErrorAlert";
import { send } from "./send";

const PASTED_LENGTH = 12; // これより長ければ、コードの入力ではなく文章の貼り付けとみなす

// ノリ打ちを始める、または招待コードで参加する
export default function NoriuchiStart({ today }: { today: string }) {
  const id = useId();
  const router = useRouter();
  const [dateKey, setDateKey] = useState(today);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<"start" | "join" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async (kind: "start" | "join", url: string, body: object) => {
    setError(null);
    setBusy(kind);
    const { data, error } = await send<{ id: string }>(url, "POST", body);
    if (data) return router.push(`/noriuchi/${data.id}`);
    setError(error);
    setBusy(null);
  };

  // 招待の文章やリンクを貼り付けたら、コードだけを残す
  const handleCodeChange = (text: string) => {
    const found = text.length > PASTED_LENGTH ? extractCode(text) : null;
    setCode(found ? formatCode(found) : text);
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const found = extractCode(code);
    if (!found) {
      setError(
        "招待コードが見つかりません。8 文字の英数字か、招待リンクを入力してください。"
      );
      return;
    }
    void submit("join", "/api/noriuchi/join", { code: found });
  };

  return (
    <div className="space-y-2 sm:space-y-4">
      <ErrorAlert message={error} />
      <form
        className="card card-pad"
        onSubmit={(e) => {
          e.preventDefault();
          void submit("start", "/api/noriuchi", { dateKey });
        }}
      >
        <label htmlFor={`${id}-date`} className="card-title block">
          新しく始める
        </label>
        <p className="mb-2 mt-0.5 text-xs text-slate-500">
          遊技する日を選んで始め、次の画面で相手を招待します。過去の日も選べます。
        </p>
        <div className="flex gap-2">
          <input
            id={`${id}-date`}
            type="date"
            required
            className="input min-w-0 flex-1"
            value={dateKey}
            onChange={(e) => setDateKey(e.target.value)}
          />
          <button
            type="submit"
            className="btn btn-primary shrink-0"
            disabled={busy !== null || !dateKey}
          >
            {busy === "start" ? "作成中..." : "始める"}
          </button>
        </div>
      </form>
      <form className="card card-pad" onSubmit={handleJoin} noValidate>
        <label htmlFor={`${id}-code`} className="card-title block">
          招待コードで参加
        </label>
        <p className="mb-2 mt-0.5 text-xs text-slate-500">
          届いた招待の文章やリンクを、そのまま貼り付けても参加できます。
        </p>
        <div className="flex gap-2">
          <input
            id={`${id}-code`}
            className="input min-w-0 flex-1 uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal"
            placeholder="例：ABCD-2345"
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            value={code}
            onChange={(e) => handleCodeChange(e.target.value)}
          />
          <button
            type="submit"
            className="btn btn-secondary shrink-0"
            disabled={busy !== null || !code.trim()}
          >
            {busy === "join" ? "参加中..." : "参加する"}
          </button>
        </div>
      </form>
    </div>
  );
}
