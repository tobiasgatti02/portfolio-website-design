import nodemailer from "nodemailer"
import { z } from "zod"

const EMAIL = "tobiasgatti02@gmail.com"
const Message = z.object({
  email: z.string().trim().email().max(200),
  subject: z.string().trim().min(1).max(150).transform((text) => text.replace(/\s+/g, " ")),
  message: z.string().trim().min(1).max(5000),
  website: z.string().optional(),
})

// A light brake per server instance, so one visitor cannot flood the inbox.
const LIMIT = 5, WINDOW = 10 * 60 * 1000
const recent = new Map<string, number[]>()
function tooMany(visitor: string) {
  const now = Date.now()
  if (recent.size > 1000) recent.clear()
  const times = (recent.get(visitor) ?? []).filter((time) => now - time < WINDOW)
  recent.set(visitor, [...times, now])
  return times.length >= LIMIT
}

/** Sends a message from the contact sheet to Tobias's inbox, through his own Gmail. Needs SMTP_PASSWORD, a Google app password. */
export async function POST(request: Request) {
  const origin = request.headers.get("origin")
  if (origin && URL.parse(origin)?.host !== request.headers.get("host")) return Response.json({ error: "origin" }, { status: 403 })

  const parsed = Message.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400 })
  const { email, subject, message, website } = parsed.data
  // Only a bot fills the hidden field: let it believe it worked.
  if (website) return Response.json({ ok: true })
  if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local")) return Response.json({ error: "limit" }, { status: 429 })

  // Google shows app passwords in groups separated by spaces.
  const pass = process.env.SMTP_PASSWORD?.replace(/\s/g, "")
  if (!pass) {
    console.error("SMTP_PASSWORD is missing: the message was not sent")
    return Response.json({ error: "unavailable" }, { status: 503 })
  }
  const port = Number(process.env.SMTP_PORT ?? 465)
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "smtp.gmail.com", port, secure: port === 465, auth: { user: EMAIL, pass },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000,
  })
  try {
    await transport.sendMail({ from: { name: "Portfolio", address: EMAIL }, to: EMAIL, replyTo: email, subject, text: `${message}\n\n${email}` })
  } catch (error) {
    console.error("The message was not sent:", error instanceof Error ? error.message : error)
    return Response.json({ error: "failed" }, { status: 502 })
  }
  return Response.json({ ok: true })
}
