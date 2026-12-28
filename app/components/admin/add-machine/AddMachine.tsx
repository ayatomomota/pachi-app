"use client";
import { useState } from "react";
import { useUsage } from "../useUsage";
import MachineTable from "./MachineTable";
import { Machine } from "@/types";
import { forgetPlace } from "@/app/components/play/addedPlaces";
import MachineForm from "./MachineForm";
import { FiPlusSquare } from "react-icons/fi";

const sortByName = (machines: Machine[]) =>
  [...machines].sort((a, b) => a.name.localeCompare(b.name, "ja"));

type Props = {
  initialMachines: Machine[];
  usage: Record<string, number>;
  canAdd: boolean;
  canEdit: boolean;
  canDelete: boolean;
  isAdmin: boolean; // 名前の手入力と統合は管理者だけ
};

export default function AddMachine({
  initialMachines,
  usage,
  canAdd,
  canEdit,
  canDelete,
  isAdmin,
}: Props) {
  const [machines, setMachines] = useState(() => sortByName(initialMachines));
  const { usageOf, moveUsage } = useUsage(usage);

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
    forgetPlace(id);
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
            <MachineForm
              canEnterName={isAdmin}
              onAdded={(machine) =>
                setMachines((prev) => sortByName([...prev, machine]))
              }
            />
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
          canMerge={isAdmin}
          onSaved={handleSaved}
          onRemoved={handleRemoved}
        />
      </div>
    </div>
  );
}
