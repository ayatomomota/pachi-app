"use server";
import RotationInfo from "@/app/components/play/id/RotationInfo";
import RotationTable from "@/app/components/play/id/RotationTable";
import { notFound } from "next/navigation";
import { getMachines, getPlay } from "./actions";

type Props = {
  params: {
    id: string;
  };
};

export default async function PlayEditPage({ params }: Props) {
  const { id } = await params;

  // 遊戯情報を取得
  const play = await getPlay(id);

  // 機種情報を取得
  const machines = await getMachines();

  if (!play) {
    notFound();
  }

  return (
    <div className="p-4 space-y-4 max-w-4xl mx-auto">
      <RotationInfo playId={id} initialPlay={play} machines={machines} />
      <RotationTable
        playId={id}
        initialPlay={play}
        initialRecords={play.records}
      />
    </div>
  );
}
