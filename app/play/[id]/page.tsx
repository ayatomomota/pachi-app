import PlayDetail from "@/app/components/play/id/PlayDetail";
import { notFound } from "next/navigation";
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

  return (
    <PlayDetail
      play={detail.play}
      machines={detail.machines}
      stores={detail.stores}
      noriuchi={detail.noriuchi}
    />
  );
}
