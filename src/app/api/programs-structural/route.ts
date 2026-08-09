import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getProgramsStructural, createProgramStructural, updateProgramStructural, deleteProgramStructural } from '@/lib/db';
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
    const list = await getProgramsStructural();
    return NextResponse.json({ success: true, programs: list });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch programs' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!await checkAdminAuth()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const data = await request.json();
    const { id, name, code, department_id, school_id, duration_years, description, status } = data;
    if (!id || !name || !department_id || !school_id) {
      return NextResponse.json({ error: 'Missing required fields (id, name, department_id, school_id)' }, { status: 400 });
    }
    const created = await createProgramStructural({ id, name, code, department_id, school_id, duration_years: parseInt(duration_years, 10) || 0, description, status: status || 'Active' });
    return NextResponse.json({ success: true, program: created });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create program' }, { status: 500 });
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
    if (updates.duration_years !== undefined) {
      updates.duration_years = parseInt(updates.duration_years, 10) || 0;
    }
    const updated = await updateProgramStructural(id, updates);
    return NextResponse.json({ success: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update program' }, { status: 500 });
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
    const deleted = await deleteProgramStructural(id);
    return NextResponse.json({ success: deleted });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete program' }, { status: 500 });
  }
}
