import { NextResponse } from 'next/server';
import { getUserAccounts, updateUserRole } from '@/lib/db';

export async function GET() {
  try {
    const users = await getUserAccounts();
    // Exclude password hashes for security
    const cleanUsers = users.map(u => {
      const { password_hash, ...clean } = u as any;
      return clean;
    });
    return NextResponse.json({ success: true, users: cleanUsers });
  } catch (err: any) {
    console.error('GET /api/permissions/users error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { id, role } = await request.json();

    if (!id || !role) {
      return NextResponse.json({ success: false, error: 'Missing user ID or role parameters' }, { status: 400 });
    }

    const success = await updateUserRole(id, role);
    if (!success) {
      return NextResponse.json({ success: false, error: 'User not found or role update failed' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('POST /api/permissions/users error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
