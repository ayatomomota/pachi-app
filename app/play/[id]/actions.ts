import { prisma } from "@/lib/prisma";

// 本人の遊戯記録のみ取得する（他人の ID を指定しても null）
export const getPlay = async (id: string, userId: string) => {
  const play = await prisma.play.findFirst({
    where: { id, userId },
    include: {
      records: {
        orderBy: {
          createdAt: "asc",
        },
      },
      machine: true,
    },
  });
  return play;
};

export const getMachines = async () => {
  const machines = await prisma.machine.findMany();
  return machines;
};
