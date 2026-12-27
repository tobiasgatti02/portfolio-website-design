import { NextRequest, NextResponse } from "next/server"
import { inferLocale } from "./app/locale"

export function proxy(request: NextRequest) {
  const segments = request.nextUrl.pathname.split("/").filter(Boolean)
  const named = segments[0] === "webs" ? segments[1] : segments[0]
  // Addresses without a language, such as a mistyped one, use the visitor's own.
  const locale = named === "es" || named === "en" ? named
    : inferLocale(request.cookies.get("tg-lang")?.value, request.headers.get("x-vercel-ip-country"), request.headers.get("accept-language"))
  const headers = new Headers(request.headers)
  headers.set("x-page-locale", locale)
  return NextResponse.next({ request: { headers } })
}

// Every page, but not the API, the build or files.
export const config = { matcher: ["/((?!api/|_next/|_vercel/|.*\\..*).*)"] }
