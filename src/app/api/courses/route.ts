import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getCourses, createCourse } from '@/lib/db';
import { verifySessionToken } from '@/lib/auth';

export async function GET() {
  try {
    const list = await getCourses();
    return NextResponse.json({ success: true, courses: list });
  } catch (err: any) {
    console.error('Courses GET API error:', err);
    return NextResponse.json({ error: 'Failed to fetch courses list' }, { status: 500 });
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
      return NextResponse.json({ error: 'Missing required course fields (id, name)' }, { status: 400 });
    }

    const created = await createCourse({ id, name });
    return NextResponse.json({ success: true, course: created });
  } catch (err: any) {
    console.error('Courses POST API error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create course' }, { status: 500 });
  }
}
