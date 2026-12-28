"use client";

import { useEffect, useRef, useState } from "react";
import { FiAlertCircle } from "react-icons/fi";
import { parseMachineInput } from "@/lib/machine";
import { NO_PERMISSION_MESSAGE } from "@/lib/permissions";
import { Machine } from "@/types";
import BorderField from "./BorderField";

type Props = {
  machine: Machine;
  onSaved: (machine: Machine) => void;
  onClose: () => void;
};

// 遊技台の編集ダイアログ（開いている間だけマウントする）
export default function MachineDialog({ machine, onSaved, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(machine.name);
  const [border, setBorder] = useState(machine.border?.toString() ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseMachineInput({ name, border });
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
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <h2 id="machine-dialog-title" className="card-title">
          遊技台を編集
        </h2>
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
