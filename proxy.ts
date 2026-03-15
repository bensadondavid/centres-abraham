import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"

export async function proxy(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  })

  if (!session) {
    const loginUrl = new URL("/login", request.url)
    const callbackURL = `${request.nextUrl.pathname}${request.nextUrl.search}`

    loginUrl.searchParams.set("callbackURL", callbackURL)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*"],
}