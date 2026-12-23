"use server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { redirect } from "next/navigation";

// 遊戯記録を作成するアクション
// userId はクライアントから受け取らず、必ずサーバー側のセッションから決める
export async function handleAddPlay() {
  const user = await requireUser();
  const play = await prisma.play.create({
    data: { userId: user.id },
    select: { id: true },
  });
  redirect(`/play/${play.id}`);
}
