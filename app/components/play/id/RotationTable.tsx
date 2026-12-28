"use client";
import { useRotationData } from "../../../hooks/useRotationData";
import AverageCard from "./AverageCard";
import BalanceCard from "./BalanceCard";
import RotationInput from "./RotationInput";
import RotationDisplay from "./RotationDisplay";
import type { PlayNoriuchiState } from "@/app/hooks/usePlayNoriuchi";
import { Play, Record } from "@/types";
import { expectedValue } from "@/lib/machine";
import { isRestart } from "@/lib/rotation";

type Props = {
  playId: string;
  initialPlay: Play;
  initialRecords: Record[];
  border: number | null;
  noriuchi: PlayNoriuchiState;
};

export default function RotationTable({
  playId,
  initialPlay,
  initialRecords,
  border,
  noriuchi,
}: Props) {
  const {
    records,
    isSaving,
    inputTotal,
    setInputTotal,
    startCount,
    setStartCount,
    average,
    error,
    handleAdd,
    handleRestart,
    handleDeleteLast,
  } = useRotationData(playId, initialPlay, initialRecords);

  // 大当たり後の再開は、回転数の記録に含めない
  const added = records.filter((r) => !isRestart(r));
  const rotations = added.reduce((sum, r) => sum + (r.diff ?? 0), 0);

  return (
    <div className="space-y-2 sm:space-y-4">
      <AverageCard
        average={average}
        border={border}
        expected={expectedValue(rotations, added.length, border)}
      />
      {/* 記録を見ながら入力できるよう、スマホでも横に並べる */}
      <div className="grid grid-cols-2 gap-2 sm:gap-4">
        <RotationInput
          startCount={startCount}
          setStartCount={setStartCount}
          inputTotal={inputTotal}
          setInputTotal={setInputTotal}
          handleAdd={handleAdd}
          handleRestart={handleRestart}
          lastRecord={records.at(-1)}
          error={error}
          isSaving={isSaving}
        />
        <RotationDisplay
          records={records}
          isSaving={isSaving}
          handleDeleteLast={handleDeleteLast}
        />
      </div>
      <BalanceCard
        play={initialPlay}
        addedCount={added.length}
        noriuchi={noriuchi}
      />
    </div>
  );
}
