import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getSessions, createSession, updateSession, deleteSession } from '@/lib/db';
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
    const list = await getSessions();
    return NextResponse.json({ success: true, sessions: list });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!await checkAdminAuth()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const data = await request.json();
    const { id, name, code, academic_year_id, start_date, end_date, status } = data;
    if (!id || !name || !academic_year_id) {
      return NextResponse.json({ error: 'Missing required fields (id, name, academic_year_id)' }, { status: 400 });
    }
    const created = await createSession({ id, name, code, academic_year_id, start_date, end_date, status: status || 'Active' });
    return NextResponse.json({ success: true, session: created });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create session' }, { status: 500 });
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
    const updated = await updateSession(id, updates);
    return NextResponse.json({ success: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update session' }, { status: 500 });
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
    const deleted = await deleteSession(id);
    return NextResponse.json({ success: deleted });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete session' }, { status: 500 });
  }
}
