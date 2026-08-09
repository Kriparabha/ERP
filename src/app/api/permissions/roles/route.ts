import { NextResponse } from 'next/server';
import { getRoles, updateRole } from '@/lib/db';

export async function GET() {
  try {
    const roles = await getRoles();
    return NextResponse.json({ success: true, roles });
  } catch (err: any) {
    console.error('GET /api/permissions/roles error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { name, description, permissions } = await request.json();

    if (!name || !Array.isArray(permissions)) {
      return NextResponse.json({ success: false, error: 'Missing required configuration parameters' }, { status: 400 });
    }

    const success = await updateRole(name, description || '', permissions);
    if (!success) {
      return NextResponse.json({ success: false, error: 'Role not found or update failed' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('POST /api/permissions/roles error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
