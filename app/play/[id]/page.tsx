import RotationInfo from "@/app/components/play/id/RotationInfo";
import RotationTable from "@/app/components/play/id/RotationTable";
import { notFound } from "next/navigation";
import Link from "next/link";
import { FiChevronLeft } from "react-icons/fi";
import { getPlayDetail } from "./actions";
import { requireUser } from "@/lib/auth";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function PlayEditPage({ params }: Props) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);

  const detail = await getPlayDetail(id, user.id);
  if (!detail) {
    notFound();
  }
  const { play, machines } = detail;

  return (
    <div className="page max-w-3xl space-y-5">
      <div>
        <Link
          href="/play"
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
        >
          <FiChevronLeft className="h-4 w-4" />
          遊戯履歴に戻る
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          回転数の記録
        </h1>
      </div>
      <RotationInfo playId={id} initialPlay={play} machines={machines} />
      <RotationTable
        playId={id}
        initialPlay={play}
        initialRecords={play.records}
      />
    </div>
  );
}
