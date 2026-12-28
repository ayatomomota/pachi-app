"use client";
import { useState } from "react";
import { FiAlertCircle, FiPlus } from "react-icons/fi";
import SubmitButton from "@/app/components/ui/SubmitButton";
import { parseMachineInput } from "@/lib/machine";
import type { ImportedMachine } from "@/lib/machineImport";
import { normalizeName } from "@/lib/normalizeName";
import { NO_PERMISSION_MESSAGE } from "@/lib/permissions";
import { Machine } from "@/types";
import PageImport from "../PageImport";
import BorderField from "./BorderField";

const importMessage = ({ borderIssue }: ImportedMachine) => {
  if (borderIssue === "missing") {
    return "型式名を取得しました。等価ボーダーは見つからなかったため、空欄にしています。";
  }
  if (borderIssue === "multiple") {
    return "型式名を取得しました。ボーダーが複数あるため、機種ページを見て入力してください。";
  }
  return "型式名と等価（4.0円）のボーダーを取得しました。確認してから追加してください。";
};

type Props = {
  onAdded: (machine: Machine) => void;
  canEnterName?: boolean; // 名前を手で入力できる。できなければ、ページから取得した名前だけを使う
  registered?: Machine[]; // 登録済みの一覧。渡すと、取得した台がすでにあればそれを選べる
  onSavingChange?: (isSaving: boolean) => void;
};

// 遊技台の追加フォーム（管理画面と記録画面で共通）
export default function MachineForm({
  onAdded,
  canEnterName = false,
  registered,
  onSavingChange,
}: Props) {
  const [name, setName] = useState("");
  const [border, setBorder] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const existing = registered?.find((m) => normalizeName(m.name) === name);

  const save = async () => {
    const parsed = parseMachineInput({ name, border });
    if (parsed.error !== undefined) return setError(parsed.error);

    const res = await fetch("/api/machines", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    }).catch(() => null);
    // 未ログインだとログイン画面へ転送されるため、転送された応答は成功とみなさない
    if (!res?.ok || res.redirected) {
      return setError(
        res?.status === 403
          ? NO_PERMISSION_MESSAGE
          : res?.status === 409
            ? await res.text()
            : "保存に失敗しました。もう一度お試しください。"
      );
    }
    const machine: Machine = await res.json();
    setName("");
    setBorder("");
    onAdded(machine);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    if (existing) return onAdded(existing);
    setError(null);
    setIsSaving(true);
    onSavingChange?.(true);
    await save();
    setIsSaving(false);
    onSavingChange?.(false);
  };

  return (
    <>
      <PageImport
        id="machineUrl"
        endpoint="/api/machines/import"
        label={canEnterName ? "機種ページから取得（任意）" : "機種ページのURL"}
        placeholder="https://p-town.dmm.com/machines/…"
        help="DMMぱちタウンの機種ページのURLを貼ると、型式名と等価ボーダーを読み取ります。"
        siteUrl="https://p-town.dmm.com/machines"
        onImported={(machine: ImportedMachine) => {
          setError(null);
          setName(machine.name);
          setBorder(machine.border?.toString() ?? "");
          return importMessage(machine);
        }}
      />
      {(canEnterName || name) && (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="machineName" className="label">
              機器名
            </label>
            {canEnterName ? (
              <input
                id="machineName"
                type="text"
                name="machineName"
                autoComplete="off"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input py-3"
                placeholder="例：SアイムジャグラーEX"
              />
            ) : (
              <output
                id="machineName"
                className="block wrap-anywhere font-bold text-slate-900"
              >
                {name}
              </output>
            )}
          </div>
          {existing ? (
            <p className="text-sm text-slate-500">この遊技台は登録済みです。</p>
          ) : (
            <BorderField id="machineBorder" value={border} onChange={setBorder} />
          )}
          {error && (
            <p role="alert" className="alert-error">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}
          <SubmitButton
            text={existing ? "この遊技台を選ぶ" : "遊技台を追加"}
            loadingText="追加中..."
            loading={isSaving}
            icon={existing ? undefined : <FiPlus className="h-4 w-4" />}
            className="btn-primary w-full py-3"
          />
        </form>
      )}
    </>
  );
}
