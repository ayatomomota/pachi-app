"use client";
import { useRotationData } from "../../../hooks/useRotationData";
import RotationInput from "./RotationInput";
import RotationDisplay from "./RotationDisplay";
import { Play, Record } from "@/types";

type Props = {
  playId: string;
  initialPlay: Play;
  initialRecords: Record[];
  border: number | null;
};

export default function RotationTable({
  playId,
  initialPlay,
  initialRecords,
  border,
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
    isLoadingRecords,
    handleAdd,
    handleDeleteLast,
  } = useRotationData(playId, initialPlay, initialRecords);

  return (
    <div className="space-y-4">
      <RotationInput
        startCount={startCount}
        setStartCount={setStartCount}
        inputTotal={inputTotal}
        setInputTotal={setInputTotal}
        handleAdd={handleAdd}
        average={average}
        border={border}
        error={error}
        isSaving={isSaving}
      />
      <RotationDisplay
        isLoadingRecords={isLoadingRecords}
        records={records}
        isSaving={isSaving}
        handleDeleteLast={handleDeleteLast}
      />
    </div>
  );
}
