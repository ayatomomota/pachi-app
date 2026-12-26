"use client";
import { startTransition } from "react";
import SubmitButton from "../../ui/SubmitButton";
import RotationLabel from "./RotationLabel";
import BorderResult from "./BorderResult";
import RestartForm from "./RestartForm";
import { FiAlertCircle, FiPlus, FiTrendingUp } from "react-icons/fi";
import { Record } from "@/types";
import { baseLabel } from "@/lib/rotation";

type Props = {
  startCount: number | null;
  setStartCount: (value: number | null) => void;
  inputTotal: number | "";
  setInputTotal: (value: number | "") => void;
  handleAdd: () => Promise<void>;
  handleRestart: (total: number | "") => Promise<boolean>;
  lastRecord: Record | undefined;
  average: number | null;
  border: number | null; // 選択中の遊技台のボーダー
  error: string | null;
  isSaving: boolean;
};

export default function RotationInput({
  startCount,
  setStartCount,
  inputTotal,
  setInputTotal,
  handleAdd,
  handleRestart,
  lastRecord,
  average,
  border,
  error,
  isSaving,
}: Props) {
  return (
    <div className="card overflow-hidden">
      {/* 平均回転数 */}
      <div className="relative overflow-hidden bg-linear-to-br from-indigo-600 via-indigo-600 to-violet-600 px-5 py-6 text-white">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-violet-400/30 blur-3xl" />
        <p className="relative flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-white/75">
          <FiTrendingUp className="h-3.5 w-3.5" />
          平均回転数
        </p>
        <p className="relative mt-2 flex items-baseline gap-1.5">
          <span className="text-5xl font-bold tabular-nums tracking-tight">
            {average ?? "—"}
          </span>
          <span className="text-sm font-medium text-white/75">回</span>
        </p>
        <BorderResult average={average} border={border} />
      </div>

      <div className="space-y-4 p-5">
        {error && (
          <p className="alert-error">
            <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <RotationLabel label="遊技開始回転数">
            <input
              type="number"
              inputMode="numeric"
              value={startCount ?? ""}
              onChange={(e) =>
                setStartCount(
                  e.target.value === "" ? null : Number(e.target.value)
                )
              }
              className="input tabular-nums"
              placeholder="例：100"
            />
          </RotationLabel>
          <RotationLabel label="累計回転数">
            {/* formAction を使うと送信後に React がフォームをリセットし、入力中・保存失敗時の値が消えるため onSubmit で送信する */}
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                startTransition(handleAdd);
              }}
            >
              <input
                type="number"
                inputMode="numeric"
                value={inputTotal}
                onChange={(e) =>
                  setInputTotal(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
                className="input tabular-nums"
                placeholder="累計回転数を入力"
              />
              <SubmitButton
                text="追加"
                loadingText="保存中..."
                icon={<FiPlus className="h-4 w-4" />}
                className="btn-primary px-5"
                loading={isSaving}
              />
            </form>
            {lastRecord && (
              <p className="mt-1.5 text-xs text-slate-500">
                {baseLabel(lastRecord)}：
                <span className="font-semibold tabular-nums text-slate-700">
                  {lastRecord.total.toLocaleString()}
                </span>{" "}
                回
              </p>
            )}
          </RotationLabel>
        </div>
        <RestartForm handleRestart={handleRestart} isSaving={isSaving} />
      </div>
    </div>
  );
}
