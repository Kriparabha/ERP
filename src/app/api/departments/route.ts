import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getDepartments, createDepartment, updateDepartment, deleteDepartment } from '@/lib/db';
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
    const list = await getDepartments();
    return NextResponse.json({ success: true, departments: list });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch departments' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!await checkAdminAuth()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const data = await request.json();
    const { id, name, code, school_id, campus_id, hod_name, description, status } = data;
    if (!id || !name || !school_id || !campus_id) {
      return NextResponse.json({ error: 'Missing required fields (id, name, school_id, campus_id)' }, { status: 400 });
    }
    const created = await createDepartment({ id, name, code, school_id, campus_id, hod_name, description, status: status || 'Active' });
    return NextResponse.json({ success: true, department: created });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create department' }, { status: 500 });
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
    const updated = await updateDepartment(id, updates);
    return NextResponse.json({ success: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update department' }, { status: 500 });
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
    const deleted = await deleteDepartment(id);
    return NextResponse.json({ success: deleted });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete department' }, { status: 500 });
  }
}
