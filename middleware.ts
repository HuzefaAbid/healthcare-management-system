import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value
  const { pathname } = request.nextUrl

  // Protected routes
  const protectedRoutes = ['/doctor/dashboard', '/patient/dashboard']
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))

  // Redirect to login if accessing protected route without token
  if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Redirect to appropriate dashboard if logged in and trying to access auth pages
  if (token && (pathname === '/login' || pathname === '/register')) {
    // Note: In production, you'd decode the JWT to check role
    // For now, we'll redirect to patient dashboard by default
    return NextResponse.redirect(new URL('/patient/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/doctor/:path*', '/patient/:path*', '/login', '/register'],
}
