import { readFile } from "node:fs/promises"
import { join } from "node:path"

// Any address under /lbcarquitectura that is not one of its files gets that site's own 404 page.
export async function GET() {
  const html = await readFile(join(process.cwd(), "public/lbcarquitectura/404.html"), "utf8")
  return new Response(html, { status: 404, headers: { "content-type": "text/html; charset=utf-8" } })
}
