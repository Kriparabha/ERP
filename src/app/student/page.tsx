import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/auth';
import { getStudentById, getStudents, getCourses, getDocuments, getApplicantStatus, updateStudentProfile } from '@/lib/db';
import { redirect } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import StudentLogoutButton from '@/components/StudentLogoutButton';
import StudentPortalClient from '@/components/StudentPortalClient';

export const revalidate = 0; // Disable cache to display data in real-time

interface Props {
  searchParams: Promise<{ id?: string }>;
}

export default async function StudentPortalPage({ searchParams }: Props) {
  const { id } = await searchParams;
  const cookieStore = await cookies();
  const token = cookieStore.get('session')?.value;

  if (!token) {
    redirect('/');
  }

  const session = await verifySessionToken(token);
  if (!session || (session.role !== 'student' && session.role !== 'admin')) {
    redirect('/');
  }

  let studentId = session.role === 'student' ? session.userId : (id || '');

  if (session.role === 'admin') {
    const allStudents = await getStudents();
    if (!studentId && allStudents.length > 0) {
      studentId = allStudents[0].id;
    }
  }

  const student = studentId ? await getStudentById(studentId) : null;
  const courses = await getCourses();

  let studentDocsCount = 0;
  let applicantStatus = 'New Registration';

  if (student) {
    const docs = await getDocuments(student.id);
    studentDocsCount = docs.filter(d => d.student_id === student.id).length;

    if (!student.has_logged_in) {
      await updateStudentProfile(student.id, { has_logged_in: true });
      student.has_logged_in = true;
    }

    applicantStatus = getApplicantStatus(student, studentDocsCount);
  }

  if (!student) {
    if (session.role === 'admin') {
      redirect('/admin/add-student');
    }
    redirect('/');
  }


  // Check if student portal access is blocked
  if (student.is_blocked) {
    return (
      <>
        <Navbar />
        <div className="student-portal-container" style={{ maxWidth: '600px', margin: '100px auto', padding: '0 20px' }}>
          <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.3)', boxShadow: '0 8px 32px 0 rgba(239, 68, 68, 0.15)' }}>
            <span style={{ fontSize: '4.5rem', display: 'block', marginBottom: '20px' }}>🚫</span>
            <h2 style={{ color: '#ef4444', marginBottom: '12px', fontWeight: 800 }}>Portal Access Blocked</h2>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '24px' }}>
              Your student portal access has been temporarily blocked because the semester fee payment date has passed and fees are outstanding.
            </p>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '8px', marginBottom: '28px', textAlign: 'left', fontSize: '0.9rem', border: '1px solid var(--card-border)' }}>
              <strong style={{ color: 'white', display: 'block', marginBottom: '8px' }}>Status Information:</strong>
              <ul style={{ paddingLeft: '20px', margin: 0, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li>Reason: <strong style={{ color: '#fca5a5' }}>Fee Due Date Overdue</strong></li>
                <li>Please clear your pending dues to restore full access.</li>
                <li>Support Email: <code>finance@school.edu</code></li>
              </ul>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <StudentLogoutButton />
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <StudentPortalClient
      student={student}
      courses={courses}
      applicantStatus={applicantStatus}
      session={{
        userId: session.userId,
        role: 'student',
        name: session.name || student.name,
      }}
    />
  );
}


