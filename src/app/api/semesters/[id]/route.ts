import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { updateSemester, deleteSemester } from '@/lib/db';
import { verifySessionToken } from '@/lib/auth';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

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
    const { name, total_fee, fee_breakdown } = data;

    if (!name) {
      return NextResponse.json({ error: 'Missing required field name' }, { status: 400 });
    }

    const updated = await updateSemester(
      id,
      name,
      total_fee ? parseFloat(total_fee) : 0,
      Array.isArray(fee_breakdown) ? fee_breakdown : []
    );
    if (!updated) {
      return NextResponse.json({ error: 'Semester not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('Semester PUT API error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update semester' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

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

    const deleted = await deleteSemester(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Semester not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('Semester DELETE API error:', err);
    return NextResponse.json({ error: err.message || 'Failed to delete semester' }, { status: 500 });
  }
}
