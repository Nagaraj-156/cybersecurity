import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// Routes that require authentication
const protectedRoutes = ["/dashboard", "/profile", "/quiz/results"]

// Routes that should redirect to dashboard if already authenticated
const authRoutes = ["/login", "/register"]

export function middleware(request: NextRequest) {
  const token = request.cookies.get("auth-token")?.value
  const { pathname } = request.nextUrl

  // Check if user is authenticated
  let isAuthenticated = false
  if (token) {
    try {
      // Simple token validation
      const tokenData = Buffer.from(token, "base64").toString("utf-8")
      const payload = JSON.parse(tokenData)

      // Check if token is expired
      if (payload.exp > Math.floor(Date.now() / 1000)) {
        isAuthenticated = true
      }
    } catch (error) {
      // Token is invalid, clear it
      const response = NextResponse.next()
      response.cookies.delete("auth-token")
      return response
    }
  }

  // Redirect authenticated users away from auth pages
  if (isAuthenticated && authRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  // Redirect unauthenticated users from protected routes
  if (!isAuthenticated && protectedRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
