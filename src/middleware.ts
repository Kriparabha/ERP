import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'super_secret_session_signing_key_antigravity_2026'
);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow static assets, images, API routes, and standard favicon
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/uploads') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get('session');
  let user: { userId: string; role: string; name: string; permissions: string[] } | null = null;

  if (sessionCookie) {
    try {
      const { payload } = await jwtVerify(sessionCookie.value, JWT_SECRET);
      const decoded = payload as any;
      // Only recognize the session if permissions is a valid array (handles old cookies)
      if (decoded && Array.isArray(decoded.permissions)) {
        user = decoded;
      }
    } catch (err) {
      // Session is invalid or expired
    }
  }

  const isAdminRoute = pathname.startsWith('/admin');
  const isStudentRoute = pathname.startsWith('/student');
  const isLoginRoute = pathname === '/';

  // Authentication & Authorization Guards
  if (!user) {
    // Guest accessing protected area -> redirect to login page
    if (isAdminRoute || isStudentRoute) {
      return NextResponse.redirect(new URL('/', request.url));
    }
  } else {
    // Logged-in user accessing login page -> redirect to dashboard/portal
    if (isLoginRoute) {
      if (user.role === 'student' || user.permissions.includes('student:dashboard')) {
        return NextResponse.redirect(new URL('/student', request.url));
      } else {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
    }

    // Dynamic Permission & Role Checks
    if (isAdminRoute) {
      // If student tries to access admin route, redirect to student portal
      if (user.role === 'student') {
        return NextResponse.redirect(new URL('/student', request.url));
      }

      // General check: does the user have access to the admin dashboard at all?
      if (!user.permissions.includes('admin:dashboard')) {
        return NextResponse.redirect(new URL('/', request.url));
      }

      // Fine-grained checks:
      if (pathname.startsWith('/admin/students') && !user.permissions.includes('students:read')) {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
      if (pathname.startsWith('/admin/add-student') && !user.permissions.includes('students:write')) {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
      if (pathname.startsWith('/admin/fees') && !user.permissions.includes('fees:read')) {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
      if (pathname.startsWith('/admin/user-control') && !user.permissions.includes('system:settings')) {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
    }

    if (isStudentRoute) {
      if (!user.permissions.includes('student:dashboard')) {
        // If they are an admin, allow them to view `/student` (impersonation/review mode)
        if (user.permissions.includes('admin:dashboard')) {
          return NextResponse.next();
        }
        return NextResponse.redirect(new URL('/', request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - uploads (uploaded student photos)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|uploads|favicon.ico).*)',
  ],
};
