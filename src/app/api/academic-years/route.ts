import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getAcademicYears, createAcademicYear, updateAcademicYear, deleteAcademicYear } from '@/lib/db';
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
    const list = await getAcademicYears();
    return NextResponse.json({ success: true, academicYears: list });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch academic years' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!await checkAdminAuth()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const data = await request.json();
    const { id, name, code, start_date, end_date, status } = data;
    if (!id || !name) {
      return NextResponse.json({ error: 'Missing required fields (id, name)' }, { status: 400 });
    }
    const created = await createAcademicYear({ id, name, code, start_date, end_date, status: status || 'Active' });
    return NextResponse.json({ success: true, academicYear: created });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create academic year' }, { status: 500 });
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
    const updated = await updateAcademicYear(id, updates);
    return NextResponse.json({ success: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update academic year' }, { status: 500 });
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
    const deleted = await deleteAcademicYear(id);
    return NextResponse.json({ success: deleted });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete academic year' }, { status: 500 });
  }
}
