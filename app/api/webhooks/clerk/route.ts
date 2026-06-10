import { Webhook } from "svix"
import { headers } from "next/headers"
import prisma from "@/lib/prisma"

interface WebhookEvent {
  type: string
  data: {
    id: string
    email_addresses?: { email_address: string }[]
    first_name?: string
    last_name?: string
    [key: string]: unknown
  }
}

export async function POST(req: Request) {
  const payload = await req.text()
  const headerPayload = await headers()
  const svixId = headerPayload.get("svix-id")
  const svixTimestamp = headerPayload.get("svix-timestamp")
  const svixSignature = headerPayload.get("svix-signature")

  if (!svixId || !svixTimestamp || !svixSignature) {
    return Response.json({ error: "Missing svix headers" }, { status: 400 })
  }

  const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET!)
  let evt: WebhookEvent
  try {
    evt = wh.verify(payload, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as WebhookEvent
  } catch {
    return Response.json({ error: "Invalid signature" }, { status: 400 })
  }

  const { id, email_addresses, first_name, last_name } = evt.data
  const email = email_addresses?.[0]?.email_address || ""
  const name = `${first_name || ""} ${last_name || ""}`.trim() || email

  if (evt.type === "user.created" || evt.type === "user.updated") {
    await prisma.user.upsert({
      where: { id },
      update: { name, email },
      create: { id, name, email, role: "member" },
    })
  }

  if (evt.type === "user.deleted") {
    await prisma.user.delete({ where: { id } }).catch(() => {})
  }

  return Response.json({ ok: true })
}
