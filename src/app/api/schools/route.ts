import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getSchools, createSchool, updateSchool, deleteSchool } from '@/lib/db';
import { verifySessionToken } from '@/lib/auth';

async function checkAdminAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get('session')?.value;
  if (!token) return null;
  const session = await verifySessionToken(token);
  if (!session || session.role !== 'admin') return null;
  return session;
}

export async function GET() {
  try {
    const list = await getSchools();
    return NextResponse.json({ success: true, schools: list });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch schools' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!await checkAdminAuth()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const data = await request.json();
    const { id, name, code, campus_id, dean_name, description, status } = data;
    if (!id || !name || !campus_id) {
      return NextResponse.json({ error: 'Missing required fields (id, name, campus_id)' }, { status: 400 });
    }
    const created = await createSchool({ id, name, code, campus_id, dean_name, description, status: status || 'Active' });
    return NextResponse.json({ success: true, school: created });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create school' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    if (!await checkAdminAuth()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Missing id query parameter' }, { status: 400 });
    }
    const updates = await request.json();
    const updated = await updateSchool(id, updates);
    return NextResponse.json({ success: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update school' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    if (!await checkAdminAuth()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Missing id query parameter' }, { status: 400 });
    }
    const deleted = await deleteSchool(id);
    return NextResponse.json({ success: deleted });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete school' }, { status: 500 });
  }
}
