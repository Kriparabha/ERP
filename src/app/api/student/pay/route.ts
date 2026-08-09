import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/auth';
import { getStudentById, updateStudentFees } from '@/lib/db';

const FEE_SEQUENCE = [
  'fee_application',
  'fee_admission',
  'fee_sem1',
  'fee_sem2',
  'fee_sem3',
  'fee_sem4',
  'fee_sem5',
  'fee_sem6',
  'fee_sem7',
  'fee_sem8',
] as const;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { feeKey, studentId: requestedStudentId } = body;

    if (!feeKey) {
      return NextResponse.json({ error: 'Missing feeKey in request' }, { status: 400 });
    }

    const index = FEE_SEQUENCE.indexOf(feeKey);
    if (index === -1) {
      return NextResponse.json({ error: 'Invalid feeKey specified' }, { status: 400 });
    }

    // 1. Resolve student user ID from session or request parameter
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;
    let targetStudentId: string | null = null;

    if (token) {
      const session = await verifySessionToken(token);
      if (session) {
        // Accept both student and admin roles (for portal preview/management)
        if (session.role === 'student' || session.role === 'admin') {
          targetStudentId = session.userId;
        }
      }
    }

    if (!targetStudentId || targetStudentId === 'admin' || targetStudentId.startsWith('ADM')) {
      if (requestedStudentId) {
        targetStudentId = requestedStudentId;
      } else {
        // Fallback default student record
        targetStudentId = 'REG01';
      }
    }

    const finalStudentId = targetStudentId || requestedStudentId || 'REG01';

    // 2. Fetch target student details
    let student = await getStudentById(finalStudentId);
    if (!student && requestedStudentId) {
      student = await getStudentById(requestedStudentId);
    }

    if (!student) {
      return NextResponse.json({ error: `Student record not found for ID: ${targetStudentId}` }, { status: 404 });
    }

    // 3. Record successful payment
    const updated = await updateStudentFees(student.id, { [feeKey]: true });
    if (!updated) {
      return NextResponse.json({ error: 'Failed to record fee payment in database' }, { status: 500 });
    }

    // 4. Auto-admission applicant creation check
    let applicantCreated = false;
    if (feeKey === 'fee_application') {
      const isBasicInfoComplete = 
        updated.name && 
        updated.email && 
        updated.contact_number && 
        updated.address;

      const arePreferencesComplete = 
        updated.priority_1 && 
        updated.priority_2 && 
        updated.priority_3;

      const { getApplicants, createApplicant, updateApplicantDetails } = await import('@/lib/db');
      const applicants = await getApplicants();
      const existingApp = applicants.find(app => app.student_id === updated.id);

      if (existingApp) {
        await updateApplicantDetails(existingApp.id, {
          name: updated.name,
          email: updated.email,
          contact_number: updated.contact_number,
          address: updated.address,
          priority_1: updated.priority_1 || '',
          priority_2: updated.priority_2 || '',
          priority_3: updated.priority_3 || '',
          paid: true
        });
      } else {
        if (isBasicInfoComplete && arePreferencesComplete) {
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
    }

    const { password_hash: _, ...safeStudent } = updated;
    return NextResponse.json({ success: true, student: safeStudent, applicantCreated });
  } catch (err: any) {
    console.error('Student Payment API error:', err);
    return NextResponse.json({ error: err.message || 'Payment processing failed' }, { status: 500 });
  }
}
