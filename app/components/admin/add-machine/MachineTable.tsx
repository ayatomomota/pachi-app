"use client";
import { useState } from "react";
import { Machine } from "@/types";
import MachineDialog from "./MachineDialog";
import { FiCpu, FiEdit2 } from "react-icons/fi";

type PropsType = {
  machines: Machine[];
  canEdit: boolean;
  onSaved: (machine: Machine) => void;
};

const MachineTable = ({ machines, canEdit, onSaved }: PropsType) => {
  const [editing, setEditing] = useState<Machine | null>(null);

  if (machines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-slate-200 px-4 py-14 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <FiCpu className="h-5 w-5" />
        </span>
        <p className="text-sm text-slate-500">まだ遊技台が登録されていません。</p>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <table className="min-w-full text-left text-sm text-slate-700">
        <thead className="border-b border-slate-100 bg-slate-50/80">
          <tr>
            <th
              scope="col"
              className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              機器名
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-3 py-3 text-right text-xs font-semibold tracking-wider text-slate-500"
            >
              ボーダー
            </th>
            {canEdit && (
              <th scope="col" className="relative px-5 py-3">
                <span className="sr-only">編集</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {machines.map((machine) => (
            <tr
              key={machine.id}
              className="group transition-colors hover:bg-indigo-50/40"
            >
              <td className="w-full px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition-colors group-hover:bg-indigo-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                    <FiCpu className="h-4 w-4" />
                  </span>
                  <span className="font-medium text-slate-900">
                    {machine.name}
                  </span>
                </div>
              </td>
              <td className="whitespace-nowrap px-3 py-3.5 text-right tabular-nums">
                {machine.border ?? <span className="text-slate-400">未設定</span>}
              </td>
              {canEdit && (
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    aria-label={`${machine.name}を編集`}
                    onClick={() => setEditing(machine)}
                  >
                    <FiEdit2 className="h-3.5 w-3.5" />
                    編集
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {editing && (
        <MachineDialog
          key={editing.id}
          machine={editing}
          onSaved={onSaved}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
};

export default MachineTable;
