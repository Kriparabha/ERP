import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getBatchesStructural, createBatchStructural, updateBatchStructural, deleteBatchStructural } from '@/lib/db';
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
    const list = await getBatchesStructural();
    return NextResponse.json({ success: true, batches: list });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch batches' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!await checkAdminAuth()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const data = await request.json();
    const { id, name, code, academic_year_id, intake_capacity, status } = data;
    if (!id || !name || !academic_year_id) {
      return NextResponse.json({ error: 'Missing required fields (id, name, academic_year_id)' }, { status: 400 });
    }
    const created = await createBatchStructural({ id, name, code, academic_year_id, intake_capacity: parseInt(intake_capacity, 10) || 0, status: status || 'Active' });
    return NextResponse.json({ success: true, batch: created });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create batch' }, { status: 500 });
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
    if (updates.intake_capacity !== undefined) {
      updates.intake_capacity = parseInt(updates.intake_capacity, 10) || 0;
    }
    const updated = await updateBatchStructural(id, updates);
    return NextResponse.json({ success: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update batch' }, { status: 500 });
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
    const deleted = await deleteBatchStructural(id);
    return NextResponse.json({ success: deleted });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete batch' }, { status: 500 });
  }
}
