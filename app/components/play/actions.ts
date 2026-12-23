"use server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { todayAsPlayDate } from "@/lib/date";
import { redirect } from "next/navigation";

// 遊戯記録を作成するアクション（遊戯日の初期値は日本時間の今日。後から変更できる）
// userId はクライアントから受け取らず、必ずサーバー側のセッションから決める
export async function handleAddPlay() {
  const user = await requireUser();
  const play = await prisma.play.create({
    data: { userId: user.id, playDate: todayAsPlayDate() },
    select: { id: true },
  });
  redirect(`/play/${play.id}`);
}
