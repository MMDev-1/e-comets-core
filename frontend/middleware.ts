import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require authentication
const PROTECTED_PATHS = ['/dashboard', '/admin'];
// Auth pages — redirect away if already logged in
const AUTH_PATHS = ['/merchant/auth', '/admin/auth'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Read token from cookie (set by the app on login for SSR awareness)
  // Primary token storage is localStorage, but we mirror it as a cookie too.
  const token = request.cookies.get('auth_token')?.value;

  const isProtected = PROTECTED_PATHS.some(p => pathname.startsWith(p));
  const isAuthPage = AUTH_PATHS.some(p => pathname.startsWith(p));

  if (isProtected && !token) {
    const isAdmin = pathname.startsWith('/admin');
    const loginUrl = new URL(isAdmin ? '/admin/auth' : '/merchant/auth', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage && token) {
    // Already logged in — send to appropriate dashboard
    const dest = new URL(pathname.startsWith('/admin') ? '/admin' : '/dashboard', request.url);
    return NextResponse.redirect(dest);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/admin/:path*',
    '/merchant/auth',
    '/admin/auth',
  ],
};
