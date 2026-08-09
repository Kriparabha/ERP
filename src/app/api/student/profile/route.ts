import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/auth';
import { getStudentById, updateStudentProfile, getApplicants, createApplicant } from '@/lib/db';

async function checkStudentAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get('session')?.value;
  if (!token) return null;
  const session = await verifySessionToken(token);
  if (!session || (session.role !== 'student' && session.role !== 'admin')) return null;
  return session;
}

export async function GET() {
  try {
    const session = await checkStudentAuth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const student = await getStudentById(session.userId);
    if (!student) {
      return NextResponse.json({ error: 'Student profile not found' }, { status: 404 });
    }
    const { password_hash: _, ...safeStudent } = student;
    return NextResponse.json({ success: true, student: safeStudent });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch profile' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await checkStudentAuth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const studentId = session.userId;
    const body = await request.json();
    const { name, email, contact_number, address, priority_1, priority_2, priority_3 } = body;

    // Update details in database
    const updated = await updateStudentProfile(studentId, {
      name,
      email,
      contact_number,
      address,
      priority_1,
      priority_2,
      priority_3
    });

    if (!updated) {
      return NextResponse.json({ error: 'Failed to update student profile' }, { status: 500 });
    }

    // Auto-admission generation check
    const isBasicInfoComplete = 
      updated.name && 
      updated.email && 
      updated.contact_number && 
      updated.address;

    const arePreferencesComplete = 
      updated.priority_1 && 
      updated.priority_2 && 
      updated.priority_3;

    const isFeePaid = updated.fee_application === true;

    let applicantCreated = false;
    const { updateApplicantDetails } = await import('@/lib/db');
    const applicants = await getApplicants();
    const existingApplicant = applicants.find(app => app.student_id === updated.id);

    if (existingApplicant) {
      await updateApplicantDetails(existingApplicant.id, {
        name: updated.name,
        email: updated.email,
        contact_number: updated.contact_number,
        address: updated.address,
        priority_1: updated.priority_1 || '',
        priority_2: updated.priority_2 || '',
        priority_3: updated.priority_3 || '',
        paid: updated.fee_application === true
      });
    } else {
      if (isBasicInfoComplete && arePreferencesComplete && isFeePaid) {
        await createApplicant({
          id: `APP-${updated.id}`,
          student_id: updated.id,
          name: updated.name,
          email: updated.email,
          contact_number: updated.contact_number,
          address: updated.address,
          priority_1: updated.priority_1 || '',
          priority_2: updated.priority_2 || '',
          priority_3: updated.priority_3 || '',
          status: 'Pending',
          paid: true,
          created_at: new Date().toISOString()
        });
        applicantCreated = true;
      }
    }

    const { password_hash: _, ...safeStudent } = updated;
    return NextResponse.json({ success: true, student: safeStudent, applicantCreated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update profile' }, { status: 500 });
  }
}
