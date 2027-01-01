"use client";
import { startTransition } from "react";
import { useRotationData } from "../../../hooks/useRotationData";
import ConfirmDialog from "../../ui/ConfirmDialog";
import AverageCard from "./AverageCard";
import BalanceCard from "./BalanceCard";
import RotationInput from "./RotationInput";
import RotationDisplay from "./RotationDisplay";
import type { PlayNoriuchiState } from "@/app/hooks/usePlayNoriuchi";
import type { RecordSource } from "@prisma/client";
import { Play, Record, Store } from "@/types";
import type { BalanceState } from "@/app/hooks/useBalance";
import { expectedValue } from "@/lib/machine";
import { baseLabel, isRestart } from "@/lib/rotation";

type Props = {
  playId: string;
  initialPlay: Play;
  initialRecords: Record[];
  border: number | null;
  noriuchi: PlayNoriuchiState;
  store: Store | null; // 選択中の店舗
  balance: BalanceState;
  remaining: number; // その店舗の貯玉の残高（この記録の分を含む）
};

export default function RotationTable({
  playId,
  initialPlay,
  initialRecords,
  border,
  store,
  balance,
  remaining,
  noriuchi,
}: Props) {
  const {
    records,
    isSaving,
    inputTotal,
    setInputTotal,
    startCount,
    changeStartCount,
    saveStartCount,
    startCountFailed,
    source,
    setSource,
    average,
    error,
    handleAdd,
    handleRestart,
    handleDeleteLast,
    confirming,
    cancelConfirm,
    handleConfirm,
    lastDeleted,
    handleUndo,
  } = useRotationData(playId, initialPlay, initialRecords);

  // 大当たり後の再開は、回転数の記録に含めない
  const added = records.filter((r) => !isRestart(r));
  const rotations = added.reduce((sum, r) => sum + (r.diff ?? 0), 0);

  const countOf = (value: RecordSource) =>
    added.filter((r) => r.source === value).length;
  const counts = {
    cash: countOf("CASH"),
    balls: countOf("BALLS"),
    saved: countOf("SAVED"),
  };

  return (
    <div className="space-y-2 sm:space-y-4">
      <AverageCard
        average={average}
        border={border}
        expected={expectedValue(
          rotations,
          { cash: counts.cash, balls: counts.balls + counts.saved },
          border,
          store?.exchangeRate
        )}
      />
      {/* 記録を見ながら入力できるよう、スマホでも横に並べる */}
      <div className="grid grid-cols-2 gap-2 sm:gap-4">
        <RotationInput
          startCount={startCount}
          changeStartCount={changeStartCount}
          saveStartCount={saveStartCount}
          startCountFailed={startCountFailed}
          inputTotal={inputTotal}
          setInputTotal={setInputTotal}
          handleAdd={handleAdd}
          source={source}
          setSource={setSource}
          handleRestart={handleRestart}
          lastRecord={records.at(-1)}
          error={error}
          isSaving={isSaving}
        />
        <RotationDisplay
          records={records}
          isSaving={isSaving}
          handleDeleteLast={handleDeleteLast}
          lastDeleted={lastDeleted}
          handleUndo={handleUndo}
        />
      </div>
      {confirming && (
        <ConfirmDialog
          title="回転数は合っていますか？"
          text={`${baseLabel(records.at(-1))}から${confirming.diff.toLocaleString("ja-JP")}回増えて、累計${confirming.total.toLocaleString("ja-JP")}回になります。打ち間違いでなければ、このまま追加してください。`}
          submitLabel="このまま追加"
          isBusy={false}
          onSubmit={() => {
            cancelConfirm(); // 保存を待たずに閉じる
            startTransition(handleConfirm);
          }}
          onClose={cancelConfirm}
        />
      )}
      <BalanceCard
        balance={balance}
        counts={counts}
        store={store}
        remaining={remaining}
        noriuchi={noriuchi}
      />
    </div>
  );
}
