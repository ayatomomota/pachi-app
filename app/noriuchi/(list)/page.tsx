import type { Metadata } from "next";
import NoriuchiIntro from "@/app/components/noriuchi/NoriuchiIntro";
import NoriuchiLink from "@/app/components/noriuchi/NoriuchiLink";
import NoriuchiStart from "@/app/components/noriuchi/NoriuchiStart";
import { requireUser } from "@/lib/auth";
import { todayAsPlayDate } from "@/lib/date";
import { getNoriuchiSummaries, toDateKey } from "@/lib/noriuchiData";

export const metadata: Metadata = { title: "ノリ打ち | パチンコ記録" };

// ノリ打ちの一覧（参加したものだけ）と、作成・参加
export default async function NoriuchiListPage() {
  const user = await requireUser();
  const items = await getNoriuchiSummaries(user.id);

  return (
    <div className="page max-w-3xl">
      <NoriuchiIntro />
      <NoriuchiStart today={toDateKey(todayAsPlayDate())} />
      {items.length > 0 && (
        <section className="mt-4 sm:mt-6" aria-labelledby="noriuchi-list">
          <h2 id="noriuchi-list" className="card-title mb-2 px-1">
            これまでのノリ打ち
          </h2>
          <ul className="space-y-2">
            {items.map((item) => (
              <li key={item.id}>
                <NoriuchiLink item={item} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
