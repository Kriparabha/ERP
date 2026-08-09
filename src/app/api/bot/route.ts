import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/auth';
import { getStudentById, getDocuments, getCourses, getSemesters, Student } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message query is required' }, { status: 400 });
    }

    // 1. Check Authentication Status
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;
    let student: Student | null = null;
    let isAuthenticated = false;

    if (token) {
      const decoded = await verifySessionToken(token);
      if (decoded && (decoded.role === 'student' || decoded.role === 'admin')) {
        isAuthenticated = true;
        // If admin is viewing, they might be impersonating a student.
        // For simplicity, we search if there's any active student ID.
        // We'll prioritize the student ID in the session.
        const targetStudentId = decoded.role === 'student' ? decoded.userId : null;
        if (targetStudentId) {
          student = await getStudentById(targetStudentId);
        }
      }
    }

    // 2. Perform Keyword / Intent Matching
    const cleanMsg = message.toLowerCase().trim();
    let intent = 'unknown';

    if (/^(hi|hello|hey|yo|greetings|hola|good morning|good afternoon)/i.test(cleanMsg)) {
      intent = 'greetings';
    } else if (/\b(fee|fees|payment|due|paid|unpaid|bill|tuition|finance)\b/i.test(cleanMsg)) {
      intent = 'fees';
    } else if (/\b(profile|details|me|email|address|contact|phone|info|who am i)\b/i.test(cleanMsg)) {
      intent = 'profile';
    } else if (/\b(notice|announcement|update|news|board|event|announcements)\b/i.test(cleanMsg)) {
      intent = 'notices';
    } else if (/\b(course|program|cse|civil|english|engineering|subject|subjects|study|learn)\b/i.test(cleanMsg)) {
      intent = 'courses';
    } else if (/\b(document|upload|download|marksheet|certificate|file|pdf|documents)\b/i.test(cleanMsg)) {
      intent = 'documents';
    } else if (/\b(id|card|identity|id_card|badge)\b/i.test(cleanMsg)) {
      intent = 'id_card';
    } else if (/\b(password|reset|change|forgot)\b/i.test(cleanMsg)) {
      intent = 'password';
    } else if (/\b(help|support|contact|registrar|phone|email|admin|office)\b/i.test(cleanMsg)) {
      intent = 'help';
    }

    // 3. Formulate Responses & Query DB
    let botResponseText = '';
    let responseData: any = null;

    switch (intent) {
      case 'greetings':
        botResponseText = isAuthenticated && student
          ? `Hello ${student.name}! Welcome back to EduManage. I'm your academic assistant. How can I help you today?`
          : "Hello! Welcome to EduManage. I'm your academic assistant. How can I help you today?";
        break;

      case 'fees':
        if (isAuthenticated && student) {
          // Extract student fee structure
          const courses = await getCourses();
          const semesters = await getSemesters();
          const course = courses.find(c => c.name.toLowerCase() === student!.program.toLowerCase());

          const feesList = [
            { key: 'fee_application', label: 'Application Fee', paid: !!student.fee_application, amount: 500 },
            { key: 'fee_admission', label: 'Admission Fee', paid: !!student.fee_admission, amount: 10000 },
          ];

          if (course) {
            const courseSemesters = semesters.filter(s => s.course_id === course.id);
            courseSemesters.forEach(sem => {
              const match = sem.name.match(/\d+/) || sem.id.match(/\d+/);
              if (match) {
                const num = parseInt(match[0], 10);
                if (num >= 1 && num <= 8) {
                  feesList.push({
                    key: `fee_sem${num}`,
                    label: sem.name.includes('Semester') ? sem.name : `Semester ${num} Fee`,
                    paid: !!student![`fee_sem${num}` as keyof Student],
                    amount: typeof sem.total_fee === 'number' ? sem.total_fee : 20000
                  });
                }
              }
            });
            feesList.sort((a, b) => {
              const order = ['fee_application', 'fee_admission', 'fee_sem1', 'fee_sem2', 'fee_sem3', 'fee_sem4', 'fee_sem5', 'fee_sem6', 'fee_sem7', 'fee_sem8'];
              return order.indexOf(a.key) - order.indexOf(b.key);
            });
          } else {
            for (let num = 1; num <= 8; num++) {
              feesList.push({
                key: `fee_sem${num}`,
                label: `Semester ${num} Fee`,
                paid: !!student![`fee_sem${num}` as keyof Student],
                amount: 20000
              });
            }
          }

          const totalRequirements = feesList.length;
          const paidRequirements = feesList.filter(f => f.paid).length;
          const pctPaid = totalRequirements > 0 ? Math.round((paidRequirements / totalRequirements) * 100) : 0;

          botResponseText = `Here is your current fee status, ${student.name}. You have cleared ${paidRequirements} out of ${totalRequirements} fee requirements (${pctPaid}% completed).`;
          responseData = {
            studentName: student.name,
            fees: feesList,
            paidCount: paidRequirements,
            totalCount: totalRequirements,
            percentage: pctPaid
          };
        } else {
          // Return generic course fees
          const courses = await getCourses();
          const coursesWithSem = [];
          for (const course of courses) {
            const semesters = await getSemesters(course.id);
            const totalFee = semesters.reduce((sum, sem) => sum + (sem.total_fee || 0), 0);
            coursesWithSem.push({
              name: course.name,
              id: course.id,
              semesterCount: semesters.length,
              totalEstFee: totalFee,
              avgSemFee: semesters.length > 0 ? Math.round(totalFee / semesters.length) : 0
            });
          }
          botResponseText = "Here are the general fee structures for our academic programs. Please sign in to view your personal account ledger.";
          responseData = {
            isGuest: true,
            courses: coursesWithSem
          };
        }
        break;

      case 'profile':
        if (isAuthenticated && student) {
          botResponseText = `Here is your academic profile details, ${student.name}:`;
          responseData = {
            id: student.id,
            name: student.name,
            email: student.email,
            contact: student.contact_number,
            address: student.address,
            program: student.program,
            photoUrl: student.photo_url
          };
        } else {
          botResponseText = "You are currently not logged in. To view your profile details, please sign in to the Student Portal.";
          responseData = { isGuest: true };
        }
        break;

      case 'notices':
        botResponseText = "Here are the latest notices and announcements from the academic council:";
        responseData = {
          notices: [
            { date: 'June 15, 2026', title: 'Library hours extended for upcoming examinations', type: 'info' },
            { date: 'June 10, 2026', title: 'Course registration window for the next semester opens next week', type: 'warning' },
            { date: 'June 05, 2026', title: 'Annual project submissions deadline set for July 15', type: 'danger' },
            { date: 'May 28, 2026', title: 'Campus recruitment drive schedule published on notice board', type: 'success' },
          ]
        };
        break;

      case 'courses':
        const courses = await getCourses();
        const courseData = [];
        for (const c of courses) {
          const semesters = await getSemesters(c.id);
          courseData.push({
            id: c.id,
            name: c.name,
            semesters: semesters.map(s => ({ name: s.name, fee: s.total_fee }))
          });
        }
        botResponseText = "EduManage offers premium industry-centric programs. Check the details below:";
        responseData = { courses: courseData };
        break;

      case 'documents':
        if (isAuthenticated && student) {
          const docs = await getDocuments(student.id);
          botResponseText = `I found ${docs.length} document(s) uploaded for your profile, ${student.name}. You can manage them in the Document Manager panel.`;
          responseData = {
            studentId: student.id,
            documents: docs.map(d => ({
              id: d.id,
              title: d.title,
              filename: d.filename,
              uploadedAt: d.uploaded_at,
              fileSize: d.file_size
            }))
          };
        } else {
          botResponseText = "Once logged in, students can upload and download academic files (e.g., marks sheets, certificates, transcripts) in their dashboard.";
          responseData = { isGuest: true };
        }
        break;

      case 'id_card':
        if (isAuthenticated && student) {
          botResponseText = `Here is a preview of your Digital Student Identity Card. Click 'Print ID' to download a printable PDF copy.`;
          responseData = {
            id: student.id,
            name: student.name,
            program: student.program,
            email: student.email,
            contact: student.contact_number,
            photoUrl: student.photo_url,
            createdAt: student.created_at
          };
        } else {
          botResponseText = "Students are issued a system-validated digital ID card. Please log in to download or print your card.";
          responseData = { isGuest: true };
        }
        break;

      case 'password':
        botResponseText = isAuthenticated
          ? "To update your password, click on your profile details or contact the help desk if you forgot your credentials. If you want to sign out and trigger reset, use the 'Forgot Password' link on the landing page."
          : "If you forgot your password, go to the portal login page and click 'Forgot password?'. You will need your registered email address to receive a recovery link.";
        break;

      case 'help':
        botResponseText = "If you need immediate support, please contact the respective university departments:";
        responseData = {
          contacts: [
            { department: 'Registrar Office', email: 'registrar@school.edu', phone: '+1 (555) 019-9021' },
            { department: 'Student Finance Desk', email: 'finance@school.edu', phone: '+1 (555) 019-9022' },
            { department: 'Technical Support', email: 'support@school.edu', phone: '+1 (555) 019-9023' }
          ]
        };
        break;

      default:
        botResponseText = "I'm sorry, I didn't quite catch that. Here are some topics I can help you with:";
        responseData = {
          suggestions: [
            { label: 'Check Fee Status', query: 'What is my fee status?' },
            { label: 'View Profile', query: 'Show my profile details' },
            { label: 'Academic Notices', query: 'Show announcements' },
            { label: 'Available Courses', query: 'What programs are available?' },
            { label: 'ID Card Preview', query: 'Show my student card' },
            { label: 'Help Desk Contacts', query: 'Registrar contact details' }
          ]
        };
        break;
    }

    return NextResponse.json({
      text: botResponseText,
      intent,
      data: responseData
    });
  } catch (err: any) {
    console.error('Chatbot API error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
