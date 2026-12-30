"use client";

import { useEffect, useRef, useState } from "react";
import { FiAlertCircle } from "react-icons/fi";
import { parseMachineInput } from "@/lib/machine";
import { NO_PERMISSION_MESSAGE } from "@/lib/permissions";
import type { MachineImport } from "@/lib/machineImport";
import { Machine } from "@/types";
import PageImport from "../PageImport";
import BorderField from "./BorderField";
import MachineTextField from "./MachineTextField";

type Props = {
  machine: Machine;
  onSaved: (machine: Machine) => void;
  onClose: () => void;
};

// 遊技台の編集ダイアログ（開いている間だけマウントする）
export default function MachineDialog({ machine, onSaved, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(machine.name);
  const [modelName, setModelName] = useState(machine.modelName ?? "");
  const [keywords, setKeywords] = useState(machine.keywords ?? "");
  const [pageUrl, setPageUrl] = useState(machine.pageUrl);
  const [border, setBorder] = useState(machine.border?.toString() ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  // 読み取った値を入力欄に入れる（保存を押すまで反映しない）
  const handleImported = (imported: MachineImport) => {
    setError(null);
    setName(imported.name);
    setPageUrl(imported.pageUrl);
    if (imported.modelName) setModelName(imported.modelName);
    // 手で足した略称を消さないよう、保存済みの内容に加える
    const saved = machine.keywords ?? "";
    const added = imported.keywords ?? "";
    setKeywords(saved.includes(added) ? saved : `${saved} ${added}`.trim());
    const names = imported.modelName ? "機器名と型式名" : "機器名";
    // ボーダーを読み取れなければ、今の値を残す
    if (imported.border === null) {
      return imported.borderIssue === "multiple"
        ? `${names}を取得しました。ボーダーは複数あるため、変えていません。`
        : `${names}を取得しました。等価ボーダーは見つからなかったため、変えていません。`;
    }
    setBorder(imported.border.toString());
    return `${names}、等価（4.0円）のボーダーを取得しました。確認してから保存してください。`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseMachineInput({
      name,
      modelName,
      keywords,
      pageUrl,
      border,
    });
    if (parsed.error !== undefined) {
      setError(parsed.error);
      return;
    }
    setError(null);
    setIsSaving(true);
    const res = await fetch("/api/machines", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: machine.id, ...parsed.data }),
    }).catch(() => null);
    if (!res?.ok) {
      setError(
        res && [400, 404, 409].includes(res.status)
          ? await res.text()
          : res?.status === 403
            ? NO_PERMISSION_MESSAGE
            : "保存に失敗しました。もう一度お試しください。"
      );
      setIsSaving(false);
      return;
    }
    onSaved(await res.json());
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="machine-dialog-title"
      onCancel={(e) => {
        // Esc キー。保存中は閉じない
        e.preventDefault();
        if (!isSaving) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-surface p-6 text-left text-slate-900 shadow-xl ring-1 ring-slate-900/5 backdrop:bg-black/50 dark:ring-white/10"
    >
      <h2 id="machine-dialog-title" className="card-title mb-4">
        遊技台を編集
      </h2>
      <PageImport
        id="edit-machine-url"
        savedUrl={machine.pageUrl ?? ""}
        endpoint="/api/machines/import"
        label="機種ページから更新（任意）"
        placeholder="https://p-town.dmm.com/machines/…"
        help="DMMぱちタウンの機種ページのURLを貼ると、機器名、型式名、等価ボーダーを読み取ります。保存すると、次からは「取得」を押すだけで更新できます。"
        siteUrl="https://p-town.dmm.com/machines"
        onImported={handleImported}
      />
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="edit-machine-name" className="label">
            機器名
          </label>
          <input
            id="edit-machine-name"
            type="text"
            autoComplete="off"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
          />
        </div>
        <MachineTextField
          label="型式名"
          id="edit-machine-model-name"
          value={modelName}
          onChange={setModelName}
        />
        <MachineTextField
          label="検索用の読み仮名・略称"
          id="edit-machine-keywords"
          value={keywords}
          onChange={setKeywords}
          placeholder="例：リゼロ"
        />
        <BorderField id="edit-machine-border" value={border} onChange={setBorder} />

        {error && (
          <p role="alert" className="alert-error">
            <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="btn btn-ghost"
          >
            キャンセル
          </button>
          <button type="submit" disabled={isSaving} className="btn btn-primary">
            {isSaving ? "保存中..." : "保存"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
