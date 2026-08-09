import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getProgramOfferings, createProgramOffering, updateProgramOffering, deleteProgramOffering } from '@/lib/db';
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
    const list = await getProgramOfferings();
    return NextResponse.json({ success: true, programOfferings: list });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch program offerings' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!await checkAdminAuth()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const data = await request.json();
    const { id, program_id, academic_year_id, batch_id, campus_id, status } = data;
    if (!id || !program_id || !academic_year_id || !batch_id || !campus_id) {
      return NextResponse.json({ error: 'Missing required fields (id, program_id, academic_year_id, batch_id, campus_id)' }, { status: 400 });
    }
    const created = await createProgramOffering({ id, program_id, academic_year_id, batch_id, campus_id, status: status || 'Active' });
    return NextResponse.json({ success: true, programOffering: created });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create program offering' }, { status: 500 });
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
    const updated = await updateProgramOffering(id, updates);
    return NextResponse.json({ success: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update program offering' }, { status: 500 });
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
    const deleted = await deleteProgramOffering(id);
    return NextResponse.json({ success: deleted });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete program offering' }, { status: 500 });
  }
}
