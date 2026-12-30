"use client";
import { useState } from "react";
import { Machine } from "@/types";
import MachineDialog from "./MachineDialog";
import RemoveDialog from "../RemoveDialog";
import { FiCpu, FiEdit2, FiExternalLink, FiTrash2 } from "react-icons/fi";

type PropsType = {
  machines: Machine[]; // すべての遊技台（まとめる先の候補にも使う）
  shown: Machine[]; // 検索に当てはまるもの
  usageOf: (id: string) => number;
  canEdit: boolean;
  canDelete: boolean;
  canMerge: boolean;
  onSaved: (machine: Machine) => void;
  onRemoved: (id: string, mergeInto: string | null) => void;
};

const MachineTable = ({
  machines,
  shown,
  usageOf,
  canEdit,
  canDelete,
  canMerge,
  onSaved,
  onRemoved,
}: PropsType) => {
  const [editing, setEditing] = useState<Machine | null>(null);
  const [removing, setRemoving] = useState<Machine | null>(null);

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
              className="px-3 py-3 text-xs font-semibold sm:px-5 uppercase tracking-wider text-slate-500"
            >
              機器名
            </th>
            <th
              scope="col"
              className="whitespace-nowrap px-1 py-3 text-right sm:px-3 text-xs font-semibold tracking-wider text-slate-500"
            >
              ボーダー
            </th>
            {(canEdit || canDelete) && (
              <th scope="col" className="relative py-3 sm:px-5">
                <span className="sr-only">操作</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {shown.length === 0 && (
            <tr>
              <td
                colSpan={3}
                role="status"
                className="px-3 py-10 text-center text-slate-500"
              >
                一致する遊技台がありません。
              </td>
            </tr>
          )}
          {shown.map((machine) => (
            <tr
              key={machine.id}
              className="group transition-colors hover:bg-indigo-50/40"
            >
              <td className="w-full px-3 py-3 sm:px-5 sm:py-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition-colors group-hover:bg-indigo-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                    <FiCpu className="h-4 w-4" />
                  </span>
                  <span className="wrap-anywhere font-medium text-slate-900">
                    {machine.name}
                    {machine.modelName && (
                      <span className="block text-xs font-normal text-slate-500">
                        型式名 {machine.modelName}
                      </span>
                    )}
                    {canDelete && (
                      <span className="block text-xs font-normal text-slate-500">
                        {usageOf(machine.id) > 0
                          ? `記録 ${usageOf(machine.id).toLocaleString()} 件`
                          : "未使用"}
                      </span>
                    )}
                    {machine.pageUrl && (
                      <a
                        href={machine.pageUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${machine.name}の機種ページ`}
                        className="inline-flex items-center gap-1 py-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        機種ページ
                        <FiExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </span>
                </div>
              </td>
              <td className="whitespace-nowrap px-1 py-3 text-right sm:px-3 sm:py-3.5 tabular-nums">
                {machine.border ?? <span className="text-slate-400">未設定</span>}
              </td>
              {(canEdit || canDelete) && (
                <td className="whitespace-nowrap py-3 pl-1 pr-2 text-right sm:px-5 sm:py-3.5">
                  {canEdit && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      aria-label={`${machine.name}を編集`}
                      onClick={() => setEditing(machine)}
                    >
                      <FiEdit2 className="h-4 w-4" />
                    </button>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`${machine.name}を削除`}
                      onClick={() => setRemoving(machine)}
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  )}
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
      {removing && (
        <RemoveDialog
          key={removing.id}
          label="遊技台"
          endpoint="/api/machines"
          item={removing}
          items={machines}
          usage={usageOf(removing.id)}
          canMerge={canMerge}
          onRemoved={onRemoved}
          onClose={() => setRemoving(null)}
        />
      )}
    </div>
  );
};

export default MachineTable;
