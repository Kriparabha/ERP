import { NextResponse } from 'next/server';
import { getStudents } from '@/lib/db';

export const sampleMenteesData = [
  {
    id: 'REG01',
    rollNo: '2023-CS-001',
    name: 'Kripa Rabha',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    department: 'Computer Science & Engineering',
    program: 'B.Tech CSE',
    semester: '6th Semester',
    section: 'A',
    email: 'kripa.rabha@gcu.ac.in',
    phone: '+91 9876543210',
    attendance: 88.5,
    cgpa: 8.45,
    mentorName: 'Dr. Anupam Sharma',
    mentorStatus: 'Assigned',
    riskLevel: 'Low',
    backlogs: 0,
    guardianName: 'Dilip Rabha',
    guardianPhone: '+91 9876500001',
    hostel: 'Hostel Block-B (Room 304)',
    scholarship: 'Merit Scholarship (50%)',
    discipline: 'Clean record',
  },
  {
    id: 'REG02',
    rollNo: '2023-CS-002',
    name: 'Priya Sharma',
    photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    department: 'Computer Science & Engineering',
    program: 'B.Tech CSE',
    semester: '6th Semester',
    section: 'A',
    email: 'priya.sharma@gcu.ac.in',
    phone: '+91 9876543211',
    attendance: 62.0,
    cgpa: 6.12,
    mentorName: 'Dr. Anupam Sharma',
    mentorStatus: 'Assigned',
    riskLevel: 'High',
    backlogs: 2,
    guardianName: 'Ramesh Sharma',
    guardianPhone: '+91 9876500002',
    hostel: 'Day Scholar',
    scholarship: 'None',
    discipline: 'Attendance warning issued',
  },
  {
    id: 'REG03',
    rollNo: '2023-EE-014',
    name: 'Rahul Verma',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    department: 'Electrical Engineering',
    program: 'B.Tech EE',
    semester: '4th Semester',
    section: 'B',
    email: 'rahul.verma@gcu.ac.in',
    phone: '+91 9876543212',
    attendance: 54.5,
    cgpa: 5.40,
    mentorName: 'Prof. Sunita Das',
    mentorStatus: 'Assigned',
    riskLevel: 'Critical',
    backlogs: 4,
    guardianName: 'Suresh Verma',
    guardianPhone: '+91 9876500003',
    hostel: 'Hostel Block-A (Room 112)',
    scholarship: 'None',
    discipline: 'Disciplinary review pending',
  },
];

export const mentorsData = [
  {
    id: 'MNT01',
    name: 'Dr. Anupam Sharma',
    department: 'Computer Science & Engineering',
    email: 'anupam.sharma@gcu.ac.in',
    assignedStudents: 18,
    meetingsCompleted: 34,
    pendingMeetings: 4,
    rating: 4.9,
  },
  {
    id: 'MNT02',
    name: 'Prof. Sunita Das',
    department: 'Electrical Engineering',
    email: 'sunita.das@gcu.ac.in',
    assignedStudents: 15,
    meetingsCompleted: 28,
    pendingMeetings: 5,
    rating: 4.8,
  },
  {
    id: 'MNT03',
    name: 'Prof. Bhaben Kalita',
    department: 'Pharmaceutical Science',
    email: 'bhaben.kalita@gcu.ac.in',
    assignedStudents: 22,
    meetingsCompleted: 40,
    pendingMeetings: 2,
    rating: 4.95,
  },
];

export const sessionsData = [
  {
    id: 'SES-101',
    studentId: 'REG01',
    studentName: 'Kripa Rabha',
    mentorName: 'Dr. Anupam Sharma',
    date: '2026-08-10',
    time: '11:00 AM',
    location: 'Cabin 302 / Online GMeet',
    mode: 'Individual',
    type: 'Offline',
    agenda: 'Mid-term academic progress & career guidance',
    discussion: 'Reviewed 6th semester subjects, discussed GATE preps and project milestone.',
    status: 'Upcoming',
    followUpDate: '2026-08-25',
  },
];

export const goalsData = [
  {
    id: 'GOL-01',
    studentId: 'REG01',
    studentName: 'Kripa Rabha',
    title: 'Achieve 8.5+ CGPA in Semester 6',
    category: 'Academic Goals',
    priority: 'High',
    deadline: '2026-11-30',
    progress: 75,
    status: 'In Progress',
    description: 'Score grade A in Data Structures & System Architecture subjects.',
  },
];

export const behavioralData = [
  {
    id: 'BEH-01',
    studentId: 'REG02',
    studentName: 'Priya Sharma',
    date: '2026-08-01',
    observation: 'Frequent late arrivals for 1st hour classes',
    severity: 'Medium',
    remarks: 'Advised to adjust bus route timings or request hostel room allocation.',
  },
];

export const parentInteractionsData = [
  {
    id: 'PAR-01',
    studentId: 'REG02',
    studentName: 'Priya Sharma',
    parentName: 'Ramesh Sharma',
    phone: '+91 9876500002',
    date: '2026-08-02',
    meetingNotes: 'Parent agreed to monitor study schedule at home during weekends.',
    notificationsSent: 'SMS & Email alert dispatched on 2026-08-02.',
  },
];

export async function GET() {
  let dbStudents: any[] = [];
  try {
    dbStudents = await getStudents();
  } catch (err) {
    console.error('Mentoring GET error fetching students DB:', err);
  }

  const realMentees = dbStudents.map((s, idx) => ({
    id: s.id,
    rollNo: `2023-CS-0${idx + 1}`,
    name: s.name,
    photo: s.photo_url || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150`,
    department: s.program || 'Computer Science & Engineering',
    program: s.program || 'B.Tech CSE',
    semester: '6th Semester',
    section: 'A',
    email: s.email,
    phone: s.contact_number || '+91 9876543210',
    attendance: 88.5,
    cgpa: 8.45,
    mentorName: 'Dr. Anupam Sharma',
    mentorStatus: 'Assigned',
    riskLevel: 'Low',
    backlogs: 0,
    guardianName: 'Guardian',
    guardianPhone: s.contact_number || '+91 9876500001',
    hostel: 'Day Scholar',
    scholarship: 'None',
    discipline: 'Clean record',
  }));

  // Combine real DB mentees with sample mentees if needed
  const combinedMentees = [...realMentees];
  sampleMenteesData.forEach((sm) => {
    if (!combinedMentees.some((rm) => rm.id === sm.id || rm.email === sm.email)) {
      combinedMentees.push(sm);
    }
  });

  return NextResponse.json({
    success: true,
    summary: {
      totalAssignedStudents: combinedMentees.length,
      activeSessions: 28,
      studentsRequiringAttention: 12,
      pendingFollowups: 8,
      upcomingMeetings: 14,
      attendancePercentage: 84.5,
      averageCgpa: 7.82,
      studentsWithBacklogs: 9,
    },
    mentees: combinedMentees,
    mentors: mentorsData,
    sessions: sessionsData,
    goals: goalsData,
    behavioral: behavioralData,
    parentInteractions: parentInteractionsData,
  });
}
