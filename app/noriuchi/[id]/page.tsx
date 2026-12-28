import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BackLink from "@/app/components/common/BackLink";
import NoriuchiDetail from "@/app/components/noriuchi/NoriuchiDetail";
import { requireUser } from "@/lib/auth";
import { getNoriuchi } from "@/lib/noriuchiData";

export const metadata: Metadata = { title: "ノリ打ち | パチンコ記録" };

type Props = { params: Promise<{ id: string }> };

export default async function NoriuchiPage({ params }: Props) {
  const [{ id }, user] = await Promise.all([params, requireUser()]);
  const view = await getNoriuchi(id, user.id);
  if (!view) notFound();

  return (
    <div className="page max-w-3xl">
      <BackLink href="/play">遊技履歴に戻る</BackLink>
      <NoriuchiDetail initial={view} />
    </div>
  );
}
