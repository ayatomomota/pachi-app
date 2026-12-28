"use client";
import { useState } from "react";
import { FiAlertCircle, FiDownload } from "react-icons/fi";
import type { ImportedMachine } from "@/lib/machineImport";
import { NO_PERMISSION_MESSAGE } from "@/lib/permissions";

type Props = {
  onImported: (machine: ImportedMachine) => void;
};

const resultMessage = ({ borderIssue }: ImportedMachine) => {
  if (borderIssue === "missing") {
    return "型式名を入力しました。等価ボーダーは見つからなかったため、空欄にしています。";
  }
  if (borderIssue === "multiple") {
    return "型式名を入力しました。ボーダーが複数あるため、機種ページを見て入力してください。";
  }
  return "型式名と等価（4.0円）のボーダーを入力しました。確認してから追加してください。";
};

// 機種ページの URL から、追加フォームの機器名とボーダーを埋める（登録はしない）
export default function MachineImport({ onImported }: Props) {
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleImport = async () => {
    if (isLoading) return;
    setError(null);
    setMessage(null);
    setIsLoading(true);
    try {
      const res = await fetch("/api/machines/import", {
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
      const machine: ImportedMachine = await res.json();
      onImported(machine);
      setMessage(resultMessage(machine));
      setUrl("");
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
      <label htmlFor="machineUrl" className="label">
        機種ページから取得（任意）
      </label>
      <div className="flex gap-2">
        <input
          id="machineUrl"
          type="url"
          inputMode="url"
          autoComplete="off"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="input min-w-0 flex-1"
          placeholder="https://p-town.dmm.com/machines/…"
          aria-describedby="machineUrl-help"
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
      <p id="machineUrl-help" className="text-xs text-slate-500">
        DMMぱちタウンの機種ページのURLを貼ると、型式名と等価ボーダーを下の欄に入力します。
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
