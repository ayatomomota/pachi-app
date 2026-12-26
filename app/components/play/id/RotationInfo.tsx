"use client";
import { useEffect, useState } from "react";
import { Machine, Play } from "@/types";
import { updatePlayField } from "./rotationActions";
import MachinePicker from "./MachinePicker";
import RotationLabel from "./RotationLabel";
import { FiCalendar, FiCpu } from "react-icons/fi";

type Props = {
  playId: string;
  initialPlay: Play;
  machines: Machine[];
  machineId: string;
  setMachineId: (machineId: string) => void;
};

// 遊技情報（遊技台、日付など）を表示するコンポーネント
export default function RotationInfo({
  playId,
  initialPlay,
  machines,
  machineId,
  setMachineId,
}: Props) {
  const [userEnteredDate, setUserEnteredDate] = useState<string | null>(null);

  // --- stateの派生ロジック ---
  const initialDate = initialPlay?.playDate
    ? new Date(initialPlay.playDate).toISOString().split("T")[0]
    : "";

  const displayDate = userEnteredDate !== null ? userEnteredDate : initialDate;
  // ---

  // 空文字なら未設定に戻す
  const handleMachineChange = (value: string) => {
    setMachineId(value);
    updatePlayField(playId, { machineId: value || null });
  };

  useEffect(() => {
    // displayDateが空でない、かつDBのplayDateと異なる場合のみ更新
    if (displayDate && displayDate !== initialDate) {
      const convertedDate = new Date(displayDate);
      updatePlayField(playId, { playDate: convertedDate });
    }
  }, [displayDate, initialDate, playId]);

  return (
    // 遊技台の候補が下のカードに隠れないよう、重なり順を上げる
    <div className="card relative z-10 grid gap-4 p-5 sm:grid-cols-[auto_1fr]">
      <RotationLabel label="日付" icon={<FiCalendar className="h-3.5 w-3.5" />}>
        <input
          type="date"
          className={`input sm:w-44 ${
            displayDate ? "text-slate-900" : "text-slate-400"
          }`}
          value={displayDate}
          onChange={(e) => setUserEnteredDate(e.target.value)}
        />
      </RotationLabel>
      <RotationLabel label="遊技台" icon={<FiCpu className="h-3.5 w-3.5" />}>
        <MachinePicker
          machines={machines}
          machineId={machineId}
          onChange={handleMachineChange}
        />
      </RotationLabel>
    </div>
  );
}
