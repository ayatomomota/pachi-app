"use client";
import { useEffect, useState } from "react";
import { Machine, Play } from "@/types";
import { updatePlayField } from "./rotationActions";
import RotationLabel from "./RotationLabel";
import { FiCalendar, FiChevronDown, FiCpu } from "react-icons/fi";

type Props = {
  playId: string;
  initialPlay: Play;
  machines: Machine[];
};

// 遊戯情報（遊戯台、日付など）を表示するコンポーネント
export default function RotationInfo({ playId, initialPlay, machines }: Props) {
  const [userEnteredDate, setUserEnteredDate] = useState<string | null>(null);
  const [machineId, setMachineId] = useState<string>(
    initialPlay.machineId ?? ""
  );

  // --- stateの派生ロジック ---
  const initialDate = initialPlay?.playDate
    ? new Date(initialPlay.playDate).toISOString().split("T")[0]
    : "";

  const displayDate = userEnteredDate !== null ? userEnteredDate : initialDate;
  // ---

  useEffect(() => {
    // machineIdが空でない、かつDBのmachineIdと異なる場合のみDBを更新
    if (machineId && initialPlay?.machineId !== machineId) {
      updatePlayField(playId, { machineId: machineId });
    }
  }, [machineId, playId, initialPlay?.machineId]);

  useEffect(() => {
    // displayDateが空でない、かつDBのplayDateと異なる場合のみ更新
    if (displayDate && displayDate !== initialDate) {
      const convertedDate = new Date(displayDate);
      updatePlayField(playId, { playDate: convertedDate });
    }
  }, [displayDate, initialDate, playId]);

  return (
    <div className="card grid gap-4 p-5 sm:grid-cols-[auto_1fr]">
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
      <RotationLabel label="遊戯台" icon={<FiCpu className="h-3.5 w-3.5" />}>
        <div className="relative">
          <select
            value={machineId ?? ""}
            onChange={(e) => setMachineId(e.target.value)}
            className="input cursor-pointer appearance-none pr-10"
          >
            <option key="0" value="0">
              ---
            </option>
            {machines.map((machine) => (
              <option key={machine.id} value={machine.id}>
                {machine.name}
              </option>
            ))}
          </select>
          <FiChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        </div>
      </RotationLabel>
    </div>
  );
}
