import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getBatches, createBatch } from '@/lib/db';
import { verifySessionToken } from '@/lib/auth';

export async function GET() {
  try {
    const list = await getBatches();
    return NextResponse.json({ success: true, batches: list });
  } catch (err: any) {
    console.error('Batches GET API error:', err);
    return NextResponse.json({ error: 'Failed to fetch batches list' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    // Authenticate Admin
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized: Session missing' }, { status: 401 });
    }

    const session = await verifySessionToken(token);
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 401 });
    }

    const data = await request.json();
    const { id, name } = data;

    if (!id || !name) {
      return NextResponse.json({ error: 'Missing required batch fields (id, name)' }, { status: 400 });
    }

    const created = await createBatch({ id, name });
    return NextResponse.json({ success: true, batch: created });
  } catch (err: any) {
    console.error('Batches POST API error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create batch' }, { status: 500 });
  }
}
