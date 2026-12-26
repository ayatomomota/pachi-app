"use client";
import { useRotationData } from "../../../hooks/useRotationData";
import AverageCard from "./AverageCard";
import RotationInput from "./RotationInput";
import RotationDisplay from "./RotationDisplay";
import { Play, Record } from "@/types";

type Props = {
  playId: string;
  initialPlay: Play;
  initialRecords: Record[];
  border: number | null;
  children?: React.ReactNode; // 入力欄と記録一覧の下に表示する内容
};

export default function RotationTable({
  playId,
  initialPlay,
  initialRecords,
  border,
  children,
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
    handleRestart,
    handleDeleteLast,
  } = useRotationData(playId, initialPlay, initialRecords);

  return (
    <div className="space-y-2 sm:space-y-4">
      <AverageCard average={average} border={border} />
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
          isLoadingRecords={isLoadingRecords}
          records={records}
          isSaving={isSaving}
          handleDeleteLast={handleDeleteLast}
        />
      </div>
      {children}
    </div>
  );
}
