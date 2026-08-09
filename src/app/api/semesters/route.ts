import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getSemesters, createSemester } from '@/lib/db';
import { verifySessionToken } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('course_id') || undefined;

    const list = await getSemesters(courseId);
    return NextResponse.json({ success: true, semesters: list });
  } catch (err: any) {
    console.error('Semesters GET API error:', err);
    return NextResponse.json({ error: 'Failed to fetch semesters list' }, { status: 500 });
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
    const { id, course_id, name, total_fee, fee_breakdown } = data;

    if (!id || !course_id || !name) {
      return NextResponse.json({ error: 'Missing required semester fields (id, course_id, name)' }, { status: 400 });
    }

    const created = await createSemester({
      id,
      course_id,
      name,
      total_fee: total_fee ? parseFloat(total_fee) : 0,
      fee_breakdown: Array.isArray(fee_breakdown) ? fee_breakdown : []
    });
    return NextResponse.json({ success: true, semester: created });
  } catch (err: any) {
    console.error('Semesters POST API error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create semester' }, { status: 500 });
  }
}
