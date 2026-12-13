import { NextResponse, type NextRequest } from "next/server"

import { MARKDOWN_NO_ENCONTRADA, markdownDe } from "@/lib/paginas"

/** Negociación de contenido: la misma URL sirve HTML, o markdown con `Accept: text/markdown`. */
export function proxy(request: NextRequest) {
  if (!request.headers.get("accept")?.includes("text/markdown"))
    return NextResponse.next()
  const markdown = markdownDe(request.nextUrl.pathname)
  return new NextResponse(markdown ?? MARKDOWN_NO_ENCONTRADA, {
    status: markdown ? 200 : 404,
    headers: { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" },
  })
}

export const config = { matcher: ["/((?!api|_next|.*\\..*).*)"] }
