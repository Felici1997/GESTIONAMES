import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function GET() {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const currentUser = await prisma.user.findUnique({ where: { id: userId } })
  if (currentUser?.role !== "pasteur") {
    return Response.json({ error: "Forbidden" }, { status: 403 })
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
  })
  return Response.json(users)
}
