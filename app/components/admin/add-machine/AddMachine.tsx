"use client";
import { useEffect, useState } from "react";
import Loading from "@/app/components/common/loading";
import MachineTable from "./MachineTable";
import { Machine } from "@/types";
import SubmitButton from "@/app/components/ui/SubmitButton";
import { FiAlertCircle, FiPlus, FiPlusSquare } from "react-icons/fi";

export default function AddMachine() {
  const [machineName, setMachineName] = useState("");
  const [machines, setMachines] = useState<Machine[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMachines = async () => {
      const res = await fetch("/api/machines");
      const data = await res.json();
      setMachines(data);
    };
    fetchMachines();
  }, []);

  const formAction = async (formData: FormData) => {
    setError(null);
    const name = formData.get("machineName") as string;

    if (name.trim() === "") {
      setError("機器名を入力してください");
      return;
    }

    const res = await fetch("/api/machines", {
      method: "POST",
      body: JSON.stringify({ name }),
    });

    if (!res.ok) {
      setError("保存に失敗しました。もう一度お試しください。");
      return;
    }

    setMachineName("");
    const updatedMachines = await res.json();
    setMachines((prevMachines) =>
      prevMachines
        ? [...prevMachines, updatedMachines].sort((a, b) => a.id - b.id)
        : [updatedMachines]
    );
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
      {/* Left Column: Add Form */}
      <div className="lg:col-span-1">
        <div className="card p-6 lg:sticky lg:top-24">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:text-indigo-400">
              <FiPlusSquare className="h-5 w-5" />
            </span>
            <h2 className="card-title">新規遊戯台の追加</h2>
          </div>
          <form action={formAction} className="space-y-4">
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
            {error && (
              <p className="alert-error">
                <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </p>
            )}
            <SubmitButton
              text="遊戯台を追加"
              loadingText="追加中..."
              icon={<FiPlus className="h-4 w-4" />}
              className="btn-primary w-full py-3"
            />
          </form>
        </div>
      </div>

      {/* Right Column: Machine List */}
      <div className="lg:col-span-2">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="card-title">登録済み遊戯台一覧</h2>
          {machines && (
            <span className="badge bg-slate-100 text-slate-600">
              {machines.length} 台
            </span>
          )}
        </div>
        {machines ? (
          <MachineTable machines={machines} />
        ) : (
          <div className="card">
            <Loading />
          </div>
        )}
      </div>
    </div>
  );
}
