"use client";
import { useState } from "react";
import Link from "next/link";
import { FiChevronRight } from "react-icons/fi";
import type { NoriuchiView } from "@/lib/noriuchi";
import ErrorAlert from "./ErrorAlert";
import PlayFacts from "./PlayFacts";
import { send } from "./send";
import Switch from "./Switch";

// 記録が自動で含まれるかの案内
const DAY_NOTES = {
  past: "過去の日のノリ打ちなので、自動では含まれません。記録を追加するには、日付をこの日に変えてから、ここでオンにしてください。",
  today: "これから作成する記録は、自動で含まれます。",
  future: "この日になってから作成する記録は、自動で含まれます。",
};

type Props = {
  view: NoriuchiView;
  reload: () => Promise<unknown>;
};

// 自分のその日の記録。1 件ずつ、ノリ打ちに含めるかを選ぶ
export default function OwnPlays({ view, reload }: Props) {
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggle = async (playId: string, included: boolean) => {
    setSavingId(playId);
    const { error } = await send(`/api/play/${playId}/noriuchi`, "PUT", {
      noriuchiId: included ? view.id : null,
    });
    await reload();
    setError(error ?? null);
    setSavingId(null);
  };

  return (
    <section className="card card-pad" aria-labelledby="own-plays-title">
      <h2 id="own-plays-title" className="card-title">
        自分のこの日の記録
      </h2>
      <p className="mt-0.5 text-xs text-slate-500">
        {view.ownPlays.length === 0
          ? "この日の記録はまだありません。"
          : view.isSettled
            ? "精算済みのため、変更できません。"
            : "オンにした記録だけを、収支の合計に含めます。"}
        {!view.isSettled && DAY_NOTES[view.day]}
      </p>
      {view.ownPlays.length > 0 && (
        <ul className="mt-2 divide-y divide-slate-100">
          {view.ownPlays.map((play) => (
            <li key={play.id} className="flex items-center gap-3 py-2 last:pb-0">
              <Link
                href={`/play/${play.id}`}
                className="flex min-w-0 flex-1 items-center gap-1"
              >
                <PlayFacts play={play} />
                <FiChevronRight className="h-4 w-4 shrink-0 text-slate-300" aria-hidden />
              </Link>
              {play.elsewhere ? (
                <span className="shrink-0 text-xs text-slate-500">
                  別のノリ打ち
                </span>
              ) : (
                <Switch
                  label={`${play.machine ?? "遊技台 未設定"}をノリ打ちに含める`}
                  checked={play.included}
                  disabled={view.isSettled || savingId !== null}
                  onChange={(checked) => void toggle(play.id, checked)}
                />
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-2 empty:hidden">
        <ErrorAlert message={error} />
      </div>
    </section>
  );
}
