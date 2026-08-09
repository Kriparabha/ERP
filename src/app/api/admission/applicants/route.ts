import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/auth';
import { getApplicants, updateApplicantStatus, deleteApplicant } from '@/lib/db';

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
    const session = await checkAdminAuth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { getDocuments, getStudents, getApplicantStatus } = await import('@/lib/db');
    const list = await getApplicants();
    
    // Batch fetch all documents and all students to avoid N+1 queries
    const allDocs = await getDocuments();
    const allStudents = await getStudents();

    const studentsMap = new Map(allStudents.map(s => [s.id, s]));
    
    const docsGrouped = new Map<string, any[]>();
    allDocs.forEach(doc => {
      const sid = doc.student_id || doc.uploaded_by; // Normalize student_id key
      if (sid) {
        if (!docsGrouped.has(sid)) {
          docsGrouped.set(sid, []);
        }
        docsGrouped.get(sid)!.push(doc);
      }
    });

    const applicantsWithStatus = list.map((a) => {
      const privateDocs = docsGrouped.get(a.student_id) || [];
      const student = studentsMap.get(a.student_id);
      const applicant_status = student 
        ? getApplicantStatus(student, privateDocs.length) 
        : 'New Registration';

      return {
        ...a,
        fee_admission: student?.fee_admission || false,
        fee_sem1: student?.fee_sem1 || false,
        document_status: privateDocs.length > 0 
          ? 'Uploaded' 
          : 'Pending',
        applicant_status: applicant_status ?? 'New Registration',
        documents: privateDocs
      };
    });
    
    return NextResponse.json({ success: true, applicants: applicantsWithStatus });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch applicants' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await checkAdminAuth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const { id, status, remarks, verified_documents, sent_to_hod, adm_council_count, hod_count } = body;
    if (!id) {
      return NextResponse.json({ error: 'Missing applicant ID' }, { status: 400 });
    }
    const { updateApplicantDetails } = await import('@/lib/db');
    const success = await updateApplicantDetails(id, { status, remarks, verified_documents, sent_to_hod, adm_council_count, hod_count });
    if (!success) {
      return NextResponse.json({ error: 'Applicant not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update status' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await checkAdminAuth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Missing applicant ID' }, { status: 400 });
    }
    const success = await deleteApplicant(id);
    if (!success) {
      return NextResponse.json({ error: 'Applicant not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete applicant' }, { status: 500 });
  }
}
