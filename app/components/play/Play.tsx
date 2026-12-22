"use client";

import Link from "next/link";
import { FiLogIn } from "react-icons/fi";
import PlayListHeader from "@/app/components/play/PlayListHeader";
import PlayList from "@/app/components/play/PlayList";
import { usePlayList } from "@/app/hooks/usePlayList";
import { PlaySummary } from "@/types";

type Props = {
  userId: string | null;
  initialPlays: PlaySummary[];
};

const Play = ({ userId, initialPlays }: Props) => {
  const { plays, handleDelete } = usePlayList(initialPlays);

  return (
    <div className="page space-y-6">
      <PlayListHeader userId={userId} plays={plays} />
      {userId ? (
        <PlayList plays={plays} handleDelete={handleDelete} />
      ) : (
        <div className="card flex flex-col items-center gap-4 px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:text-indigo-400">
            <FiLogIn className="h-6 w-6" />
          </span>
          <p className="text-sm text-slate-500">
            記録を見るにはログインしてください。
          </p>
          <Link href="/auth/login" className="btn btn-primary">
            ログイン
          </Link>
        </div>
      )}
    </div>
  );
};

export default Play;
