import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/auth';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get('session')?.value;

    if (!sessionToken) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const decoded = await verifySessionToken(sessionToken);
    if (!decoded) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    // Dynamic Role Permission Fetch:
    // If it's a staff/admin user, fetch latest role permissions from DB
    const { getRoleByName } = await import('@/lib/db');
    let permissions = decoded.permissions || [];
    
    if (decoded.role && decoded.role !== 'student') {
      const roleData = await getRoleByName(decoded.role);
      if (roleData) {
        permissions = roleData.permissions;
      }
    }

    const response = NextResponse.json({ authenticated: true, user: { ...decoded, permissions } });

    // Slide/refresh cookie if permissions modified
    if (JSON.stringify(decoded.permissions) !== JSON.stringify(permissions)) {
      const { createSessionToken } = await import('@/lib/auth');
      const newToken = await createSessionToken({
        ...decoded,
        permissions
      });
      response.cookies.set({
        name: 'session',
        value: newToken,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 2 * 60 * 60, // 2 hours
        sameSite: 'lax',
      });
    }

    return response;
  } catch (err) {
    console.error('Session me API error:', err);
    return NextResponse.json({ authenticated: false }, { status: 500 });
  }
}
