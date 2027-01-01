"use client";
import { startTransition } from "react";
import SubmitButton from "../../ui/SubmitButton";
import RotationLabel from "./RotationLabel";
import RestartForm from "./RestartForm";
import SourceToggle from "./SourceToggle";
import { FiPlus } from "react-icons/fi";
import type { RecordSource } from "@prisma/client";
import { Record } from "@/types";
import { baseLabel } from "@/lib/rotation";

type Props = {
  startCount: number | null;
  changeStartCount: (value: number | null) => void;
  saveStartCount: () => Promise<void>;
  startCountFailed: boolean;
  inputTotal: number | "";
  setInputTotal: (value: number | "") => void;
  handleAdd: () => Promise<void>;
  source: RecordSource;
  setSource: (value: RecordSource) => void;
  handleRestart: (total: number | "") => Promise<boolean>;
  lastRecord: Record | undefined;
  error: string | null;
  isSaving: boolean;
};

// 回転数の入力欄。スマホでも記録一覧と横に並ぶよう、縦に積んで幅を抑える
export default function RotationInput({
  startCount,
  changeStartCount,
  saveStartCount,
  startCountFailed,
  inputTotal,
  setInputTotal,
  handleAdd,
  source,
  setSource,
  handleRestart,
  lastRecord,
  error,
  isSaving,
}: Props) {
  return (
    <div className="card min-w-0 space-y-2.5 p-2.5 sm:space-y-4 sm:p-5">
      <RotationLabel label="遊技開始回転数">
        <input
          type="number"
          inputMode="numeric"
          value={startCount ?? ""}
          onChange={(e) =>
            changeStartCount(
              e.target.value === "" ? null : Number(e.target.value)
            )
          }
          onBlur={() => void saveStartCount()}
          className="input tabular-nums"
          placeholder="例：100"
        />
      </RotationLabel>
      {startCountFailed && (
        <div role="alert" className="text-xs font-medium text-rose-600">
          遊技開始回転数を保存できませんでした。
          <button
            type="button"
            className="btn btn-danger btn-sm mt-1 w-full"
            onClick={() => void saveStartCount()}
          >
            再試行
          </button>
        </div>
      )}
      <RotationLabel label="累計回転数">
        {/* formAction を使うと送信後に React がフォームをリセットし、入力中・保存失敗時の値が消えるため onSubmit で送信する */}
        <form
          className="space-y-1.5 sm:space-y-2"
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
              setInputTotal(e.target.value === "" ? "" : Number(e.target.value))
            }
            className="input tabular-nums"
            placeholder="例：120"
          />
          {lastRecord && (
            <p className="text-xs text-slate-500">
              {baseLabel(lastRecord)}：
              <span className="font-semibold tabular-nums text-slate-700">
                {lastRecord.total.toLocaleString()}
              </span>{" "}
              回
            </p>
          )}
          <SourceToggle value={source} onChange={setSource} />
          <SubmitButton
            text="追加"
            loadingText="保存中..."
            icon={<FiPlus className="h-4 w-4" />}
            className="btn-primary w-full"
            loading={isSaving}
          />
        </form>
      </RotationLabel>
      {error && (
        <p role="alert" className="text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
      <RestartForm handleRestart={handleRestart} isSaving={isSaving} />
    </div>
  );
}
