"use client";
import { useEffect, useState, useTransition } from "react";
import Loading from "@/app/components/common/loading";
import MachineTable from "./MachineTable";
import { Machine } from "@/types";
import { parseMachineInput } from "@/lib/machine";
import { NO_PERMISSION_MESSAGE } from "@/lib/permissions";
import BorderField from "./BorderField";
import SubmitButton from "@/app/components/ui/SubmitButton";
import { FiAlertCircle, FiPlus, FiPlusSquare } from "react-icons/fi";

const sortByName = (machines: Machine[]) =>
  [...machines].sort((a, b) => a.name.localeCompare(b.name, "ja"));

type Props = { canAdd: boolean; canEdit: boolean };

export default function AddMachine({ canAdd, canEdit }: Props) {
  const [machineName, setMachineName] = useState("");
  const [border, setBorder] = useState("");
  const [machines, setMachines] = useState<Machine[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const fetchMachines = async () => {
      const res = await fetch("/api/machines");
      const data = await res.json();
      setMachines(sortByName(data));
    };
    fetchMachines();
  }, []);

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
    });

    if (!res.ok) {
      setError(
        res.status === 403
          ? NO_PERMISSION_MESSAGE
          : "保存に失敗しました。もう一度お試しください。"
      );
      return;
    }

    setMachineName("");
    setBorder("");
    const newMachine: Machine = await res.json();
    setMachines((prev) => sortByName([...(prev ?? []), newMachine]));
  };

  const handleSaved = (saved: Machine) =>
    setMachines((prev) =>
      sortByName((prev ?? []).map((m) => (m.id === saved.id ? saved : m)))
    );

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
          {machines && (
            <span className="badge bg-slate-100 text-slate-600">
              {machines.length} 台
            </span>
          )}
        </div>
        {machines ? (
          <MachineTable
            machines={machines}
            canEdit={canEdit}
            onSaved={handleSaved}
          />
        ) : (
          <div className="card">
            <Loading />
          </div>
        )}
      </div>
    </div>
  );
}
