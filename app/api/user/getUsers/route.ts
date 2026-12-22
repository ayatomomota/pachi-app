import { prisma } from "@/lib/prisma";

export const GET = async (req: Request) => {
  const users = await prisma.user.findMany({
    orderBy: { id: "asc" },
  });
  return new Response(JSON.stringify(users), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
