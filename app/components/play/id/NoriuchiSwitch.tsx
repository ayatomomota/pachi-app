"use client";
import Link from "next/link";
import { FiLock, FiUsers } from "react-icons/fi";
import type { PlayNoriuchiState } from "@/app/hooks/usePlayNoriuchi";
import ErrorAlert from "../../noriuchi/ErrorAlert";
import Switch from "../../noriuchi/Switch";

// この記録をノリ打ちに含めるかの切り替え（同じ日のノリ打ちに参加しているときだけ表示する）
export default function NoriuchiSwitch({ state }: { state: PlayNoriuchiState }) {
  const { noriuchi, isLocked, isSaving, error, toggle } = state;
  if (!noriuchi) return null;

  return (
    <div className="mt-2 space-y-2 border-t border-slate-100 pt-2">
      <div className="flex items-center gap-2 text-sm">
        <FiUsers className="h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-400" aria-hidden />
        <p className="min-w-0 flex-1 text-slate-700">
          ノリ打ちに含める
          <Link
            href={`/noriuchi/${noriuchi.id}`}
            className="ml-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400"
          >
            開く
          </Link>
        </p>
        <Switch
          label="ノリ打ちに含める"
          checked={noriuchi.included}
          disabled={isLocked || isSaving}
          onChange={(checked) => void toggle(checked)}
        />
      </div>
      {isLocked && (
        <p className="flex items-start gap-1 text-xs text-slate-500">
          <FiLock className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
          精算済みのため、日付・投資・回収は変更できません。変更するには、ノリ打ちの画面で精算を取り消してください。
        </p>
      )}
      <ErrorAlert message={error} />
    </div>
  );
}
