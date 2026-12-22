"use client";
import { useEffect, useState } from "react";
import { Machine, Play } from "@/types";
import { updatePlayField } from "./rotationActions";
import RotationLabel from "./RotationLabel";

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
    <div className="bg-white shadow-md rounded-xl p-4 space-y-3">
      {/* 情報 */}
      <RotationLabel label="日付">
        <div className="w-fit">
          <input
            type="date"
            className={`rounded-lg border border-gray-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm hover:border-blue-400 transition-all duration-200 ${
              displayDate ? "text-gray-700" : "text-gray-400"
            }`}
            value={displayDate}
            onChange={(e) => setUserEnteredDate(e.target.value)}
          />
        </div>
      </RotationLabel>
      <RotationLabel label="遊戯台">
        <select
          value={machineId ?? ""}
          onChange={(e) => setMachineId(e.target.value)}
          className="w-full border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm hover:border-blue-400 transition-all duration-200"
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
      </RotationLabel>
    </div>
  );
}
