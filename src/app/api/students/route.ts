import { NextResponse } from 'next/server';
import { getStudents, createStudent, getStudentById, getStudentByEmail } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || undefined;
    const program = searchParams.get('program') || undefined;

    const list = await getStudents(search, program);
    return NextResponse.json({ success: true, students: list });
  } catch (err: any) {
    console.error('Students GET API error:', err);
    return NextResponse.json({ error: 'Failed to fetch students list' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { id, name, email, contact_number, address, program, photo_url, password } = data;
    let studentId = id;

    if (!name || !email || !contact_number || !address || !program) {
      return NextResponse.json({ error: 'Missing required student fields' }, { status: 400 });
    }

    if (!studentId) {
      const allStudents = await getStudents();
      const regStudents = allStudents.filter(s => s.id && /^REG\d+$/.test(s.id));
      let nextNum = 0;
      if (regStudents.length > 0) {
        const numbers = regStudents.map(s => parseInt(s.id.replace('REG', ''), 10));
        nextNum = Math.max(...numbers) + 1;
      } else {
        nextNum = 0;
      }
      studentId = `REG${nextNum.toString().padStart(2, '0')}`;
    }

    // Verify ID is unique
    const existingById = await getStudentById(studentId);
    if (existingById) {
      return NextResponse.json({ error: 'Student ID is already registered' }, { status: 400 });
    }

    // Verify Email is unique
    const existingByEmail = await getStudentByEmail(email);
    if (existingByEmail) {
      return NextResponse.json({ error: 'Email address is already registered' }, { status: 400 });
    }

    // Default password to contact_number if none is provided
    const plainPassword = password || contact_number;
    const password_hash = await hashPassword(plainPassword);

    const created = await createStudent({
      id: studentId,
      name,
      email,
      contact_number,
      address,
      program,
      photo_url: photo_url || null,
      password_hash,
    });

    // Auto-initialize Applicant record so student instantly shows up on Applicants List
    try {
      const { createApplicant } = await import('@/lib/db');
      await createApplicant({
        id: 'APP-' + studentId,
        student_id: studentId,
        name,
        email,
        contact_number,
        address,
        priority_1: program,
        priority_2: '',
        priority_3: '',
        status: 'Pending',
        paid: false,
        created_at: new Date().toISOString(),
      });
    } catch (appErr) {
      console.error('Failed to auto-create applicant on student registration:', appErr);
    }

    // Exclude security credentials in response
    const { password_hash: _, ...safeStudent } = created;
    return NextResponse.json({ success: true, student: safeStudent });
  } catch (err: any) {
    console.error('Student POST API error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create student' }, { status: 500 });
  }
}
