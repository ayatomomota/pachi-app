"use client";
import { useState } from "react";
import { FiAlertCircle, FiPlus } from "react-icons/fi";
import SubmitButton from "@/app/components/ui/SubmitButton";
import { isSameMachine, parseMachineInput } from "@/lib/machine";
import type { ImportedMachine, MachineImport } from "@/lib/machineImport";
import { NO_PERMISSION_MESSAGE } from "@/lib/permissions";
import { Machine } from "@/types";
import PageImport from "../PageImport";
import BorderField from "./BorderField";
import MachineTextField from "./MachineTextField";

const importMessage = ({ modelName, borderIssue }: ImportedMachine) => {
  const names = modelName ? "機器名と型式名" : "機器名";
  if (borderIssue === "missing") {
    return `${names}を取得しました。等価ボーダーは見つからなかったため、空欄にしています。`;
  }
  if (borderIssue === "multiple") {
    return `${names}を取得しました。ボーダーが複数あるため、機種ページを見て入力してください。`;
  }
  return `${names}、等価（4.0円）のボーダーを取得しました。確認してから追加してください。`;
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
  const [modelName, setModelName] = useState("");
  const [keywords, setKeywords] = useState("");
  const [pageUrl, setPageUrl] = useState<string | null>(null);
  const [border, setBorder] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const existing = registered?.find((m) =>
    isSameMachine(m, { name, modelName: modelName || null, pageUrl })
  );

  const save = async () => {
    const parsed = parseMachineInput({
      name,
      modelName,
      keywords,
      pageUrl,
      border,
    });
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
    setModelName("");
    setKeywords("");
    setPageUrl(null);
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
        help="DMMぱちタウンの機種ページのURLを貼ると、機器名、型式名、等価ボーダーを読み取ります。"
        siteUrl="https://p-town.dmm.com/machines"
        onImported={(machine: MachineImport) => {
          setError(null);
          setName(machine.name);
          setModelName(machine.modelName ?? "");
          setKeywords(machine.keywords ?? "");
          setPageUrl(machine.pageUrl ?? null);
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
                {modelName && (
                  <span className="mt-0.5 block text-xs font-normal text-slate-500">
                    型式名 {modelName}
                  </span>
                )}
              </output>
            )}
          </div>
          {canEnterName && (
            <>
              <MachineTextField
                label="型式名"
                id="machineModelName"
                value={modelName}
                onChange={setModelName}
              />
              <MachineTextField
                label="検索用の読み仮名・略称"
                id="machineKeywords"
                value={keywords}
                onChange={setKeywords}
                placeholder="例：リゼロ"
              />
            </>
          )}
          {existing ? (
            <p className="text-sm text-slate-500">
              {existing.name === name
                ? "この遊技台は登録済みです。"
                : `この遊技台は「${existing.name}」として登録済みです。`}
            </p>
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
