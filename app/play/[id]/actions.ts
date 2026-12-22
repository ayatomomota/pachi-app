import { prisma } from "@/lib/prisma";

export const getPlay = async (id: string) => {
  const play = await prisma.play.findUnique({
    where: { id },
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
