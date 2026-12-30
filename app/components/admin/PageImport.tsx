"use client";
import { useState } from "react";
import { FiAlertCircle, FiDownload, FiExternalLink } from "react-icons/fi";
import { NO_PERMISSION_MESSAGE } from "@/lib/permissions";

type Props<T> = {
  id: string;
  endpoint: string;
  label: string;
  placeholder: string;
  help: string;
  siteUrl: string; // ページを探すためのリンク先
  savedUrl?: string; // 保存済みの URL。渡すと最初から入れておき、取得したあとも残す
  // 読み取った値を入力欄に入れ、結果の案内を返す
  onImported: (data: T) => string;
};

// DMMぱちタウンのページの URL から、追加フォームの入力欄を埋める（登録はしない。遊技台と店舗で共通）
export default function PageImport<T>({
  id,
  endpoint,
  label,
  placeholder,
  help,
  siteUrl,
  savedUrl,
  onImported,
}: Props<T>) {
  const [url, setUrl] = useState(savedUrl ?? "");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleImport = async () => {
    if (isLoading) return;
    setError(null);
    setMessage(null);
    setIsLoading(true);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      // 未ログインだとログイン画面へ転送されるため、転送された応答は成功とみなさない
      if (!res.ok || res.redirected) {
        setError(
          res.status === 403
            ? NO_PERMISSION_MESSAGE
            : [400, 404, 422, 502].includes(res.status)
              ? await res.text()
              : "取得に失敗しました。もう一度お試しください。"
        );
        return;
      }
      setMessage(onImported(await res.json()));
      if (savedUrl === undefined) setUrl("");
    } catch {
      setError("取得に失敗しました。もう一度お試しください。");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleImport();
      }}
      noValidate
      className="mb-5 space-y-2 border-b border-slate-100 pb-5"
    >
      <label htmlFor={id} className="label">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          type="url"
          inputMode="url"
          autoComplete="off"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="input min-w-0 flex-1"
          placeholder={placeholder}
          aria-describedby={`${id}-help`}
        />
        <button
          type="submit"
          disabled={isLoading || !url.trim()}
          className="btn btn-ghost shrink-0"
        >
          <FiDownload className="h-4 w-4" />
          {isLoading ? "取得中..." : "取得"}
        </button>
      </div>
      <p id={`${id}-help`} className="text-xs text-slate-500">
        {help}
        <a
          href={siteUrl}
          target="_blank"
          rel="noreferrer"
          className="ml-1 inline-flex items-center gap-1 py-1 font-medium text-indigo-600 hover:underline dark:text-indigo-400"
        >
          DMMぱちタウンで探す
          <FiExternalLink className="h-3 w-3" />
        </a>
      </p>
      <p role="status" className="text-xs font-medium text-emerald-700">
        {message}
      </p>
      {error && (
        <p role="alert" className="alert-error">
          <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </p>
      )}
    </form>
  );
}
