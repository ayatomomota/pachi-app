"use client";
import { useState, useTransition } from "react";
import { useUsage } from "../useUsage";
import MachineTable from "./MachineTable";
import { Machine } from "@/types";
import { parseMachineInput } from "@/lib/machine";
import type { ImportedMachine } from "@/lib/machineImport";
import { NO_PERMISSION_MESSAGE } from "@/lib/permissions";
import BorderField from "./BorderField";
import PageImport from "../PageImport";
import SubmitButton from "@/app/components/ui/SubmitButton";
import { FiAlertCircle, FiPlus, FiPlusSquare } from "react-icons/fi";

const sortByName = (machines: Machine[]) =>
  [...machines].sort((a, b) => a.name.localeCompare(b.name, "ja"));

const importMessage = ({ borderIssue }: ImportedMachine) => {
  if (borderIssue === "missing") {
    return "型式名を入力しました。等価ボーダーは見つからなかったため、空欄にしています。";
  }
  if (borderIssue === "multiple") {
    return "型式名を入力しました。ボーダーが複数あるため、機種ページを見て入力してください。";
  }
  return "型式名と等価（4.0円）のボーダーを入力しました。確認してから追加してください。";
};

type Props = {
  initialMachines: Machine[];
  usage: Record<string, number>;
  canAdd: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canMerge: boolean;
};

export default function AddMachine({
  initialMachines,
  usage,
  canAdd,
  canEdit,
  canDelete,
  canMerge,
}: Props) {
  const [machineName, setMachineName] = useState("");
  const [border, setBorder] = useState("");
  const [machines, setMachines] = useState(() => sortByName(initialMachines));
  const { usageOf, moveUsage } = useUsage(usage);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const formAction = async () => {
    setError(null);
    const parsed = parseMachineInput({ name: machineName, border });
    if (parsed.error !== undefined) {
      setError(parsed.error);
      return;
    }

    const res = await fetch("/api/machines", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    }).catch(() => null);

    // 未ログインだとログイン画面へ転送されるため、転送された応答は成功とみなさない
    if (!res?.ok || res.redirected) {
      setError(
        res?.status === 403
          ? NO_PERMISSION_MESSAGE
          : res?.status === 409
            ? await res.text()
            : "保存に失敗しました。もう一度お試しください。"
      );
      return;
    }

    setMachineName("");
    setBorder("");
    const newMachine: Machine = await res.json();
    setMachines((prev) => sortByName([...prev, newMachine]));
  };

  const handleSaved = (saved: Machine) =>
    setMachines((prev) =>
      sortByName(prev.map((m) => (m.id === saved.id ? saved : m)))
    );

  const handleRemoved = (id: string, mergeInto: string | null) => {
    setMachines((prev) => {
      const border = prev.find((m) => m.id === id)?.border ?? null;
      // まとめる先にボーダーがなければ、サーバーと同じように引き継ぐ
      return prev
        .filter((m) => m.id !== id)
        .map((m) => (m.id === mergeInto ? { ...m, border: m.border ?? border } : m));
    });
    moveUsage(id, mergeInto);
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3 lg:gap-8">
      {/* Left Column: Add Form */}
      {canAdd && (
        <div className="lg:col-span-1">
          <div className="card p-3 sm:p-6 lg:sticky lg:top-24">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:text-indigo-400">
                <FiPlusSquare className="h-5 w-5" />
              </span>
              <h2 className="card-title">新規遊技台の追加</h2>
            </div>
            <PageImport
              id="machineUrl"
              endpoint="/api/machines/import"
              label="機種ページから取得（任意）"
              placeholder="https://p-town.dmm.com/machines/…"
              help="DMMぱちタウンの機種ページのURLを貼ると、型式名と等価ボーダーを下の欄に入力します。"
              onImported={(machine: ImportedMachine) => {
                setError(null);
                setMachineName(machine.name);
                setBorder(machine.border?.toString() ?? "");
                return importMessage(machine);
              }}
            />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                startTransition(formAction);
              }}
              noValidate
              className="space-y-4"
            >
              <div>
                <label htmlFor="machineName" className="label">
                  機器名
                </label>
                <input
                  id="machineName"
                  type="text"
                  name="machineName"
                  value={machineName}
                  onChange={(e) => setMachineName(e.target.value)}
                  className="input py-3"
                  placeholder="例：SアイムジャグラーEX"
                />
              </div>
              <BorderField id="machineBorder" value={border} onChange={setBorder} />
              {error && (
                <p className="alert-error">
                  <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {error}
                </p>
              )}
              <SubmitButton
                text="遊技台を追加"
                loadingText="追加中..."
                loading={isPending}
                icon={<FiPlus className="h-4 w-4" />}
                className="btn-primary w-full py-3"
              />
            </form>
          </div>
        </div>
      )}

      {/* Right Column: Machine List */}
      <div className={canAdd ? "lg:col-span-2" : "lg:col-span-3"}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="card-title">登録済み遊技台一覧</h2>
          <span className="badge bg-slate-100 text-slate-600">
            {machines.length} 台
          </span>
        </div>
        <MachineTable
          machines={machines}
          usageOf={usageOf}
          canEdit={canEdit}
          canDelete={canDelete}
          canMerge={canMerge}
          onSaved={handleSaved}
          onRemoved={handleRemoved}
        />
      </div>
    </div>
  );
}
