import { NextRequest, NextResponse } from "next/server"

export function proxy(request: NextRequest) {
  const session = request.cookies.get('better-auth.session_token')

  if (!session) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackURL', request.nextUrl.pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*']
}