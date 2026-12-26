"use client";
import { useState } from "react";
import Link from "next/link";
import { FiChevronLeft } from "react-icons/fi";
import { Machine, Play, Store } from "@/types";
import BalanceCard from "./BalanceCard";
import RotationInfo from "./RotationInfo";
import RotationTable from "./RotationTable";

type Props = {
  play: Play;
  machines: Machine[];
  stores: Store[];
  notice?: React.ReactNode;
};

// 記録詳細の画面（記録詳細ページと、新しい記録を作成した直後の表示で共通）
export default function PlayDetail({ play, machines, stores, notice }: Props) {
  const [machineId, setMachineId] = useState(play.machineId ?? "");
  const border = machines.find((m) => m.id === machineId)?.border ?? null;

  return (
    <div className="page max-w-3xl space-y-2 sm:space-y-5">
      <div className="flex items-center justify-between gap-3 sm:block">
        <Link
          href="/play"
          className="inline-flex items-center gap-1 py-1 text-sm font-medium text-slate-500 transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
        >
          <FiChevronLeft className="h-4 w-4" />
          遊技履歴に戻る
        </Link>
        <h1 className="text-sm font-bold tracking-tight text-slate-900 sm:mt-2 sm:text-3xl">
          回転数の記録
        </h1>
      </div>
      {notice}
      <RotationInfo
        playId={play.id}
        initialPlay={play}
        machines={machines}
        stores={stores}
        machineId={machineId}
        setMachineId={setMachineId}
      />
      <RotationTable
        playId={play.id}
        initialPlay={play}
        initialRecords={play.records}
        border={border}
      >
        <BalanceCard play={play} />
      </RotationTable>
    </div>
  );
}
