import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getStudentById, deleteStudent, updateStudentFees } from '@/lib/db';
import { verifySessionToken } from '@/lib/auth';
import fs from 'fs';
import path from 'path';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const student = await getStudentById(id);

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    // Exclude security credentials in response
    const { password_hash: _, ...safeStudent } = student;
    return NextResponse.json({ success: true, student: safeStudent });
  } catch (err) {
    console.error('Student GET ID API error:', err);
    return NextResponse.json({ error: 'Failed to fetch student details' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const student = await getStudentById(id);

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    // Attempt to delete profile photo if it exists locally
    if (student.photo_url) {
      try {
        const photoPath = path.join(process.cwd(), 'public', student.photo_url);
        if (fs.existsSync(photoPath)) {
          fs.unlinkSync(photoPath);
        }
      } catch (fileErr) {
        console.error('Failed to delete student photo file:', fileErr);
      }
    }

    const deleted = await deleteStudent(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Failed to delete student' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Student DELETE API error:', err);
    return NextResponse.json({ error: 'Failed to delete student' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Enforce admin check
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized: Session missing' }, { status: 401 });
    }

    const session = await verifySessionToken(token);
    if (!session || (session.role !== 'admin' && !session.permissions?.includes('fees:write'))) {
      return NextResponse.json({ error: 'Unauthorized: Admin or Finance access required' }, { status: 401 });
    }

    const body = await request.json();
    const { fees } = body;

    if (!fees) {
      return NextResponse.json({ error: 'Missing fees data' }, { status: 400 });
    }

    const updated = await updateStudentFees(id, fees);
    if (!updated) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    const { password_hash: _, ...safeStudent } = updated;
    return NextResponse.json({ success: true, student: safeStudent });
  } catch (err: any) {
    console.error('Student PATCH API error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update student fees' }, { status: 500 });
  }
}
