import { auth } from "@clerk/nextjs/server"
import prisma from "@/lib/prisma"

export async function PATCH(req: Request) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const currentUser = await prisma.user.findUnique({ where: { id: userId } })
  if (currentUser?.role !== "pasteur") {
    return Response.json({ error: "Forbidden" }, { status: 403 })
  }

  const { userId: targetId, role } = await req.json()
  if (!targetId || !role) {
    return Response.json({ error: "Missing fields" }, { status: 400 })
  }

  if (!["member", "responsable", "pasteur"].includes(role)) {
    return Response.json({ error: "Invalid role" }, { status: 400 })
  }

  await prisma.user.update({
    where: { id: targetId },
    data: { role },
  })

  return Response.json({ ok: true })
}
