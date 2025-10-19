import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  // Only protect admin routes
  if (!req.nextUrl.pathname.startsWith('/admin4621')) {
    return NextResponse.next()
  }

  // Skip authentication for login and change-password pages
  if (req.nextUrl.pathname === '/admin4621/login' || req.nextUrl.pathname === '/admin4621/change-password') {
    return NextResponse.next()
  }

  // Check for auth token in cookies
  const authToken = req.cookies.get('supabase-auth-token')?.value
  
  if (!authToken) {
    const loginUrl = new URL('/admin4621/login', req.url)
    return NextResponse.redirect(loginUrl)
  }

  // For now, basic token check - in a real app you'd verify the JWT
  // The actual auth verification will be done on the client side
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin4621/:path*']
}