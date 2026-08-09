import { Pool } from 'pg';
import { MongoClient, Db, Collection } from 'mongodb';
import fs from 'fs';
import path from 'path';

// Define Student Interface
export interface Student {
  id: string;
  name: string;
  email: string;
  contact_number: string;
  address: string;
  program: string;
  photo_url: string | null;
  password_hash: string;
  created_at?: string;

  // Program preferences for admission intake
  priority_1?: string;
  priority_2?: string;
  priority_3?: string;

  // Fee status tracking
  fee_application?: boolean;
  fee_admission?: boolean;
  fee_sem1?: boolean;
  fee_sem2?: boolean;
  fee_sem3?: boolean;
  fee_sem4?: boolean;
  fee_sem5?: boolean;
  fee_sem6?: boolean;
  fee_sem7?: boolean;
  fee_sem8?: boolean;
  is_blocked?: boolean;
  // Password reset support
  reset_token?: string | null;
  reset_expires?: string | null;

  // Login status tracking
  has_logged_in?: boolean;

  // CSV Bulk Import Extra Data
  extra_data?: string | Record<string, any> | null;
}

// Define Applicant Interface
export interface Applicant {
  id: string;
  student_id: string;
  name: string;
  email: string;
  contact_number: string;
  address: string;
  priority_1: string;
  priority_2: string;
  priority_3: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  paid: boolean;
  created_at: string;
  remarks?: string;
  verified_documents?: string;
  reg_number?: string;
  sent_to_hod?: boolean;
  adm_council_count?: number;
  hod_count?: number;
  selected_date?: string;
}

// Define Document Interface
export interface DocumentInfo {
  id: string;
  title: string;
  filename: string;
  file_url: string;
  uploaded_by: string;
  uploaded_at: string;
  file_size?: number;
  student_id?: string | null;
}

// Define Access Control Interfaces
export interface Role {
  name: string;
  description: string;
  permissions: string[];
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: string;
  created_at?: string;
}

export interface InterfaceInfo {
  label: string;
  route_path: string;
  required_permission: string;
  is_navigation_item: boolean;
  icon: string;
  display_order: number;
}

export interface Batch {
  id: string;
  name: string;
}

export interface Course {
  id: string;
  name: string;
}

export interface Semester {
  id: string;
  course_id: string;
  name: string;
  total_fee?: number;
  fee_breakdown?: any[] | string;
}

export interface BatchFee {
  id: string;
  course_id: string;
  batch_id: string;
  term: string;
  fee_name: string;
  amount: number;
  due_date: string;
  status: string;
}

export interface Campus {
  id: string;
  name: string;
  location?: string;
  established_year?: string;
  description?: string;
  status: 'Active' | 'Inactive';
}

export interface School {
  id: string;
  name: string;
  code?: string;
  campus_id: string;
  dean_name?: string;
  description?: string;
  status: 'Active' | 'Inactive';
}

export interface Department {
  id: string;
  name: string;
  code?: string;
  school_id: string;
  campus_id: string;
  hod_name?: string;
  description?: string;
  status: 'Active' | 'Inactive';
}

export interface ProgramStructural {
  id: string;
  name: string;
  code?: string;
  department_id: string;
  school_id: string;
  duration_years: number;
  description?: string;
  status: 'Active' | 'Inactive';
}

export interface AcademicYear {
  id: string;
  name: string;
  code?: string;
  start_date?: string;
  end_date?: string;
  status: 'Active' | 'Inactive';
}

export interface BatchStructural {
  id: string;
  name: string;
  code?: string;
  academic_year_id: string;
  intake_capacity?: number;
  status: 'Active' | 'Inactive';
}

export interface Session {
  id: string;
  name: string;
  code?: string;
  academic_year_id: string;
  start_date?: string;
  end_date?: string;
  status: 'Active' | 'Inactive';
}

export interface ProgramOffering {
  id: string;
  program_id: string;
  academic_year_id: string;
  batch_id: string;
  campus_id: string;
  status: 'Active' | 'Inactive';
}

export interface CourseGrade {
  code: string;
  title: string;
  pc: number;
  go: string;
  gp: number;
  cp: number;
}

export interface SemesterResult {
  semester: string;
  sgpa: number;
  total_pc: number;
  total_cp: number;
  papers: CourseGrade[];
}

export interface GradeSheetRecord {
  id: string;
  student_id: string;
  student_name: string;
  roll_no: string;
  registration_no: string;
  college_school: string;
  program_name: string;
  session_batch: string;
  examination_title: string;
  academic_year: string;
  issue_date: string;
  cgpa: number;
  result_status: string;
  total_credits: number;
  total_credit_points: number;
  semesters: SemesterResult[];
}

// Fallback JSON db path
const FALLBACK_DIR = path.join(process.cwd(), 'data');
const FALLBACK_FILE = path.join(FALLBACK_DIR, 'students.json');
const BATCH_FEES_FALLBACK_FILE = path.join(FALLBACK_DIR, 'batch_fees.json');
const DOCUMENTS_FALLBACK_FILE = path.join(FALLBACK_DIR, 'documents.json');
const ROLES_FALLBACK_FILE = path.join(FALLBACK_DIR, 'roles.json');
const USERS_FALLBACK_FILE = path.join(FALLBACK_DIR, 'users.json');
const GRADE_SHEETS_FALLBACK_FILE = path.join(FALLBACK_DIR, 'grade_sheets.json');

const CAMPUSES_FALLBACK_FILE = path.join(FALLBACK_DIR, 'campuses.json');
const SCHOOLS_FALLBACK_FILE = path.join(FALLBACK_DIR, 'schools.json');
const DEPARTMENTS_FALLBACK_FILE = path.join(FALLBACK_DIR, 'departments.json');
const PROGRAMS_STRUCTURAL_FALLBACK_FILE = path.join(FALLBACK_DIR, 'programs_structural.json');
const ACADEMIC_YEARS_FALLBACK_FILE = path.join(FALLBACK_DIR, 'academic_years.json');
const BATCHES_STRUCTURAL_FALLBACK_FILE = path.join(FALLBACK_DIR, 'batches_structural.json');
const SESSIONS_FALLBACK_FILE = path.join(FALLBACK_DIR, 'sessions.json');
const PROGRAM_OFFERINGS_FALLBACK_FILE = path.join(FALLBACK_DIR, 'program_offerings.json');
const INTERFACES_FALLBACK_FILE = path.join(FALLBACK_DIR, 'interfaces.json');
const BATCHES_FALLBACK_FILE = path.join(FALLBACK_DIR, 'batches.json');
const COURSES_FALLBACK_FILE = path.join(FALLBACK_DIR, 'courses.json');
const SEMESTERS_FALLBACK_FILE = path.join(FALLBACK_DIR, 'semesters.json');
const IMPORT_HISTORY_FALLBACK_FILE = path.join(FALLBACK_DIR, 'import_history.json');
const APPLICANTS_FALLBACK_FILE = path.join(FALLBACK_DIR, 'applicants.json');

// Ensure fallback file exists
function initFallbackDb() {
  if (!fs.existsSync(FALLBACK_DIR)) {
    fs.mkdirSync(FALLBACK_DIR, { recursive: true });
  }
  if (!fs.existsSync(FALLBACK_FILE)) {
    fs.writeFileSync(FALLBACK_FILE, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(DOCUMENTS_FALLBACK_FILE)) {
    fs.writeFileSync(DOCUMENTS_FALLBACK_FILE, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(IMPORT_HISTORY_FALLBACK_FILE)) {
    fs.writeFileSync(IMPORT_HISTORY_FALLBACK_FILE, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(APPLICANTS_FALLBACK_FILE)) {
    fs.writeFileSync(APPLICANTS_FALLBACK_FILE, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(GRADE_SHEETS_FALLBACK_FILE)) {
    const defaultGradeSheets: GradeSheetRecord[] = [
      {
        id: 'gs-reg01',
        student_id: 'REG01',
        student_name: 'RAGHAV SHARMA',
        roll_no: 'US-191-001-0158',
        registration_no: '19001643',
        college_school: 'School of Engineering & Technology (SOE)',
        program_name: 'B.TECH (HONS) IN COMPUTER SCIENCE & ENGINEERING',
        session_batch: 'Batch 2022-2026 (Monsoon Session)',
        examination_title: 'FINAL SEMESTER EXAMINATION - 2026 (Choice Based Credit System)',
        academic_year: '2022-2026',
        issue_date: '05-09-2026',
        cgpa: 8.78,
        result_status: 'PASS WITH FIRST CLASS HONOURS',
        total_credits: 148,
        total_credit_points: 1300,
        semesters: [
          {
            semester: 'SEMESTER-1',
            sgpa: 8.25,
            total_pc: 22,
            total_cp: 181.5,
            papers: [
              { code: 'ENG-AE-1014', title: 'ENGLISH COMMUNICATION', pc: 4, go: 'B+', gp: 7, cp: 28 },
              { code: 'CSE-HC-1016', title: 'COMPUTER PROGRAMMING IN C', pc: 6, go: 'A+', gp: 9, cp: 54 },
              { code: 'MAT-HG-1026', title: 'ENGINEERING MATHEMATICS - I', pc: 6, go: 'A', gp: 8, cp: 48 },
              { code: 'PHY-HG-1016', title: 'PHYSICS FOR COMPUTING', pc: 6, go: 'A', gp: 8, cp: 48 }
            ]
          },
          {
            semester: 'SEMESTER-2',
            sgpa: 8.50,
            total_pc: 22,
            total_cp: 187,
            papers: [
              { code: 'ENV-AE-2014', title: 'ENVIRONMENTAL SCIENCE', pc: 4, go: 'A', gp: 8, cp: 32 },
              { code: 'CSE-HC-2016', title: 'DATA STRUCTURES & ALGORITHMS', pc: 6, go: 'A+', gp: 9, cp: 54 },
              { code: 'CSE-HC-2026', title: 'DIGITAL LOGIC & COMPUTER DESIGN', pc: 6, go: 'A', gp: 8, cp: 48 },
              { code: 'MAT-HG-2026', title: 'ENGINEERING MATHEMATICS - II', pc: 6, go: 'A+', gp: 9, cp: 54 }
            ]
          },
          {
            semester: 'SEMESTER-3',
            sgpa: 8.79,
            total_pc: 28,
            total_cp: 246,
            papers: [
              { code: 'CSE-HC-3016', title: 'OBJECT ORIENTED PROGRAMMING IN C++', pc: 6, go: 'A+', gp: 9, cp: 54 },
              { code: 'CSE-HC-3026', title: 'OPERATING SYSTEMS & SYSTEMS LAB', pc: 6, go: 'A', gp: 8, cp: 48 },
              { code: 'CSE-HC-3036', title: 'DATABASE MANAGEMENT SYSTEMS', pc: 6, go: 'A+', gp: 9, cp: 54 },
              { code: 'CSE-SE-3014', title: 'WEB TECHNOLOGIES & APIS', pc: 4, go: 'A+', gp: 9, cp: 36 },
              { code: 'MAT-HG-3016', title: 'DISCRETE MATHEMATICAL STRUCTURES', pc: 6, go: 'A+', gp: 9, cp: 54 }
            ]
          },
          {
            semester: 'SEMESTER-4',
            sgpa: 10.00,
            total_pc: 28,
            total_cp: 280,
            papers: [
              { code: 'CSE-HC-4016', title: 'COMPUTER NETWORKS & ARCHITECTURE', pc: 6, go: 'O', gp: 10, cp: 60 },
              { code: 'CSE-HC-4026', title: 'THEORY OF COMPUTATION', pc: 6, go: 'O', gp: 10, cp: 60 },
              { code: 'CSE-HC-4036', title: 'SOFTWARE ENGINEERING & METRICS', pc: 6, go: 'O', gp: 10, cp: 60 },
              { code: 'CSE-SE-4034', title: 'SYSTEM DEVELOPMENT FIELDWORK', pc: 4, go: 'O', gp: 10, cp: 40 },
              { code: 'MAT-HG-4016', title: 'PROBABILITY & NUMERICAL METHODS', pc: 6, go: 'O', gp: 10, cp: 60 }
            ]
          },
          {
            semester: 'SEMESTER-5',
            sgpa: 8.25,
            total_pc: 24,
            total_cp: 198,
            papers: [
              { code: 'CSE-HC-5016', title: 'ARTIFICIAL INTELLIGENCE & NEURAL NETS', pc: 6, go: 'A', gp: 8, cp: 48 },
              { code: 'CSE-HC-5026', title: 'COMPILER DESIGN & OPTIMIZATION', pc: 6, go: 'A', gp: 8, cp: 48 },
              { code: 'CSE-HE-5016', title: 'CLOUD COMPUTING & VIRTUALIZATION', pc: 6, go: 'A+', gp: 9, cp: 54 },
              { code: 'CSE-HE-5026', title: 'CYBER SECURITY & CRYPTOGRAPHY', pc: 6, go: 'A', gp: 8, cp: 48 }
            ]
          },
          {
            semester: 'SEMESTER-6',
            sgpa: 7.50,
            total_pc: 24,
            total_cp: 180,
            papers: [
              { code: 'CSE-HC-6016', title: 'DISTRIBUTED SYSTEMS & BIG DATA', pc: 6, go: 'B+', gp: 7, cp: 42 },
              { code: 'CSE-HC-6026', title: 'MACHINE LEARNING & DATA MINING', pc: 6, go: 'A', gp: 8, cp: 48 },
              { code: 'CSE-HE-6016', title: 'INTERNET OF THINGS (IOT)', pc: 6, go: 'B+', gp: 7, cp: 42 },
              { code: 'CSE-HE-6026', title: 'CAPSTONE PROJECT & VIVA', pc: 6, go: 'A', gp: 8, cp: 48 }
            ]
          }
        ]
      }
    ];
    fs.writeFileSync(GRADE_SHEETS_FALLBACK_FILE, JSON.stringify(defaultGradeSheets, null, 2));
  }
  if (!fs.existsSync(CAMPUSES_FALLBACK_FILE)) {
    const defaultCampuses: Campus[] = [
      { id: 'gcu', name: 'GCU', location: 'Main', established_year: '2012', description: 'Girijananda Chowdhury University main campus', status: 'Active' },
      { id: 'tezpur', name: 'Tezpur', location: 'Tezpur, Assam', established_year: '2015', description: 'Tezpur constituent campus', status: 'Active' }
    ];
    fs.writeFileSync(CAMPUSES_FALLBACK_FILE, JSON.stringify(defaultCampuses, null, 2));
  }
  if (!fs.existsSync(SCHOOLS_FALLBACK_FILE)) {
    const defaultSchools: School[] = [
      { id: 'cls', name: 'Center for Legal Studies', code: 'CLS', campus_id: 'gcu', dean_name: 'Dr. A. Roy', description: 'Legal Studies School', status: 'Active' },
      { id: 'cms', name: 'Centre for Multidisciplinary Studies', code: 'CMS', campus_id: 'gcu', dean_name: 'Dr. P. Sen', description: 'Multidisciplinary Studies', status: 'Active' },
      { id: 'soe', name: 'School Of Engineering and Technology', code: 'SOE', campus_id: 'gcu', dean_name: 'Dr. K. Rabha', description: 'Engineering and Technology', status: 'Active' }
    ];
    fs.writeFileSync(SCHOOLS_FALLBACK_FILE, JSON.stringify(defaultSchools, null, 2));
  }
  if (!fs.existsSync(DEPARTMENTS_FALLBACK_FILE)) {
    const defaultDeps: Department[] = [
      { id: 'cse', name: 'Computer Science and Engineering', code: 'CSE', school_id: 'soe', campus_id: 'gcu', hod_name: 'Dr. H. Barua', description: 'CSE Department', status: 'Active' },
      { id: 'ece', name: 'Electronics and Communication Engineering', code: 'ECE', school_id: 'soe', campus_id: 'gcu', hod_name: 'Dr. M. Saikia', description: 'ECE Department', status: 'Active' }
    ];
    fs.writeFileSync(DEPARTMENTS_FALLBACK_FILE, JSON.stringify(defaultDeps, null, 2));
  }
  if (!fs.existsSync(PROGRAMS_STRUCTURAL_FALLBACK_FILE)) {
    const defaultProgs: ProgramStructural[] = [
      { id: 'btech-cse', name: 'Bachelor of Technology in CSE', code: 'BTECH-CSE', department_id: 'cse', school_id: 'soe', duration_years: 4, description: 'B.Tech CSE program', status: 'Active' }
    ];
    fs.writeFileSync(PROGRAMS_STRUCTURAL_FALLBACK_FILE, JSON.stringify(defaultProgs, null, 2));
  }
  if (!fs.existsSync(ACADEMIC_YEARS_FALLBACK_FILE)) {
    const defaultAYs: AcademicYear[] = [
      { id: 'ay-2025-26', name: '2025-2026', code: 'AY2526', start_date: '2025-08-01', end_date: '2026-06-30', status: 'Active' }
    ];
    fs.writeFileSync(ACADEMIC_YEARS_FALLBACK_FILE, JSON.stringify(defaultAYs, null, 2));
  }
  if (!fs.existsSync(BATCHES_STRUCTURAL_FALLBACK_FILE)) {
    const defaultBatchesStruct: BatchStructural[] = [
      { id: 'batch-2025', name: 'CSE Batch 2025', code: 'CSE25', academic_year_id: 'ay-2025-26', intake_capacity: 60, status: 'Active' }
    ];
    fs.writeFileSync(BATCHES_STRUCTURAL_FALLBACK_FILE, JSON.stringify(defaultBatchesStruct, null, 2));
  }
  if (!fs.existsSync(SESSIONS_FALLBACK_FILE)) {
    const defaultSessions: Session[] = [
      { id: 'session-autumn-25', name: 'Autumn 2025', code: 'AUT25', academic_year_id: 'ay-2025-26', start_date: '2025-08-01', end_date: '2025-12-20', status: 'Active' }
    ];
    fs.writeFileSync(SESSIONS_FALLBACK_FILE, JSON.stringify(defaultSessions, null, 2));
  }
  if (!fs.existsSync(PROGRAM_OFFERINGS_FALLBACK_FILE)) {
    const defaultOfferings: ProgramOffering[] = [
      { id: 'offering-cse-25', program_id: 'btech-cse', academic_year_id: 'ay-2025-26', batch_id: 'batch-2025', campus_id: 'gcu', status: 'Active' }
    ];
    fs.writeFileSync(PROGRAM_OFFERINGS_FALLBACK_FILE, JSON.stringify(defaultOfferings, null, 2));
  }
  if (!fs.existsSync(ROLES_FALLBACK_FILE)) {
    const defaultRoles: Role[] = [
      {
        name: 'admin',
        description: 'Administrator with full dashboard control',
        permissions: [
          'admin:dashboard',
          'students:read',
          'students:write',
          'fees:read',
          'fees:write',
          'documents:read',
          'system:settings'
        ]
      },
      {
        name: 'registrar',
        description: 'Registrar Staff with student management capabilities',
        permissions: [
          'admin:dashboard',
          'students:read',
          'students:write',
          'documents:read'
        ]
      },
      {
        name: 'finance',
        description: 'Finance Staff with fee auditing capabilities',
        permissions: [
          'admin:dashboard',
          'students:read',
          'fees:read',
          'fees:write',
          'documents:read'
        ]
      },
      {
        name: 'student',
        description: 'Enrolled Student',
        permissions: [
          'student:dashboard',
          'student:documents'
        ]
      }
    ];
    fs.writeFileSync(ROLES_FALLBACK_FILE, JSON.stringify(defaultRoles, null, 2));
  }
  if (!fs.existsSync(INTERFACES_FALLBACK_FILE)) {
    const defaultInterfaces: InterfaceInfo[] = [
      { label: 'Overview', route_path: '/admin', required_permission: 'admin:dashboard', is_navigation_item: true, icon: 'Overview', display_order: 1 },
      { label: 'Student Directory', route_path: '/admin/students', required_permission: 'students:read', is_navigation_item: true, icon: 'Student Directory', display_order: 2 },
      { label: 'Add Student', route_path: '/admin/add-student', required_permission: 'students:write', is_navigation_item: true, icon: 'Add Student', display_order: 3 },
      { label: 'Fee Configuration', route_path: '/admin/fees', required_permission: 'fees:read', is_navigation_item: true, icon: 'Fee Configuration', display_order: 4 }
    ];
    fs.writeFileSync(INTERFACES_FALLBACK_FILE, JSON.stringify(defaultInterfaces, null, 2));
  }
  if (!fs.existsSync(USERS_FALLBACK_FILE) || fs.readFileSync(USERS_FALLBACK_FILE, 'utf-8').trim() === '[]') {
    const defaultUsers: UserAccount[] = [
      {
        id: 'admin',
        name: 'System Administrator',
        email: 'admin@school.edu',
        password_hash: 'admin1234',
        role: 'admin',
        created_at: new Date().toISOString()
      },
      {
        id: 'system',
        name: 'System Administrator',
        email: 'system@school.edu',
        password_hash: 'system123',
        role: 'admin',
        created_at: new Date().toISOString()
      },
      {
        id: 'registrar',
        name: 'Registrar Officer',
        email: 'registrar@school.edu',
        password_hash: 'registrar1234',
        role: 'registrar',
        created_at: new Date().toISOString()
      },
      {
        id: 'finance',
        name: 'Finance Officer',
        email: 'finance@school.edu',
        password_hash: 'finance1234',
        role: 'finance',
        created_at: new Date().toISOString()
      }
    ];
    fs.writeFileSync(USERS_FALLBACK_FILE, JSON.stringify(defaultUsers, null, 2));
  }
  if (!fs.existsSync(BATCHES_FALLBACK_FILE)) {
    const defaultBatches: Batch[] = [
      { id: '2025', name: 'Batch 2025' },
      { id: '2026', name: 'Batch 2026' },
      { id: 'upcoming', name: 'Upcoming' }
    ];
    fs.writeFileSync(BATCHES_FALLBACK_FILE, JSON.stringify(defaultBatches, null, 2));
  }
  if (!fs.existsSync(COURSES_FALLBACK_FILE)) {
    const defaultCourses: Course[] = [
      { id: 'cse', name: 'Computer Science & Engineering' },
      { id: 'civil', name: 'Civil Engineering' },
      { id: 'ba-english', name: 'BA in English' }
    ];
    fs.writeFileSync(COURSES_FALLBACK_FILE, JSON.stringify(defaultCourses, null, 2));
  }
  if (!fs.existsSync(SEMESTERS_FALLBACK_FILE)) {
    const defaultSemesters: Semester[] = [
      // CSE
      { id: 'cse-sem1', course_id: 'cse', name: 'Semester 1' },
      { id: 'cse-sem2', course_id: 'cse', name: 'Semester 2' },
      { id: 'cse-sem3', course_id: 'cse', name: 'Semester 3' },
      { id: 'cse-sem4', course_id: 'cse', name: 'Semester 4' },
      { id: 'cse-sem5', course_id: 'cse', name: 'Semester 5' },
      { id: 'cse-sem6', course_id: 'cse', name: 'Semester 6' },
      { id: 'cse-sem7', course_id: 'cse', name: 'Semester 7' },
      { id: 'cse-sem8', course_id: 'cse', name: 'Semester 8' },
      // Civil
      { id: 'civil-sem1', course_id: 'civil', name: 'Semester 1' },
      { id: 'civil-sem2', course_id: 'civil', name: 'Semester 2' },
      { id: 'civil-sem3', course_id: 'civil', name: 'Semester 3' },
      { id: 'civil-sem4', course_id: 'civil', name: 'Semester 4' },
      { id: 'civil-sem5', course_id: 'civil', name: 'Semester 5' },
      { id: 'civil-sem6', course_id: 'civil', name: 'Semester 6' },
      { id: 'civil-sem7', course_id: 'civil', name: 'Semester 7' },
      { id: 'civil-sem8', course_id: 'civil', name: 'Semester 8' },
      // BA English
      { id: 'bae-sem1', course_id: 'ba-english', name: 'Semester 1' },
      { id: 'bae-sem2', course_id: 'ba-english', name: 'Semester 2' },
      { id: 'bae-sem3', course_id: 'ba-english', name: 'Semester 3' },
      { id: 'bae-sem4', course_id: 'ba-english', name: 'Semester 4' },
      { id: 'bae-sem5', course_id: 'ba-english', name: 'Semester 5' },
      { id: 'bae-sem6', course_id: 'ba-english', name: 'Semester 6' }
    ];
    fs.writeFileSync(SEMESTERS_FALLBACK_FILE, JSON.stringify(defaultSemesters, null, 2));
  }
  if (!fs.existsSync(BATCH_FEES_FALLBACK_FILE)) {
    const defaultBatchFees: BatchFee[] = [
      { id: 'fee1', course_id: 'cse', batch_id: '2024', term: '3rd Semester', fee_name: '3rd Semester Fee', amount: 57500, due_date: '30/08/2024', status: 'active' },
      { id: 'fee2', course_id: 'cse', batch_id: '2024', term: '4th Semester', fee_name: '4th Semester Fee', amount: 45500, due_date: '30/01/2025', status: 'active' },
      { id: 'fee3', course_id: 'cse', batch_id: '2024', term: '5th Semester', fee_name: '5th Semester Fee', amount: 45500, due_date: '30/08/2025', status: 'active' },
      { id: 'fee4', course_id: 'cse', batch_id: '2024', term: '6th Semester', fee_name: '6th Semester Fee', amount: 45500, due_date: '30/01/2026', status: 'active' },
      { id: 'fee5', course_id: 'cse', batch_id: '2024', term: '7th Semester', fee_name: '7th Semester Fee', amount: 45500, due_date: '30/08/2026', status: 'active' },
      { id: 'fee6', course_id: 'cse', batch_id: '2025', term: '3rd Semester', fee_name: '3rd Semester Fee', amount: 57500, due_date: '30/08/2025', status: 'active' },
      { id: 'fee7', course_id: 'cse', batch_id: '2025', term: '4th Semester', fee_name: '4th Semester Fee', amount: 45500, due_date: '30/01/2026', status: 'active' },
      { id: 'fee8', course_id: 'cse', batch_id: '2025', term: '5th Semester', fee_name: '5th Semester Fee', amount: 45500, due_date: '30/08/2026', status: 'active' },
      { id: 'fee9', course_id: 'cse', batch_id: '2026', term: '3rd Semester', fee_name: '3rd Semester Fee', amount: 58500, due_date: '06/05/2026', status: 'active' },
      { id: 'fee10', course_id: 'cse', batch_id: '2026', term: '1st Semester', fee_name: 'Admission Fee', amount: 10000, due_date: '19/03/2026', status: 'active' },
      { id: 'fee11', course_id: 'civil', batch_id: '2024', term: '3rd Semester', fee_name: '3rd Semester Fee', amount: 57500, due_date: '30/08/2024', status: 'active' },
      { id: 'fee12', course_id: 'civil', batch_id: '2024', term: '4th Semester', fee_name: '4th Semester Fee', amount: 45500, due_date: '30/01/2025', status: 'active' },
      { id: 'fee13', course_id: 'civil', batch_id: '2024', term: '5th Semester', fee_name: '5th Semester Fee', amount: 45500, due_date: '30/08/2025', status: 'active' },
      { id: 'fee14', course_id: 'civil', batch_id: '2024', term: '6th Semester', fee_name: '6th Semester Fee', amount: 45500, due_date: '30/01/2026', status: 'active' }
    ];
    fs.writeFileSync(BATCH_FEES_FALLBACK_FILE, JSON.stringify(defaultBatchFees, null, 2));
  }
}

// --- PostgreSQL Pool Setup ---
let pool: Pool | null = null;
let isPostgres = false;

if (process.env.DATABASE_URL) {
  try {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis: 1000,
    });
    isPostgres = true;
  } catch (err) {
    console.warn('❌ Failed to initialize PostgreSQL Pool, falling back to JSON storage:', err);
    isPostgres = false;
  }
}

// --- MongoDB Setup & Caching ---
let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;
let mongoFailedUntil = 0;

async function connectToMongo(): Promise<{ client: MongoClient; db: Db }> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set in environment variables');
  
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  if (Date.now() < mongoFailedUntil) {
    throw new Error('MongoDB connection skipped due to recent offline timeout');
  }
  
  try {
    const client = new MongoClient(uri, {
      connectTimeoutMS: 1000,
      serverSelectionTimeoutMS: 1000,
    });
    await client.connect();
    
    // Extract db name from URI or fallback to 'student_db'
    const urlParts = uri.split('?')[0].split('/');
    const dbName = urlParts[urlParts.length - 1] || 'student_db';
    
    const db = client.db(dbName);
    cachedClient = client;
    cachedDb = db;
    return { client, db };
  } catch (err) {
    mongoFailedUntil = Date.now() + 30000; // Cache connection failure for 30 seconds
    throw err;
  }
}

// Helper to get active collection or null
async function getMongoCollection(): Promise<Collection<Student> | null> {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<Student>('students');
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err);
    return null;
  }
}

async function getMongoDocumentsCollection(): Promise<Collection<DocumentInfo> | null> {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<DocumentInfo>('documents');
  } catch (err) {
    console.error('Failed to connect to MongoDB documents collection:', err);
    return null;
  }
}

async function getMongoRolesCollection(): Promise<Collection<Role> | null> {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<Role>('roles');
  } catch (err) {
    console.error('Failed to connect to MongoDB roles collection:', err);
    return null;
  }
}

async function getMongoUserAccountsCollection(): Promise<Collection<UserAccount> | null> {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<UserAccount>('users');
  } catch (err) {
    console.error('Failed to connect to MongoDB users collection:', err);
    return null;
  }
}

async function getMongoInterfacesCollection(): Promise<Collection<InterfaceInfo> | null> {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<InterfaceInfo>('interfaces');
  } catch (err) {
    console.error('Failed to connect to MongoDB interfaces collection:', err);
    return null;
  }
}

async function getMongoBatchesCollection(): Promise<Collection<Batch> | null> {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<Batch>('batches');
  } catch (err) {
    console.error('Failed to connect to MongoDB batches collection:', err);
    return null;
  }
}

async function getMongoCoursesCollection(): Promise<Collection<Course> | null> {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<Course>('courses');
  } catch (err) {
    console.error('Failed to connect to MongoDB courses collection:', err);
    return null;
  }
}

async function getMongoSemestersCollection(): Promise<Collection<Semester> | null> {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<Semester>('semesters');
  } catch (err) {
    console.error('Failed to connect to MongoDB semesters collection:', err);
    return null;
  }
}

export async function getMongoApplicantsCollection(): Promise<Collection<Applicant> | null> {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<Applicant>('applicants');
  } catch (err) {
    console.error('Failed to connect to MongoDB applicants collection:', err);
    return null;
  }
}

// Auto-migrate JSON data to MongoDB if MongoDB collection is empty
async function autoMigrateJsonToMongo(collection: Collection<Student>) {
  try {
    const count = await collection.countDocuments();
    if (count === 0) {
      initFallbackDb();
      if (fs.existsSync(FALLBACK_FILE)) {
        const fileContent = fs.readFileSync(FALLBACK_FILE, 'utf-8');
        const students = JSON.parse(fileContent) as Student[];
        if (students.length > 0) {
          console.log(`[Migration] Migrating ${students.length} students from JSON fallback to MongoDB...`);
          // Clean up JSON documents by stripping any potential MongoDB keys
          const cleanStudents = students.map(st => {
            const { ...clean } = st;
            return clean;
          });
          await collection.insertMany(cleanStudents);
          console.log('[Migration] Migration to MongoDB completed successfully!');
        }
      }
    }
  } catch (err) {
    console.error('[Migration] Failed to run auto-migration:', err);
  }
}

async function autoMigrateDocumentsJsonToMongo(collection: Collection<DocumentInfo>) {
  try {
    const count = await collection.countDocuments();
    if (count === 0) {
      initFallbackDb();
      if (fs.existsSync(DOCUMENTS_FALLBACK_FILE)) {
        const fileContent = fs.readFileSync(DOCUMENTS_FALLBACK_FILE, 'utf-8');
        const documents = JSON.parse(fileContent) as DocumentInfo[];
        if (documents.length > 0) {
          console.log(`[Migration] Migrating ${documents.length} documents from JSON fallback to MongoDB...`);
          await collection.insertMany(documents);
          console.log('[Migration] Documents migration to MongoDB completed successfully!');
        }
      }
    }
  } catch (err) {
    console.error('[Migration] Failed to run documents auto-migration:', err);
  }
}

// Helper to seed access control data
async function seedAccessControlData(
  rolesCol: Collection<Role>,
  usersCol: Collection<UserAccount>,
  interfacesCol: Collection<InterfaceInfo>
) {
  try {
    const rolesCount = await rolesCol.countDocuments();
    if (rolesCount === 0) {
      console.log('[Seeding] Seeding default roles...');
      await rolesCol.insertMany([
        {
          name: 'admin',
          description: 'Administrator with full dashboard control',
          permissions: [
            'admin:dashboard',
            'students:read',
            'students:write',
            'fees:read',
            'fees:write',
            'documents:read',
            'system:settings'
          ]
        },
        {
          name: 'registrar',
          description: 'Registrar Staff with student management capabilities',
          permissions: [
            'admin:dashboard',
            'students:read',
            'students:write',
            'documents:read'
          ]
        },
        {
          name: 'finance',
          description: 'Finance Staff with fee auditing capabilities',
          permissions: [
            'admin:dashboard',
            'students:read',
            'fees:read',
            'fees:write',
            'documents:read'
          ]
        },
        {
          name: 'student',
          description: 'Enrolled Student',
          permissions: [
            'student:dashboard',
            'student:documents'
          ]
        }
      ]);
    } else {
      // Dynamic fix: ensure finance has students:read in database if already seeded
      await rolesCol.updateOne(
        { name: 'finance' },
        { $addToSet: { permissions: 'students:read' } }
      );
    }

    const interfacesCount = await interfacesCol.countDocuments();
    if (interfacesCount === 0) {
      console.log('[Seeding] Seeding default interfaces/routes...');
      await interfacesCol.insertMany([
        { label: 'Overview', route_path: '/admin', required_permission: 'admin:dashboard', is_navigation_item: true, icon: 'Overview', display_order: 1 },
        { label: 'Student Directory', route_path: '/admin/students', required_permission: 'students:read', is_navigation_item: true, icon: 'Student Directory', display_order: 2 },
        { label: 'Add Student', route_path: '/admin/add-student', required_permission: 'students:write', is_navigation_item: true, icon: 'Add Student', display_order: 3 },
        { label: 'Fee Configuration', route_path: '/admin/fees', required_permission: 'fees:read', is_navigation_item: true, icon: 'Fee Configuration', display_order: 4 }
      ]);
    } else {
      // Dynamic fix: ensure Fee Configuration is seeded if already exists but was not created
      const checkFees = await interfacesCol.findOne({ route_path: '/admin/fees' });
      if (!checkFees) {
        await interfacesCol.insertOne({
          label: 'Fee Configuration',
          route_path: '/admin/fees',
          required_permission: 'fees:read',
          is_navigation_item: true,
          icon: 'Fee Configuration',
          display_order: 4
        });
      }
    }

    // Dynamic Seeding of users
    const adminUsername = process.env.ADMIN_USERNAME || 'admin';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin1234';

    const checkAdmin = await usersCol.findOne({ id: adminUsername });
    if (!checkAdmin) {
      console.log('[Seeding] Creating default admin user...');
      const { hashPassword } = await import('./auth');
      const password_hash = await hashPassword(adminPassword);
      await usersCol.insertOne({
        id: adminUsername,
        name: 'System Administrator',
        email: 'admin@school.edu',
        password_hash,
        role: 'admin',
        created_at: new Date().toISOString()
      });
    }

    const checkRegistrar = await usersCol.findOne({ id: 'registrar' });
    if (!checkRegistrar) {
      console.log('[Seeding] Creating default registrar user...');
      const { hashPassword } = await import('./auth');
      const registrar_hash = await hashPassword('registrar1234');
      await usersCol.insertOne({
        id: 'registrar',
        name: 'Registrar Officer',
        email: 'registrar@school.edu',
        password_hash: registrar_hash,
        role: 'registrar',
        created_at: new Date().toISOString()
      });
    }

    const checkFinance = await usersCol.findOne({ id: 'finance' });
    if (!checkFinance) {
      console.log('[Seeding] Creating default finance user...');
      const { hashPassword } = await import('./auth');
      const finance_hash = await hashPassword('finance1234');
      await usersCol.insertOne({
        id: 'finance',
        name: 'Finance Officer',
        email: 'finance@school.edu',
        password_hash: finance_hash,
        role: 'finance',
        created_at: new Date().toISOString()
      });
    }
  } catch (err) {
    console.error('[Seeding] Error seeding access control data:', err);
  }
}

// Function to test DB connection and run migrations / setup
export async function getDbStatus(): Promise<{ connected: boolean; type: 'mongodb' | 'postgresql' | 'json'; error?: string }> {
  // 1. Try MongoDB
  if (process.env.MONGODB_URI) {
    try {
      const { db } = await connectToMongo();
      await db.command({ ping: 1 });
      const collection = db.collection<Student>('students');
      
      // Auto migrate JSON to MongoDB
      await autoMigrateJsonToMongo(collection);
      
      // Build Unique Indexes
      await collection.createIndex({ id: 1 }, { unique: true });
      await collection.createIndex({ email: 1 }, { unique: true });

      // Setup documents collection index and migration
      const docCollection = db.collection<DocumentInfo>('documents');
      await autoMigrateDocumentsJsonToMongo(docCollection);
      await docCollection.createIndex({ id: 1 }, { unique: true });
      
      // Setup dynamic roles and access control collections
      const rolesCol = db.collection<Role>('roles');
      await rolesCol.createIndex({ name: 1 }, { unique: true });

      const usersCol = db.collection<UserAccount>('users');
      await usersCol.createIndex({ id: 1 }, { unique: true });
      await usersCol.createIndex({ email: 1 }, { unique: true });

      const interfacesCol = db.collection<InterfaceInfo>('interfaces');
      await interfacesCol.createIndex({ route_path: 1 }, { unique: true });

      await seedAccessControlData(rolesCol, usersCol, interfacesCol);

      // Setup structural entities for MongoDB
      const campusesCol = db.collection<Campus>('campuses');
      await campusesCol.createIndex({ id: 1 }, { unique: true });
      if (await campusesCol.countDocuments() === 0) {
        await campusesCol.insertMany([
          { id: 'gcu', name: 'GCU', location: 'Main', established_year: '2012', description: 'Girijananda Chowdhury University main campus', status: 'Active' },
          { id: 'tezpur', name: 'Tezpur', location: 'Tezpur, Assam', established_year: '2015', description: 'Tezpur constituent campus', status: 'Active' }
        ]);
      }

      const schoolsCol = db.collection<School>('schools');
      await schoolsCol.createIndex({ id: 1 }, { unique: true });
      if (await schoolsCol.countDocuments() === 0) {
        await schoolsCol.insertMany([
          { id: 'cls', name: 'Center for Legal Studies', code: 'CLS', campus_id: 'gcu', dean_name: 'Dr. A. Roy', description: 'Legal Studies School', status: 'Active' },
          { id: 'cms', name: 'Centre for Multidisciplinary Studies', code: 'CMS', campus_id: 'gcu', dean_name: 'Dr. P. Sen', description: 'Multidisciplinary Studies', status: 'Active' },
          { id: 'soe', name: 'School Of Engineering and Technology', code: 'SOE', campus_id: 'gcu', dean_name: 'Dr. K. Rabha', description: 'Engineering and Technology', status: 'Active' }
        ]);
      }

      const departmentsCol = db.collection<Department>('departments');
      await departmentsCol.createIndex({ id: 1 }, { unique: true });
      if (await departmentsCol.countDocuments() === 0) {
        await departmentsCol.insertMany([
          { id: 'cse', name: 'Computer Science and Engineering', code: 'CSE', school_id: 'soe', campus_id: 'gcu', hod_name: 'Dr. H. Barua', description: 'CSE Department', status: 'Active' },
          { id: 'ece', name: 'Electronics and Communication Engineering', code: 'ECE', school_id: 'soe', campus_id: 'gcu', hod_name: 'Dr. M. Saikia', description: 'ECE Department', status: 'Active' }
        ]);
      }

      const programsStructuralCol = db.collection<ProgramStructural>('programs_structural');
      await programsStructuralCol.createIndex({ id: 1 }, { unique: true });
      if (await programsStructuralCol.countDocuments() === 0) {
        await programsStructuralCol.insertMany([
          { id: 'btech-cse', name: 'Bachelor of Technology in CSE', code: 'BTECH-CSE', department_id: 'cse', school_id: 'soe', duration_years: 4, description: 'B.Tech CSE program', status: 'Active' }
        ]);
      }

      const academicYearsCol = db.collection<AcademicYear>('academic_years');
      await academicYearsCol.createIndex({ id: 1 }, { unique: true });
      if (await academicYearsCol.countDocuments() === 0) {
        await academicYearsCol.insertMany([
          { id: 'ay-2025-26', name: '2025-2026', code: 'AY2526', start_date: '2025-08-01', end_date: '2026-06-30', status: 'Active' }
        ]);
      }

      const batchesStructuralCol = db.collection<BatchStructural>('batches_structural');
      await batchesStructuralCol.createIndex({ id: 1 }, { unique: true });
      if (await batchesStructuralCol.countDocuments() === 0) {
        await batchesStructuralCol.insertMany([
          { id: 'batch-2025', name: 'CSE Batch 2025', code: 'CSE25', academic_year_id: 'ay-2025-26', intake_capacity: 60, status: 'Active' }
        ]);
      }

      const sessionsCol = db.collection<Session>('sessions');
      await sessionsCol.createIndex({ id: 1 }, { unique: true });
      if (await sessionsCol.countDocuments() === 0) {
        await sessionsCol.insertMany([
          { id: 'session-autumn-25', name: 'Autumn 2025', code: 'AUT25', academic_year_id: 'ay-2025-26', start_date: '2025-08-01', end_date: '2025-12-20', status: 'Active' }
        ]);
      }

      const programOfferingsCol = db.collection<ProgramOffering>('program_offerings');
      await programOfferingsCol.createIndex({ id: 1 }, { unique: true });
      const applicantsCol = db.collection<Applicant>('applicants');
      await applicantsCol.createIndex({ id: 1 }, { unique: true });
      if (await programOfferingsCol.countDocuments() === 0) {
        await programOfferingsCol.insertMany([
          { id: 'offering-cse-25', program_id: 'btech-cse', academic_year_id: 'ay-2025-26', batch_id: 'batch-2025', campus_id: 'gcu', status: 'Active' }
        ]);
      }

      // Setup batches, courses, and semesters for MongoDB
      const batchesCol = db.collection<Batch>('batches');
      await batchesCol.createIndex({ id: 1 }, { unique: true });
      if (await batchesCol.countDocuments() === 0) {
        await batchesCol.insertMany([
          { id: '2025', name: 'Batch 2025' },
          { id: '2026', name: 'Batch 2026' },
          { id: 'upcoming', name: 'Upcoming' }
        ]);
      }

      const coursesCol = db.collection<Course>('courses');
      await coursesCol.createIndex({ id: 1 }, { unique: true });
      if (await coursesCol.countDocuments() === 0) {
        await coursesCol.insertMany([
          { id: 'cse', name: 'Computer Science & Engineering' },
          { id: 'civil', name: 'Civil Engineering' },
          { id: 'ba-english', name: 'BA in English' }
        ]);
      }

      const semestersCol = db.collection<Semester>('semesters');
      await semestersCol.createIndex({ id: 1 }, { unique: true });
      if (await semestersCol.countDocuments() === 0) {
        const cseBreakdown = [
          { name: 'Tuition Fee', amount: 15000 },
          { name: 'Lab Fee', amount: 5000 }
        ];
        const civilBreakdown = [
          { name: 'Tuition Fee', amount: 14000 },
          { name: 'Practical Fee', amount: 6000 }
        ];
        const baeBreakdown = [
          { name: 'Tuition Fee', amount: 12000 },
          { name: 'Library Fee', amount: 8000 }
        ];
        await semestersCol.insertMany([
          { id: 'cse-sem1', course_id: 'cse', name: 'Semester 1', total_fee: 20000, fee_breakdown: cseBreakdown },
          { id: 'cse-sem2', course_id: 'cse', name: 'Semester 2', total_fee: 20000, fee_breakdown: cseBreakdown },
          { id: 'cse-sem3', course_id: 'cse', name: 'Semester 3', total_fee: 20000, fee_breakdown: cseBreakdown },
          { id: 'cse-sem4', course_id: 'cse', name: 'Semester 4', total_fee: 20000, fee_breakdown: cseBreakdown },
          { id: 'cse-sem5', course_id: 'cse', name: 'Semester 5', total_fee: 20000, fee_breakdown: cseBreakdown },
          { id: 'cse-sem6', course_id: 'cse', name: 'Semester 6', total_fee: 20000, fee_breakdown: cseBreakdown },
          { id: 'cse-sem7', course_id: 'cse', name: 'Semester 7', total_fee: 20000, fee_breakdown: cseBreakdown },
          { id: 'cse-sem8', course_id: 'cse', name: 'Semester 8', total_fee: 20000, fee_breakdown: cseBreakdown },
          { id: 'civil-sem1', course_id: 'civil', name: 'Semester 1', total_fee: 20000, fee_breakdown: civilBreakdown },
          { id: 'civil-sem2', course_id: 'civil', name: 'Semester 2', total_fee: 20000, fee_breakdown: civilBreakdown },
          { id: 'civil-sem3', course_id: 'civil', name: 'Semester 3', total_fee: 20000, fee_breakdown: civilBreakdown },
          { id: 'civil-sem4', course_id: 'civil', name: 'Semester 4', total_fee: 20000, fee_breakdown: civilBreakdown },
          { id: 'civil-sem5', course_id: 'civil', name: 'Semester 5', total_fee: 20000, fee_breakdown: civilBreakdown },
          { id: 'civil-sem6', course_id: 'civil', name: 'Semester 6', total_fee: 20000, fee_breakdown: civilBreakdown },
          { id: 'civil-sem7', course_id: 'civil', name: 'Semester 7', total_fee: 20000, fee_breakdown: civilBreakdown },
          { id: 'civil-sem8', course_id: 'civil', name: 'Semester 8', total_fee: 20000, fee_breakdown: civilBreakdown },
          { id: 'bae-sem1', course_id: 'ba-english', name: 'Semester 1', total_fee: 20000, fee_breakdown: baeBreakdown },
          { id: 'bae-sem2', course_id: 'ba-english', name: 'Semester 2', total_fee: 20000, fee_breakdown: baeBreakdown },
          { id: 'bae-sem3', course_id: 'ba-english', name: 'Semester 3', total_fee: 20000, fee_breakdown: baeBreakdown },
          { id: 'bae-sem4', course_id: 'ba-english', name: 'Semester 4', total_fee: 20000, fee_breakdown: baeBreakdown },
          { id: 'bae-sem5', course_id: 'ba-english', name: 'Semester 5', total_fee: 20000, fee_breakdown: baeBreakdown },
          { id: 'bae-sem6', course_id: 'ba-english', name: 'Semester 6', total_fee: 20000, fee_breakdown: baeBreakdown }
        ]);
      }

      const batchFeesCol = db.collection<BatchFee>('batch_fees');
      await batchFeesCol.createIndex({ id: 1 }, { unique: true });
      if (await batchFeesCol.countDocuments() === 0) {
        await batchFeesCol.insertMany([
          { id: 'fee1', course_id: 'cse', batch_id: '2024', term: '3rd Semester', fee_name: '3rd Semester Fee', amount: 57500, due_date: '30/08/2024', status: 'active' },
          { id: 'fee2', course_id: 'cse', batch_id: '2024', term: '4th Semester', fee_name: '4th Semester Fee', amount: 45500, due_date: '30/01/2025', status: 'active' },
          { id: 'fee3', course_id: 'cse', batch_id: '2024', term: '5th Semester', fee_name: '5th Semester Fee', amount: 45500, due_date: '30/08/2025', status: 'active' },
          { id: 'fee4', course_id: 'cse', batch_id: '2024', term: '6th Semester', fee_name: '6th Semester Fee', amount: 45500, due_date: '30/01/2026', status: 'active' },
          { id: 'fee5', course_id: 'cse', batch_id: '2024', term: '7th Semester', fee_name: '7th Semester Fee', amount: 45500, due_date: '30/08/2026', status: 'active' },
          { id: 'fee6', course_id: 'cse', batch_id: '2025', term: '3rd Semester', fee_name: '3rd Semester Fee', amount: 57500, due_date: '30/08/2025', status: 'active' },
          { id: 'fee7', course_id: 'cse', batch_id: '2025', term: '4th Semester', fee_name: '4th Semester Fee', amount: 45500, due_date: '30/01/2026', status: 'active' },
          { id: 'fee8', course_id: 'cse', batch_id: '2025', term: '5th Semester', fee_name: '5th Semester Fee', amount: 45500, due_date: '30/08/2026', status: 'active' },
          { id: 'fee9', course_id: 'cse', batch_id: '2026', term: '3rd Semester', fee_name: '3rd Semester Fee', amount: 58500, due_date: '06/05/2026', status: 'active' },
          { id: 'fee10', course_id: 'cse', batch_id: '2026', term: '1st Semester', fee_name: 'Admission Fee', amount: 10000, due_date: '19/03/2026', status: 'active' },
          { id: 'fee11', course_id: 'civil', batch_id: '2024', term: '3rd Semester', fee_name: '3rd Semester Fee', amount: 57500, due_date: '30/08/2024', status: 'active' },
          { id: 'fee12', course_id: 'civil', batch_id: '2024', term: '4th Semester', fee_name: '4th Semester Fee', amount: 45500, due_date: '30/01/2025', status: 'active' },
          { id: 'fee13', course_id: 'civil', batch_id: '2024', term: '5th Semester', fee_name: '5th Semester Fee', amount: 45500, due_date: '30/08/2025', status: 'active' },
          { id: 'fee14', course_id: 'civil', batch_id: '2024', term: '6th Semester', fee_name: '6th Semester Fee', amount: 45500, due_date: '30/01/2026', status: 'active' }
        ]);
      }

      return { connected: true, type: 'mongodb' };
    } catch (err: any) {
      console.warn('❌ MongoDB connection failed, trying PostgreSQL fallback:', err.message);
    }
  }

  // 2. Try PostgreSQL Fallback
  if (isPostgres && pool) {
    try {
      const client = await pool.connect();
      // Create table if it doesn't exist
      await client.query(`
        CREATE TABLE IF NOT EXISTS students (
          id VARCHAR(50) PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          email VARCHAR(100) UNIQUE NOT NULL,
          contact_number VARCHAR(20) NOT NULL,
          address TEXT NOT NULL,
          program VARCHAR(100) NOT NULL,
          photo_url TEXT,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          extra_data TEXT
        )
      `);

      // Add extra_data column to students if not created
      await client.query(`
        ALTER TABLE students ADD COLUMN IF NOT EXISTS extra_data TEXT
      `);

      // Add fee columns if they don't exist
      const feeColumns = [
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
        'is_blocked'
      ];

      for (const col of feeColumns) {
        await client.query(`
          ALTER TABLE students ADD COLUMN IF NOT EXISTS ${col} BOOLEAN DEFAULT false
        `);
      }

      // Add reset token columns
      await client.query(`
        ALTER TABLE students ADD COLUMN IF NOT EXISTS reset_token TEXT
      `);
      await client.query(`
        ALTER TABLE students ADD COLUMN IF NOT EXISTS reset_expires TIMESTAMP
      `);
      await client.query(`
        ALTER TABLE students ADD COLUMN IF NOT EXISTS has_logged_in BOOLEAN DEFAULT false
      `);

      // Create documents table
      await client.query(`
        CREATE TABLE IF NOT EXISTS documents (
          id VARCHAR(50) PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          filename VARCHAR(255) NOT NULL,
          file_url TEXT NOT NULL,
          uploaded_by VARCHAR(50) NOT NULL,
          uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          file_size INT,
          student_id VARCHAR(50)
        )
      `);

      // Create import_history table
      await client.query(`
        CREATE TABLE IF NOT EXISTS import_history (
          id VARCHAR(50) PRIMARY KEY,
          filename VARCHAR(255) NOT NULL,
          imported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          record_count INT NOT NULL,
          status VARCHAR(50) NOT NULL
        )
      `);

      // Create access control tables for Postgres
      await client.query(`
        CREATE TABLE IF NOT EXISTS roles (
          name VARCHAR(50) PRIMARY KEY,
          description TEXT NOT NULL,
          permissions TEXT[] NOT NULL
        )
      `);
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          id VARCHAR(50) PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          email VARCHAR(100) UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          role VARCHAR(50) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      await client.query(`
        CREATE TABLE IF NOT EXISTS interfaces (
          label VARCHAR(100) NOT NULL,
          route_path VARCHAR(255) PRIMARY KEY,
          required_permission VARCHAR(100) NOT NULL,
          is_navigation_item BOOLEAN DEFAULT false,
          icon VARCHAR(50),
          display_order INT DEFAULT 0
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS batches (
          id VARCHAR(50) PRIMARY KEY,
          name VARCHAR(100) NOT NULL
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS courses (
          id VARCHAR(50) PRIMARY KEY,
          name VARCHAR(100) NOT NULL
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS semesters (
          id VARCHAR(50) PRIMARY KEY,
          course_id VARCHAR(50) REFERENCES courses(id) ON DELETE CASCADE,
          name VARCHAR(100) NOT NULL,
          total_fee DOUBLE PRECISION DEFAULT 0,
          fee_breakdown TEXT DEFAULT '[]'
        )
      `);

      await client.query(`
        ALTER TABLE semesters ADD COLUMN IF NOT EXISTS total_fee DOUBLE PRECISION DEFAULT 0
      `);
      await client.query(`
        ALTER TABLE semesters ADD COLUMN IF NOT EXISTS fee_breakdown TEXT DEFAULT '[]'
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS campuses (
          id VARCHAR(50) PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          location VARCHAR(255),
          established_year VARCHAR(50),
          description TEXT,
          status VARCHAR(20) DEFAULT 'Active'
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS schools (
          id VARCHAR(50) PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          code VARCHAR(50),
          campus_id VARCHAR(50) REFERENCES campuses(id) ON DELETE CASCADE,
          dean_name VARCHAR(100),
          description TEXT,
          status VARCHAR(20) DEFAULT 'Active'
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS departments (
          id VARCHAR(50) PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          code VARCHAR(50),
          school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
          campus_id VARCHAR(50) REFERENCES campuses(id) ON DELETE CASCADE,
          hod_name VARCHAR(100),
          description TEXT,
          status VARCHAR(20) DEFAULT 'Active'
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS programs_structural (
          id VARCHAR(50) PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          code VARCHAR(50),
          department_id VARCHAR(50) REFERENCES departments(id) ON DELETE CASCADE,
          school_id VARCHAR(50) REFERENCES schools(id) ON DELETE CASCADE,
          duration_years INT,
          description TEXT,
          status VARCHAR(20) DEFAULT 'Active'
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS academic_years (
          id VARCHAR(50) PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          code VARCHAR(50),
          start_date VARCHAR(50),
          end_date VARCHAR(50),
          status VARCHAR(20) DEFAULT 'Active'
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS batches_structural (
          id VARCHAR(50) PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          code VARCHAR(50),
          academic_year_id VARCHAR(50) REFERENCES academic_years(id) ON DELETE CASCADE,
          intake_capacity INT,
          status VARCHAR(20) DEFAULT 'Active'
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS sessions (
          id VARCHAR(50) PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          code VARCHAR(50),
          academic_year_id VARCHAR(50) REFERENCES academic_years(id) ON DELETE CASCADE,
          start_date VARCHAR(50),
          end_date VARCHAR(50),
          status VARCHAR(20) DEFAULT 'Active'
        )
      `);

      await client.query(`
        CREATE TABLE IF NOT EXISTS program_offerings (
          id VARCHAR(50) PRIMARY KEY,
          program_id VARCHAR(50) REFERENCES programs_structural(id) ON DELETE CASCADE,
          academic_year_id VARCHAR(50) REFERENCES academic_years(id) ON DELETE CASCADE,
          batch_id VARCHAR(50) REFERENCES batches_structural(id) ON DELETE CASCADE,
          campus_id VARCHAR(50) REFERENCES campuses(id) ON DELETE CASCADE,
          status VARCHAR(20) DEFAULT 'Active'
        )
      `);

      // Seed default structural data if empty
      const campusesCount = await client.query('SELECT COUNT(*) FROM campuses');
      if (parseInt(campusesCount.rows[0].count, 10) === 0) {
        await client.query(`
          INSERT INTO campuses (id, name, location, established_year, description, status) VALUES
          ('gcu', 'GCU', 'Main', '2012', 'Girijananda Chowdhury University main campus', 'Active'),
          ('tezpur', 'Tezpur', 'Tezpur, Assam', '2015', 'Tezpur constituent campus', 'Active')
        `);
      }

      const schoolsCount = await client.query('SELECT COUNT(*) FROM schools');
      if (parseInt(schoolsCount.rows[0].count, 10) === 0) {
        await client.query(`
          INSERT INTO schools (id, name, code, campus_id, dean_name, description, status) VALUES
          ('cls', 'Center for Legal Studies', 'CLS', 'gcu', 'Dr. A. Roy', 'Legal Studies School', 'Active'),
          ('cms', 'Centre for Multidisciplinary Studies', 'CMS', 'gcu', 'Dr. P. Sen', 'Multidisciplinary Studies', 'Active'),
          ('soe', 'School Of Engineering and Technology', 'SOE', 'gcu', 'Dr. K. Rabha', 'Engineering and Technology', 'Active')
        `);
      }

      const departmentsCount = await client.query('SELECT COUNT(*) FROM departments');
      if (parseInt(departmentsCount.rows[0].count, 10) === 0) {
        await client.query(`
          INSERT INTO departments (id, name, code, school_id, campus_id, hod_name, description, status) VALUES
          ('cse', 'Computer Science and Engineering', 'CSE', 'soe', 'gcu', 'Dr. H. Barua', 'CSE Department', 'Active'),
          ('ece', 'Electronics and Communication Engineering', 'ECE', 'soe', 'gcu', 'Dr. M. Saikia', 'ECE Department', 'Active')
        `);
      }

      const programsStructuralCount = await client.query('SELECT COUNT(*) FROM programs_structural');
      if (parseInt(programsStructuralCount.rows[0].count, 10) === 0) {
        await client.query(`
          INSERT INTO programs_structural (id, name, code, department_id, school_id, duration_years, description, status) VALUES
          ('btech-cse', 'Bachelor of Technology in CSE', 'BTECH-CSE', 'cse', 'soe', 4, 'B.Tech CSE program', 'Active')
        `);
      }

      const academicYearsCount = await client.query('SELECT COUNT(*) FROM academic_years');
      if (parseInt(academicYearsCount.rows[0].count, 10) === 0) {
        await client.query(`
          INSERT INTO academic_years (id, name, code, start_date, end_date, status) VALUES
          ('ay-2025-26', '2025-2026', 'AY2526', '2025-08-01', '2026-06-30', 'Active')
        `);
      }

      const batchesStructuralCount = await client.query('SELECT COUNT(*) FROM batches_structural');
      if (parseInt(batchesStructuralCount.rows[0].count, 10) === 0) {
        await client.query(`
          INSERT INTO batches_structural (id, name, code, academic_year_id, intake_capacity, status) VALUES
          ('batch-2025', 'CSE Batch 2025', 'CSE25', 'ay-2025-26', 60, 'Active')
        `);
      }

      const sessionsCount = await client.query('SELECT COUNT(*) FROM sessions');
      if (parseInt(sessionsCount.rows[0].count, 10) === 0) {
        await client.query(`
          INSERT INTO sessions (id, name, code, academic_year_id, start_date, end_date, status) VALUES
          ('session-autumn-25', 'Autumn 2025', 'AUT25', 'ay-2025-26', '2025-08-01', '2025-12-20', 'Active')
        `);
      }

      const programOfferingsCount = await client.query('SELECT COUNT(*) FROM program_offerings');
      if (parseInt(programOfferingsCount.rows[0].count, 10) === 0) {
        await client.query(`
          INSERT INTO program_offerings (id, program_id, academic_year_id, batch_id, campus_id, status) VALUES
          ('offering-cse-25', 'btech-cse', 'ay-2025-26', 'batch-2025', 'gcu', 'Active')
        `);
      }

      // Seed Postgres tables
      const batchesCount = await client.query('SELECT COUNT(*) FROM batches');
      if (parseInt(batchesCount.rows[0].count, 10) === 0) {
        await client.query(`
          INSERT INTO batches (id, name) VALUES
          ('2025', 'Batch 2025'),
          ('2026', 'Batch 2026'),
          ('upcoming', 'Upcoming')
        `);
      }

      const coursesCount = await client.query('SELECT COUNT(*) FROM courses');
      if (parseInt(coursesCount.rows[0].count, 10) === 0) {
        await client.query(`
          INSERT INTO courses (id, name) VALUES
          ('cse', 'Computer Science & Engineering'),
          ('civil', 'Civil Engineering'),
          ('ba-english', 'BA in English')
        `);
      }

      const semestersCount = await client.query('SELECT COUNT(*) FROM semesters');
      if (parseInt(semestersCount.rows[0].count, 10) === 0) {
        const cseBD = '[{"name":"Tuition Fee","amount":15000},{"name":"Lab Fee","amount":5000}]';
        const civilBD = '[{"name":"Tuition Fee","amount":14000},{"name":"Practical Fee","amount":6000}]';
        const baeBD = '[{"name":"Tuition Fee","amount":12000},{"name":"Library Fee","amount":8000}]';
        await client.query(`
          INSERT INTO semesters (id, course_id, name, total_fee, fee_breakdown) VALUES
          ('cse-sem1', 'cse', 'Semester 1', 20000, $1),
          ('cse-sem2', 'cse', 'Semester 2', 20000, $1),
          ('cse-sem3', 'cse', 'Semester 3', 20000, $1),
          ('cse-sem4', 'cse', 'Semester 4', 20000, $1),
          ('cse-sem5', 'cse', 'Semester 5', 20000, $1),
          ('cse-sem6', 'cse', 'Semester 6', 20000, $1),
          ('cse-sem7', 'cse', 'Semester 7', 20000, $1),
          ('cse-sem8', 'cse', 'Semester 8', 20000, $1),
          ('civil-sem1', 'civil', 'Semester 1', 20000, $2),
          ('civil-sem2', 'civil', 'Semester 2', 20000, $2),
          ('civil-sem3', 'civil', 'Semester 3', 20000, $2),
          ('civil-sem4', 'civil', 'Semester 4', 20000, $2),
          ('civil-sem5', 'civil', 'Semester 5', 20000, $2),
          ('civil-sem6', 'civil', 'Semester 6', 20000, $2),
          ('civil-sem7', 'civil', 'Semester 7', 20000, $2),
          ('civil-sem8', 'civil', 'Semester 8', 20000, $2),
          ('bae-sem1', 'ba-english', 'Semester 1', 20000, $3),
          ('bae-sem2', 'ba-english', 'Semester 2', 20000, $3),
          ('bae-sem3', 'ba-english', 'Semester 3', 20000, $3),
          ('bae-sem4', 'ba-english', 'Semester 4', 20000, $3),
          ('bae-sem5', 'ba-english', 'Semester 5', 20000, $3),
          ('bae-sem6', 'ba-english', 'Semester 6', 20000, $3)
        `, [cseBD, civilBD, baeBD]);
      }

      await client.query(`
        CREATE TABLE IF NOT EXISTS batch_fees (
          id VARCHAR(50) PRIMARY KEY,
          course_id VARCHAR(50) REFERENCES courses(id) ON DELETE CASCADE,
          batch_id VARCHAR(50) REFERENCES batches(id) ON DELETE CASCADE,
          term VARCHAR(50) NOT NULL,
          fee_name VARCHAR(100) NOT NULL,
          amount DOUBLE PRECISION DEFAULT 0,
          due_date VARCHAR(50) NOT NULL,
          status VARCHAR(20) DEFAULT 'active'
        )
      `);

      const batchFeesCount = await client.query('SELECT COUNT(*) FROM batch_fees');
      if (parseInt(batchFeesCount.rows[0].count, 10) === 0) {
        await client.query(`
          INSERT INTO batch_fees (id, course_id, batch_id, term, fee_name, amount, due_date, status) VALUES
          ('fee1', 'cse', '2024', '3rd Semester', '3rd Semester Fee', 57500, '30/08/2024', 'active'),
          ('fee2', 'cse', '2024', '4th Semester', '4th Semester Fee', 45500, '30/01/2025', 'active'),
          ('fee3', 'cse', '2024', '5th Semester', '5th Semester Fee', 45500, '30/08/2025', 'active'),
          ('fee4', 'cse', '2024', '6th Semester', '6th Semester Fee', 45500, '30/01/2026', 'active'),
          ('fee5', 'cse', '2024', '7th Semester', '7th Semester Fee', 45500, '30/08/2026', 'active'),
          ('fee6', 'cse', '2025', '3rd Semester', '3rd Semester Fee', 57500, '30/08/2025', 'active'),
          ('fee7', 'cse', '2025', '4th Semester', '4th Semester Fee', 45500, '30/01/2026', 'active'),
          ('fee8', 'cse', '2025', '5th Semester', '5th Semester Fee', 45500, '30/08/2026', 'active'),
          ('fee9', 'cse', '2026', '3rd Semester', '3rd Semester Fee', 58500, '06/05/2026', 'active'),
          ('fee10', 'cse', '2026', '1st Semester', 'Admission Fee', 10000, '19/03/2026', 'active'),
          ('fee11', 'civil', '2024', '3rd Semester', '3rd Semester Fee', 57500, '30/08/2024', 'active'),
          ('fee12', 'civil', '2024', '4th Semester', '4th Semester Fee', 45500, '30/01/2025', 'active'),
          ('fee13', 'civil', '2024', '5th Semester', '5th Semester Fee', 45500, '30/08/2025', 'active'),
          ('fee14', 'civil', '2024', '6th Semester', '6th Semester Fee', 45500, '30/01/2026', 'active')
        `);
      }

      // Seed default PostgreSQL values
      const rolesRes = await client.query('SELECT COUNT(*) FROM roles');
      if (parseInt(rolesRes.rows[0].count, 10) === 0) {
        await client.query(`
          INSERT INTO roles (name, description, permissions) VALUES
          ('admin', 'Administrator with full dashboard control', ARRAY['admin:dashboard', 'students:read', 'students:write', 'fees:read', 'fees:write', 'documents:read', 'system:settings']),
          ('registrar', 'Registrar Staff with student management capabilities', ARRAY['admin:dashboard', 'students:read', 'students:write', 'documents:read']),
          ('finance', 'Finance Staff with fee auditing capabilities', ARRAY['admin:dashboard', 'students:read', 'fees:read', 'fees:write', 'documents:read']),
          ('student', 'Enrolled Student', ARRAY['student:dashboard', 'student:documents'])
        `);
      } else {
        // Dynamic fix: ensure finance has students:read in database if already seeded
        await client.query(`
          UPDATE roles 
          SET permissions = ARRAY_APPEND(permissions, 'students:read')
          WHERE name = 'finance' AND NOT ('students:read' = ANY(permissions))
        `);
      }

      const interfacesRes = await client.query('SELECT COUNT(*) FROM interfaces');
      if (parseInt(interfacesRes.rows[0].count, 10) === 0) {
        await client.query(`
          INSERT INTO interfaces (label, route_path, required_permission, is_navigation_item, icon, display_order) VALUES
          ('Overview', '/admin', 'admin:dashboard', true, 'Overview', 1),
          ('Student Directory', '/admin/students', 'students:read', true, 'Student Directory', 2),
          ('Add Student', '/admin/add-student', 'students:write', true, 'Add Student', 3),
          ('Fee Configuration', '/admin/fees', 'fees:read', true, 'Fee Configuration', 4)
        `);
      } else {
        const checkFees = await client.query("SELECT * FROM interfaces WHERE route_path = '/admin/fees'");
        if (checkFees.rows.length === 0) {
          await client.query(`
            INSERT INTO interfaces (label, route_path, required_permission, is_navigation_item, icon, display_order)
            VALUES ('Fee Configuration', '/admin/fees', 'fees:read', true, 'Fee Configuration', 4)
          `);
        }
      }

      // Dynamic Seeding of users
      const adminUsername = process.env.ADMIN_USERNAME || 'admin';
      const adminPassword = process.env.ADMIN_PASSWORD || 'admin1234';

      const checkAdmin = await client.query('SELECT * FROM users WHERE id = $1', [adminUsername]);
      if (checkAdmin.rows.length === 0) {
        const { hashPassword } = await import('./auth');
        const password_hash = await hashPassword(adminPassword);
        await client.query(`
          INSERT INTO users (id, name, email, password_hash, role) VALUES ($1, 'System Administrator', 'admin@school.edu', $2, 'admin')
        `, [adminUsername, password_hash]);
      }

      const checkRegistrar = await client.query("SELECT * FROM users WHERE id = 'registrar'");
      if (checkRegistrar.rows.length === 0) {
        const { hashPassword } = await import('./auth');
        const registrar_hash = await hashPassword('registrar1234');
        await client.query(`
          INSERT INTO users (id, name, email, password_hash, role)
          VALUES ('registrar', 'Registrar Officer', 'registrar@school.edu', $1, 'registrar')
        `, [registrar_hash]);
      }

      const checkFinance = await client.query("SELECT * FROM users WHERE id = 'finance'");
      if (checkFinance.rows.length === 0) {
        const { hashPassword } = await import('./auth');
        const finance_hash = await hashPassword('finance1234');
        await client.query(`
          INSERT INTO users (id, name, email, password_hash, role)
          VALUES ('finance', 'Finance Officer', 'finance@school.edu', $1, 'finance')
        `, [finance_hash]);
      }

      // Migrations for Admission Integration
      const priorityCols = ['priority_1', 'priority_2', 'priority_3'];
      for (const col of priorityCols) {
        await client.query(`ALTER TABLE students ADD COLUMN IF NOT EXISTS ${col} VARCHAR(255)`);
      }
      await client.query(`
        CREATE TABLE IF NOT EXISTS applicants (
          id VARCHAR(255) PRIMARY KEY,
          student_id VARCHAR(255),
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) NOT NULL,
          contact_number VARCHAR(255) NOT NULL,
          address TEXT,
          priority_1 VARCHAR(255),
          priority_2 VARCHAR(255),
          priority_3 VARCHAR(255),
          status VARCHAR(50) DEFAULT 'Pending',
          paid BOOLEAN DEFAULT FALSE,
          created_at VARCHAR(255),
          remarks TEXT,
          verified_documents TEXT,
          reg_number VARCHAR(255),
          sent_to_hod BOOLEAN DEFAULT FALSE,
          adm_council_count INT DEFAULT 0,
          hod_count INT DEFAULT 0,
          selected_date VARCHAR(255)
        )
      `);
      await client.query(`ALTER TABLE applicants ADD COLUMN IF NOT EXISTS remarks TEXT`);
      await client.query(`ALTER TABLE applicants ADD COLUMN IF NOT EXISTS verified_documents TEXT`);
      await client.query(`ALTER TABLE applicants ADD COLUMN IF NOT EXISTS reg_number VARCHAR(255)`);
      await client.query(`ALTER TABLE applicants ADD COLUMN IF NOT EXISTS sent_to_hod BOOLEAN DEFAULT FALSE`);
      await client.query(`ALTER TABLE applicants ADD COLUMN IF NOT EXISTS adm_council_count INT DEFAULT 0`);
      await client.query(`ALTER TABLE applicants ADD COLUMN IF NOT EXISTS hod_count INT DEFAULT 0`);
      await client.query(`ALTER TABLE applicants ADD COLUMN IF NOT EXISTS selected_date VARCHAR(255)`);

      client.release();
      return { connected: true, type: 'postgresql' };
    } catch (err: any) {
      console.warn('❌ PostgreSQL connection failed, falling back to JSON:', err.message);
      return { connected: false, type: 'json', error: err.message };
    }
  }

  // 3. JSON Fallback
  return { connected: false, type: 'json' };
}

export async function getStudents(search?: string, program?: string): Promise<Student[]> {
  // MongoDB execution
  const mongoCol = await getMongoCollection();
  if (mongoCol) {
    try {
      const filter: any = {};
      if (search) {
        filter.$or = [
          { name: { $regex: search, $options: 'i' } },
          { id: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ];
      }
      if (program) {
        filter.program = program;
      }
      const list = await mongoCol.find(filter).sort({ created_at: -1 }).toArray();
      // Map out _id so we match the Student interface cleanly
      return list.map(st => {
        const { _id, ...clean } = st as any;
        return clean;
      });
    } catch (err) {
      console.error('MongoDB query error, falling back:', err);
    }
  }

  // PostgreSQL execution
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      let query = 'SELECT * FROM students';
      const params: any[] = [];
      const conditions: string[] = [];

      if (search) {
        conditions.push(`(name ILIKE $${params.length + 1} OR id ILIKE $${params.length + 1} OR email ILIKE $${params.length + 1})`);
        params.push(`%${search}%`);
      }

      if (program) {
        conditions.push(`program = $${params.length + 1}`);
        params.push(program);
      }

      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }

      query += ' ORDER BY created_at DESC';

      const res = await pool.query(query, params);
      return res.rows.map(row => {
        if (row.extra_data && typeof row.extra_data === 'string') {
          try {
            row.extra_data = JSON.parse(row.extra_data);
          } catch (_) {}
        }
        return row;
      });
    } catch (err) {
      console.error('PostgreSQL query error, falling back to JSON:', err);
    }
  }

  // Fallback JSON mode
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(FALLBACK_FILE, 'utf-8')) as Student[];
  let filtered = [...data];

  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter(
      st => st.name.toLowerCase().includes(s) || 
            st.id.toLowerCase().includes(s) || 
            st.email.toLowerCase().includes(s)
    );
  }

  if (program) {
    filtered = filtered.filter(st => st.program === program);
  }

  return filtered.sort((a, b) => {
    const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
    const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
    return dateB - dateA;
  });
}

export async function getStudentById(id: string): Promise<Student | null> {
  // MongoDB execution
  const mongoCol = await getMongoCollection();
  if (mongoCol) {
    try {
      const doc = await mongoCol.findOne({ id });
      if (doc) {
        const { _id, ...clean } = doc as any;
        return clean;
      }
      return null;
    } catch (err) {
      console.error('MongoDB findOne error, falling back:', err);
    }
  }

  // PostgreSQL execution
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM students WHERE id = $1', [id]);
      return res.rows[0] || null;
    } catch (err) {
      console.error('PostgreSQL query error, falling back to JSON:', err);
    }
  }

  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(FALLBACK_FILE, 'utf-8')) as Student[];
  const searchLower = id.toLowerCase().trim();
  return data.find(st => st.id.toLowerCase().trim() === searchLower) || null;
}

export async function getStudentByEmail(email: string): Promise<Student | null> {
  // MongoDB execution
  const mongoCol = await getMongoCollection();
  if (mongoCol) {
    try {
      const doc = await mongoCol.findOne({ email: { $regex: `^${email}$`, $options: 'i' } });
      if (doc) {
        const { _id, ...clean } = doc as any;
        return clean;
      }
      return null;
    } catch (err) {
      console.error('MongoDB findOne error, falling back:', err);
    }
  }

  // PostgreSQL execution
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM students WHERE email = $1', [email]);
      if (res.rows[0]) {
        const row = res.rows[0];
        if (row.extra_data && typeof row.extra_data === 'string') {
          try {
            row.extra_data = JSON.parse(row.extra_data);
          } catch (_) {}
        }
        return row;
      }
      return null;
    } catch (err) {
      console.error('PostgreSQL query error, falling back to JSON:', err);
    }
  }

  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(FALLBACK_FILE, 'utf-8')) as Student[];
  return data.find(st => st.email.toLowerCase() === email.toLowerCase()) || null;
}

export async function setResetTokenByEmail(email: string, token: string, expiresISO: string): Promise<boolean> {
  // MongoDB execution
  const mongoCol = await getMongoCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne(
        { email: { $regex: `^${email}$`, $options: 'i' } },
        { $set: { reset_token: token, reset_expires: expiresISO } }
      );
      return res.modifiedCount > 0;
    } catch (err) {
      console.error('MongoDB updateOne error, falling back:', err);
    }
  }

  // PostgreSQL execution
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('UPDATE students SET reset_token = $1, reset_expires = $2 WHERE email = $3', [token, expiresISO, email]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {
      console.error('PostgreSQL setResetToken error:', err);
    }
  }

  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(FALLBACK_FILE, 'utf-8')) as Student[];
  const idx = data.findIndex(st => st.email.toLowerCase() === email.toLowerCase());
  if (idx === -1) return false;
  data[idx].reset_token = token;
  data[idx].reset_expires = expiresISO;
  fs.writeFileSync(FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}

export async function getStudentByResetToken(token: string): Promise<Student | null> {
  // MongoDB execution
  const mongoCol = await getMongoCollection();
  if (mongoCol) {
    try {
      const doc = await mongoCol.findOne({ reset_token: token });
      if (doc) {
        const { _id, ...clean } = doc as any;
        return clean;
      }
      return null;
    } catch (err) {
      console.error('MongoDB findOne error, falling back:', err);
    }
  }

  // PostgreSQL execution
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM students WHERE reset_token = $1', [token]);
      return res.rows[0] || null;
    } catch (err) {
      console.error('PostgreSQL getStudentByResetToken error:', err);
    }
  }

  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(FALLBACK_FILE, 'utf-8')) as Student[];
  return data.find(st => st.reset_token === token) || null;
}

export async function clearResetTokenById(id: string): Promise<boolean> {
  // MongoDB execution
  const mongoCol = await getMongoCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne(
        { id },
        { $set: { reset_token: null, reset_expires: null } }
      );
      return res.modifiedCount > 0;
    } catch (err) {
      console.error('MongoDB updateOne error, falling back:', err);
    }
  }

  // PostgreSQL execution
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('UPDATE students SET reset_token = NULL, reset_expires = NULL WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {
      console.error('PostgreSQL clearResetToken error:', err);
    }
  }

  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(FALLBACK_FILE, 'utf-8')) as Student[];
  const idx = data.findIndex(st => st.id === id);
  if (idx === -1) return false;
  data[idx].reset_token = null;
  data[idx].reset_expires = null;
  fs.writeFileSync(FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}

export async function updateStudentPassword(id: string, password_hash: string): Promise<boolean> {
  // MongoDB execution
  const mongoCol = await getMongoCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne(
        { id },
        { $set: { password_hash, reset_token: null, reset_expires: null } }
      );
      return res.modifiedCount > 0;
    } catch (err) {
      console.error('MongoDB updateOne error, falling back:', err);
    }
  }

  // PostgreSQL execution
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('UPDATE students SET password_hash = $1, reset_token = NULL, reset_expires = NULL WHERE id = $2', [password_hash, id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {
      console.error('PostgreSQL updateStudentPassword error:', err);
    }
  }

  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(FALLBACK_FILE, 'utf-8')) as Student[];
  const idx = data.findIndex(st => st.id === id);
  if (idx === -1) return false;
  data[idx].password_hash = password_hash;
  data[idx].reset_token = null;
  data[idx].reset_expires = null;
  fs.writeFileSync(FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}

export async function createStudent(student: Student): Promise<Student> {
  // MongoDB execution
  const mongoCol = await getMongoCollection();
  if (mongoCol) {
    try {
      const existingId = await mongoCol.findOne({ id: student.id });
      if (existingId) {
        throw new Error(`Student ID ${student.id} already exists`);
      }
      const existingEmail = await mongoCol.findOne({ email: { $regex: `^${student.email}$`, $options: 'i' } });
      if (existingEmail) {
        throw new Error(`Student email ${student.email} already exists`);
      }
      const newStudent: Student = {
        ...student,
        fee_application: student.fee_application ?? false,
        fee_admission: student.fee_admission ?? false,
        fee_sem1: student.fee_sem1 ?? false,
        fee_sem2: student.fee_sem2 ?? false,
        fee_sem3: student.fee_sem3 ?? false,
        fee_sem4: student.fee_sem4 ?? false,
        fee_sem5: student.fee_sem5 ?? false,
        fee_sem6: student.fee_sem6 ?? false,
        fee_sem7: student.fee_sem7 ?? false,
        fee_sem8: student.fee_sem8 ?? false,
        created_at: student.created_at || new Date().toISOString()
      };
      await mongoCol.insertOne(newStudent);
      
      const { _id, ...clean } = newStudent as any;
      return clean;
    } catch (err: any) {
      console.error('MongoDB insert error, falling back:', err);
      if (err.message.includes('already exists')) {
        throw err;
      }
    }
  }

  // PostgreSQL execution
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      await pool.query(
        `INSERT INTO students (id, name, email, contact_number, address, program, photo_url, password_hash, extra_data)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          student.id,
          student.name,
          student.email,
          student.contact_number,
          student.address,
          student.program,
          student.photo_url,
          student.password_hash,
          student.extra_data ? (typeof student.extra_data === 'string' ? student.extra_data : JSON.stringify(student.extra_data)) : null
        ]
      );
      return student;
    } catch (err) {
      console.error('PostgreSQL insert error, falling back to JSON:', err);
    }
  }

  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(FALLBACK_FILE, 'utf-8')) as Student[];
  if (data.some(st => st.id === student.id)) {
    throw new Error(`Student ID ${student.id} already exists`);
  }
  if (data.some(st => st.email === student.email)) {
    throw new Error(`Student email ${student.email} already exists`);
  }
  const newStudent = {
    ...student,
    fee_application: student.fee_application ?? false,
    fee_admission: student.fee_admission ?? false,
    fee_sem1: student.fee_sem1 ?? false,
    fee_sem2: student.fee_sem2 ?? false,
    fee_sem3: student.fee_sem3 ?? false,
    fee_sem4: student.fee_sem4 ?? false,
    fee_sem5: student.fee_sem5 ?? false,
    fee_sem6: student.fee_sem6 ?? false,
    fee_sem7: student.fee_sem7 ?? false,
    fee_sem8: student.fee_sem8 ?? false,
    created_at: new Date().toISOString()
  };
  data.push(newStudent);
  fs.writeFileSync(FALLBACK_FILE, JSON.stringify(data, null, 2));
  return newStudent;
}

export async function deleteStudent(id: string): Promise<boolean> {
  // MongoDB execution
  const mongoCol = await getMongoCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.deleteOne({ id });
      return (res.deletedCount ?? 0) > 0;
    } catch (err) {
      console.error('MongoDB delete error, falling back:', err);
    }
  }

  // PostgreSQL execution
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('DELETE FROM students WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {
      console.error('PostgreSQL delete error, falling back to JSON:', err);
    }
  }

  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(FALLBACK_FILE, 'utf-8')) as Student[];
  const initialLen = data.length;
  const filtered = data.filter(st => st.id !== id);
  if (filtered.length < initialLen) {
    fs.writeFileSync(FALLBACK_FILE, JSON.stringify(filtered, null, 2));
    return true;
  }
  return false;
}
export async function updateStudentFees(id: string, fees: Partial<Student>): Promise<Student | null> {
  const feeFields = [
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
    'is_blocked'
  ];

  // MongoDB execution
  const mongoCol = await getMongoCollection();
  if (mongoCol) {
    try {
      const updateData: any = {};
      Object.entries(fees).forEach(([key, val]) => {
        if (feeFields.includes(key)) {
          updateData[key] = val;
        }
      });
      if (Object.keys(updateData).length === 0) {
        return await getStudentById(id);
      }
      await mongoCol.updateOne({ id }, { $set: updateData });
      return await getStudentById(id);
    } catch (err) {
      console.error('MongoDB updateStudentFees error, falling back:', err);
    }
  }

  // PostgreSQL execution
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const updates: string[] = [];
      const values: any[] = [];
      
      Object.entries(fees).forEach(([key, val]) => {
        if (feeFields.includes(key)) {
          updates.push(`${key} = $${values.length + 1}`);
          values.push(val);
        }
      });

      if (updates.length === 0) return await getStudentById(id);

      values.push(id);
      const query = `UPDATE students SET ${updates.join(', ')} WHERE id = $${values.length} RETURNING *`;
      const res = await pool.query(query, values);
      return res.rows[0] || null;
    } catch (err) {
      console.error('PostgreSQL update error, falling back to JSON:', err);
    }
  }

  // Fallback JSON mode
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(FALLBACK_FILE, 'utf-8')) as Student[];
  const idx = data.findIndex(st => st.id === id);
  if (idx === -1) return null;

  const current = data[idx];
  const updated: Student = {
    ...current,
  };

  feeFields.forEach(field => {
    const key = field as keyof Student;
    if (fees[key] !== undefined) {
      // @ts-ignore
      updated[key] = fees[key];
    }
  });

  data[idx] = updated;
  fs.writeFileSync(FALLBACK_FILE, JSON.stringify(data, null, 2));
  return updated;
}

// --- PDF Document Operations ---

export async function createDocument(doc: DocumentInfo): Promise<DocumentInfo> {
  // 1. MongoDB
  const mongoCol = await getMongoDocumentsCollection();
  if (mongoCol) {
    try {
      const newDoc = {
        ...doc,
        uploaded_at: doc.uploaded_at || new Date().toISOString()
      };
      await mongoCol.insertOne(newDoc);
      const { _id, ...clean } = newDoc as any;
      return clean;
    } catch (err) {
      console.error('MongoDB createDocument error, falling back:', err);
    }
  }

  // 2. PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      await pool.query(
        `INSERT INTO documents (id, title, filename, file_url, uploaded_by, uploaded_at, file_size, student_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          doc.id,
          doc.title,
          doc.filename,
          doc.file_url,
          doc.uploaded_by,
          doc.uploaded_at || new Date().toISOString(),
          doc.file_size || null,
          doc.student_id || null
        ]
      );
      return doc;
    } catch (err) {
      console.error('PostgreSQL createDocument error, falling back to JSON:', err);
    }
  }

  // 3. JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(DOCUMENTS_FALLBACK_FILE, 'utf-8')) as DocumentInfo[];
  const newDoc = {
    ...doc,
    uploaded_at: doc.uploaded_at || new Date().toISOString()
  };
  data.push(newDoc);
  fs.writeFileSync(DOCUMENTS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return newDoc;
}

export async function getDocuments(studentId?: string): Promise<DocumentInfo[]> {
  // 1. MongoDB
  const mongoCol = await getMongoDocumentsCollection();
  if (mongoCol) {
    try {
      const filter: any = {
        $or: [
          { student_id: null },
          { student_id: "" }
        ]
      };
      if (studentId) {
        filter.$or.push({ student_id: studentId });
      }
      const list = await mongoCol.find(filter).sort({ uploaded_at: -1 }).toArray();
      return list.map(d => {
        const { _id, ...clean } = d as any;
        return clean;
      });
    } catch (err) {
      console.error('MongoDB getDocuments query error, falling back:', err);
    }
  }

  // 2. PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      let query = "SELECT * FROM documents WHERE student_id IS NULL OR student_id = ''";
      const params: any[] = [];
      if (studentId) {
        query += " OR student_id = $1";
        params.push(studentId);
      }
      query += " ORDER BY uploaded_at DESC";
      const res = await pool.query(query, params);
      return res.rows.map(row => ({
        id: row.id,
        title: row.title,
        filename: row.filename,
        file_url: row.file_url,
        uploaded_by: row.uploaded_by,
        uploaded_at: row.uploaded_at ? new Date(row.uploaded_at).toISOString() : '',
        file_size: row.file_size,
        student_id: row.student_id
      }));
    } catch (err) {
      console.error('PostgreSQL getDocuments query error, falling back to JSON:', err);
    }
  }

  // 3. JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(DOCUMENTS_FALLBACK_FILE, 'utf-8')) as DocumentInfo[];
  let filtered = data.filter(doc => !doc.student_id);
  if (studentId) {
    const studentDocs = data.filter(doc => doc.student_id === studentId);
    filtered = [...filtered, ...studentDocs];
  }
  return filtered.sort((a, b) => {
    const dateA = a.uploaded_at ? new Date(a.uploaded_at).getTime() : 0;
    const dateB = b.uploaded_at ? new Date(b.uploaded_at).getTime() : 0;
    return dateB - dateA;
  });
}

export async function deleteDocument(id: string): Promise<boolean> {
  // 1. MongoDB
  const mongoCol = await getMongoDocumentsCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.deleteOne({ id });
      return (res.deletedCount ?? 0) > 0;
    } catch (err) {
      console.error('MongoDB deleteDocument error, falling back:', err);
    }
  }

  // 2. PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('DELETE FROM documents WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {
      console.error('PostgreSQL deleteDocument error, falling back to JSON:', err);
    }
  }

  // 3. JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(DOCUMENTS_FALLBACK_FILE, 'utf-8')) as DocumentInfo[];
  const initialLen = data.length;
  const filtered = data.filter(doc => doc.id !== id);
  if (filtered.length < initialLen) {
    fs.writeFileSync(DOCUMENTS_FALLBACK_FILE, JSON.stringify(filtered, null, 2));
    return true;
  }
  return false;
}

export async function getDocumentById(id: string): Promise<DocumentInfo | null> {
  // 1. MongoDB
  const mongoCol = await getMongoDocumentsCollection();
  if (mongoCol) {
    try {
      const doc = await mongoCol.findOne({ id });
      if (doc) {
        const { _id, ...clean } = doc as any;
        return clean;
      }
      return null;
    } catch (err) {
      console.error('MongoDB getDocumentById error, falling back:', err);
    }
  }

  // 2. PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM documents WHERE id = $1', [id]);
      if (res.rows[0]) {
        const row = res.rows[0];
        return {
          id: row.id,
          title: row.title,
          filename: row.filename,
          file_url: row.file_url,
          uploaded_by: row.uploaded_by,
          uploaded_at: row.uploaded_at ? new Date(row.uploaded_at).toISOString() : '',
          file_size: row.file_size,
          student_id: row.student_id
        };
      }
      return null;
    } catch (err) {
      console.error('PostgreSQL getDocumentById error, falling back to JSON:', err);
    }
  }

  // 3. JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(DOCUMENTS_FALLBACK_FILE, 'utf-8')) as DocumentInfo[];
  return data.find(doc => doc.id === id) || null;
}

// --- Access Control Operations ---

export async function getUserAccountById(idOrEmail: string): Promise<UserAccount | null> {
  const searchLower = idOrEmail.trim().toLowerCase();

  // 1. MongoDB
  const mongoCol = await getMongoUserAccountsCollection();
  if (mongoCol) {
    try {
      const doc = await mongoCol.findOne({
        $or: [
          { id: idOrEmail },
          { id: searchLower },
          { email: searchLower }
        ]
      });
      if (doc) {
        const { _id, ...clean } = doc as any;
        return clean;
      }
    } catch (err) {
      console.error('MongoDB getUserAccountById error:', err);
    }
  }

  // 2. PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query(
        'SELECT * FROM users WHERE LOWER(id) = LOWER($1) OR LOWER(email) = LOWER($1)',
        [searchLower]
      );
      if (res.rows[0]) {
        const row = res.rows[0];
        return {
          id: row.id,
          name: row.name,
          email: row.email,
          password_hash: row.password_hash,
          role: row.role,
          created_at: row.created_at ? new Date(row.created_at).toISOString() : undefined
        };
      }
    } catch (err) {
      console.error('PostgreSQL getUserAccountById error:', err);
    }
  }

  // 3. JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(USERS_FALLBACK_FILE, 'utf-8')) as UserAccount[];
  return data.find(u => u.id.toLowerCase() === searchLower || u.email.toLowerCase() === searchLower) || null;
}

export async function getUserAccountByEmail(email: string): Promise<UserAccount | null> {
  return getUserAccountById(email);
}

export async function getUserAccounts(): Promise<UserAccount[]> {
  // 1. MongoDB
  const mongoCol = await getMongoUserAccountsCollection();
  if (mongoCol) {
    try {
      const docs = await mongoCol.find({}).toArray();
      return docs.map(doc => {
        const { _id, ...clean } = doc as any;
        return clean;
      });
    } catch (err) {
      console.error('MongoDB getUserAccounts error:', err);
    }
  }

  // 2. PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM users');
      return res.rows.map(row => ({
        id: row.id,
        name: row.name,
        email: row.email,
        password_hash: row.password_hash,
        role: row.role,
        created_at: row.created_at ? new Date(row.created_at).toISOString() : undefined
      }));
    } catch (err) {
      console.error('PostgreSQL getUserAccounts error:', err);
    }
  }

  // 3. JSON Fallback
  initFallbackDb();
  return JSON.parse(fs.readFileSync(USERS_FALLBACK_FILE, 'utf-8')) as UserAccount[];
}

export async function updateUserAccount(user: UserAccount): Promise<boolean> {
  // 1. MongoDB
  const mongoCol = await getMongoUserAccountsCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne({ id: user.id }, { $set: user });
      return res.matchedCount > 0;
    } catch (err) {
      console.error('MongoDB updateUserAccount error:', err);
    }
  }

  // 2. PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query(
        'UPDATE users SET name = $1, email = $2, password_hash = $3, role = $4 WHERE id = $5',
        [user.name, user.email, user.password_hash, user.role, user.id]
      );
      return (res.rowCount ?? 0) > 0;
    } catch (err) {
      console.error('PostgreSQL updateUserAccount error:', err);
    }
  }

  // 3. JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(USERS_FALLBACK_FILE, 'utf-8')) as UserAccount[];
  const idx = data.findIndex(u => u.id === user.id);
  if (idx !== -1) {
    data[idx] = { ...data[idx], ...user };
    fs.writeFileSync(USERS_FALLBACK_FILE, JSON.stringify(data, null, 2));
    return true;
  }
  return false;
}

export async function updateUserRole(id: string, role: string): Promise<boolean> {
  const user = await getUserAccountById(id);
  if (!user) return false;
  user.role = role;
  return updateUserAccount(user);
}

export async function createUserAccount(user: UserAccount): Promise<UserAccount> {
  // 1. MongoDB
  const mongoCol = await getMongoUserAccountsCollection();
  if (mongoCol) {
    try {
      const newUser = {
        ...user,
        created_at: user.created_at || new Date().toISOString()
      };
      await mongoCol.insertOne(newUser);
      const { _id, ...clean } = newUser as any;
      return clean;
    } catch (err) {
      console.error('MongoDB createUserAccount error:', err);
    }
  }

  // 2. PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const created_at = user.created_at || new Date().toISOString();
      await pool.query(
        `INSERT INTO users (id, name, email, password_hash, role, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [user.id, user.name, user.email, user.password_hash, user.role, created_at]
      );
      return { ...user, created_at };
    } catch (err) {
      console.error('PostgreSQL createUserAccount error:', err);
    }
  }

  // 3. JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(USERS_FALLBACK_FILE, 'utf-8')) as UserAccount[];
  const newUser = {
    ...user,
    created_at: user.created_at || new Date().toISOString()
  };
  data.push(newUser);
  fs.writeFileSync(USERS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return newUser;
}

export async function getRoleByName(name: string): Promise<Role | null> {
  // 1. MongoDB
  const mongoCol = await getMongoRolesCollection();
  if (mongoCol) {
    try {
      const doc = await mongoCol.findOne({ name });
      if (doc) {
        const { _id, ...clean } = doc as any;
        return clean;
      }
      return null;
    } catch (err) {
      console.error('MongoDB getRoleByName error:', err);
    }
  }

  // 2. PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM roles WHERE name = $1', [name]);
      if (res.rows[0]) {
        return {
          name: res.rows[0].name,
          description: res.rows[0].description,
          permissions: res.rows[0].permissions
        };
      }
      return null;
    } catch (err) {
      console.error('PostgreSQL getRoleByName error:', err);
    }
  }

  // 3. JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(ROLES_FALLBACK_FILE, 'utf-8')) as Role[];
  return data.find(r => r.name === name) || null;
}

export async function getInterfacePermissions(): Promise<InterfaceInfo[]> {
  // 1. MongoDB
  const mongoCol = await getMongoInterfacesCollection();
  if (mongoCol) {
    try {
      const list = await mongoCol.find({}).sort({ display_order: 1 }).toArray();
      return list.map(item => {
        const { _id, ...clean } = item as any;
        return clean;
      });
    } catch (err) {
      console.error('MongoDB getInterfacePermissions error:', err);
    }
  }

  // 2. PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM interfaces ORDER BY display_order ASC');
      return res.rows.map(row => ({
        label: row.label,
        route_path: row.route_path,
        required_permission: row.required_permission,
        is_navigation_item: row.is_navigation_item,
        icon: row.icon,
        display_order: row.display_order
      }));
    } catch (err) {
      console.error('PostgreSQL getInterfacePermissions error:', err);
    }
  }

  // 3. JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(INTERFACES_FALLBACK_FILE, 'utf-8')) as InterfaceInfo[];
  return data.sort((a, b) => a.display_order - b.display_order);
}

// --- Batches CRUD ---
export async function getBatches(): Promise<Batch[]> {
  // MongoDB
  const mongoCol = await getMongoBatchesCollection();
  if (mongoCol) {
    try {
      const list = await mongoCol.find({}).toArray();
      return list.map(item => {
        const { _id, ...clean } = item as any;
        return clean;
      });
    } catch (err) {
      console.error('MongoDB getBatches error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM batches ORDER BY id ASC');
      return res.rows;
    } catch (err) {
      console.error('PostgreSQL getBatches error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  if (!fs.existsSync(BATCHES_FALLBACK_FILE)) return [];
  return JSON.parse(fs.readFileSync(BATCHES_FALLBACK_FILE, 'utf-8')) as Batch[];
}

export async function createBatch(batch: Batch): Promise<Batch> {
  // MongoDB
  const mongoCol = await getMongoBatchesCollection();
  if (mongoCol) {
    try {
      await mongoCol.insertOne(batch);
      return batch;
    } catch (err) {
      console.error('MongoDB createBatch error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      await pool.query('INSERT INTO batches (id, name) VALUES ($1, $2)', [batch.id, batch.name]);
      return batch;
    } catch (err) {
      console.error('PostgreSQL createBatch error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(BATCHES_FALLBACK_FILE, 'utf-8')) as Batch[];
  if (data.some(b => b.id === batch.id)) {
    throw new Error('Batch ID already exists');
  }
  data.push(batch);
  fs.writeFileSync(BATCHES_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return batch;
}

export async function updateBatch(id: string, name: string): Promise<boolean> {
  // MongoDB
  const mongoCol = await getMongoBatchesCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne({ id }, { $set: { name } });
      return res.modifiedCount > 0;
    } catch (err) {
      console.error('MongoDB updateBatch error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('UPDATE batches SET name = $1 WHERE id = $2', [name, id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {
      console.error('PostgreSQL updateBatch error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(BATCHES_FALLBACK_FILE, 'utf-8')) as Batch[];
  const idx = data.findIndex(b => b.id === id);
  if (idx === -1) return false;
  data[idx].name = name;
  fs.writeFileSync(BATCHES_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}

export async function deleteBatch(id: string): Promise<boolean> {
  // MongoDB
  const mongoCol = await getMongoBatchesCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.deleteOne({ id });
      return (res.deletedCount ?? 0) > 0;
    } catch (err) {
      console.error('MongoDB deleteBatch error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('DELETE FROM batches WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {
      console.error('PostgreSQL deleteBatch error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(BATCHES_FALLBACK_FILE, 'utf-8')) as Batch[];
  const filtered = data.filter(b => b.id !== id);
  if (filtered.length < data.length) {
    fs.writeFileSync(BATCHES_FALLBACK_FILE, JSON.stringify(filtered, null, 2));
    return true;
  }
  return false;
}

// --- Courses CRUD ---
export async function getCourses(): Promise<Course[]> {
  // MongoDB
  const mongoCol = await getMongoCoursesCollection();
  if (mongoCol) {
    try {
      const list = await mongoCol.find({}).toArray();
      return list.map(item => {
        const { _id, ...clean } = item as any;
        return clean;
      });
    } catch (err) {
      console.error('MongoDB getCourses error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM courses ORDER BY name ASC');
      return res.rows;
    } catch (err) {
      console.error('PostgreSQL getCourses error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  if (!fs.existsSync(COURSES_FALLBACK_FILE)) return [];
  return JSON.parse(fs.readFileSync(COURSES_FALLBACK_FILE, 'utf-8')) as Course[];
}

export async function createCourse(course: Course): Promise<Course> {
  // MongoDB
  const mongoCol = await getMongoCoursesCollection();
  if (mongoCol) {
    try {
      await mongoCol.insertOne(course);
      return course;
    } catch (err) {
      console.error('MongoDB createCourse error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      await pool.query('INSERT INTO courses (id, name) VALUES ($1, $2)', [course.id, course.name]);
      return course;
    } catch (err) {
      console.error('PostgreSQL createCourse error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(COURSES_FALLBACK_FILE, 'utf-8')) as Course[];
  if (data.some(c => c.id === course.id)) {
    throw new Error('Course ID already exists');
  }
  data.push(course);
  fs.writeFileSync(COURSES_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return course;
}

export async function updateCourse(id: string, name: string): Promise<boolean> {
  // MongoDB
  const mongoCol = await getMongoCoursesCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne({ id }, { $set: { name } });
      return res.modifiedCount > 0;
    } catch (err) {
      console.error('MongoDB updateCourse error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('UPDATE courses SET name = $1 WHERE id = $2', [name, id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {
      console.error('PostgreSQL updateCourse error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(COURSES_FALLBACK_FILE, 'utf-8')) as Course[];
  const idx = data.findIndex(c => c.id === id);
  if (idx === -1) return false;
  data[idx].name = name;
  fs.writeFileSync(COURSES_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}

export async function deleteCourse(id: string): Promise<boolean> {
  // MongoDB
  const mongoCol = await getMongoCoursesCollection();
  if (mongoCol) {
    try {
      await mongoCol.deleteOne({ id });
      const semestersCol = await getMongoSemestersCollection();
      if (semestersCol) {
        await semestersCol.deleteMany({ course_id: id });
      }
      return true;
    } catch (err) {
      console.error('MongoDB deleteCourse error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      await pool.query('DELETE FROM semesters WHERE course_id = $1', [id]);
      const res = await pool.query('DELETE FROM courses WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {
      console.error('PostgreSQL deleteCourse error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(COURSES_FALLBACK_FILE, 'utf-8')) as Course[];
  const filtered = data.filter(c => c.id !== id);
  if (filtered.length < data.length) {
    fs.writeFileSync(COURSES_FALLBACK_FILE, JSON.stringify(filtered, null, 2));

    // Cascade delete semesters
    if (fs.existsSync(SEMESTERS_FALLBACK_FILE)) {
      const sems = JSON.parse(fs.readFileSync(SEMESTERS_FALLBACK_FILE, 'utf-8')) as Semester[];
      const filteredSems = sems.filter(s => s.course_id !== id);
      fs.writeFileSync(SEMESTERS_FALLBACK_FILE, JSON.stringify(filteredSems, null, 2));
    }
    return true;
  }
  return false;
}

// --- Semesters CRUD ---
export async function getSemesters(courseId?: string): Promise<Semester[]> {
  // MongoDB
  const mongoCol = await getMongoSemestersCollection();
  if (mongoCol) {
    try {
      const query = courseId ? { course_id: courseId } : {};
      const list = await mongoCol.find(query).toArray();
      return list.map(item => {
        const { _id, ...clean } = item as any;
        return clean;
      });
    } catch (err) {
      console.error('MongoDB getSemesters error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const query = courseId 
        ? pool.query('SELECT * FROM semesters WHERE course_id = $1 ORDER BY name ASC', [courseId])
        : pool.query('SELECT * FROM semesters ORDER BY name ASC');
      const res = await query;
      return res.rows.map(row => {
        let breakdown = [];
        if (typeof row.fee_breakdown === 'string') {
          try {
            breakdown = JSON.parse(row.fee_breakdown);
          } catch (_) {
            breakdown = [];
          }
        } else if (Array.isArray(row.fee_breakdown)) {
          breakdown = row.fee_breakdown;
        }
        return {
          ...row,
          total_fee: typeof row.total_fee === 'number' ? row.total_fee : parseFloat(row.total_fee || '0'),
          fee_breakdown: breakdown
        };
      });
    } catch (err) {
      console.error('PostgreSQL getSemesters error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  if (!fs.existsSync(SEMESTERS_FALLBACK_FILE)) return [];
  const data = JSON.parse(fs.readFileSync(SEMESTERS_FALLBACK_FILE, 'utf-8')) as Semester[];
  if (courseId) {
    return data.filter(s => s.course_id === courseId);
  }
  return data;
}

export async function createSemester(semester: Semester): Promise<Semester> {
  // MongoDB
  const mongoCol = await getMongoSemestersCollection();
  if (mongoCol) {
    try {
      await mongoCol.insertOne(semester);
      return semester;
    } catch (err) {
      console.error('MongoDB createSemester error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const breakdownStr = Array.isArray(semester.fee_breakdown) 
        ? JSON.stringify(semester.fee_breakdown) 
        : (typeof semester.fee_breakdown === 'string' ? semester.fee_breakdown : '[]');
      await pool.query(
        'INSERT INTO semesters (id, course_id, name, total_fee, fee_breakdown) VALUES ($1, $2, $3, $4, $5)', 
        [semester.id, semester.course_id, semester.name, semester.total_fee || 0, breakdownStr]
      );
      return semester;
    } catch (err) {
      console.error('PostgreSQL createSemester error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(SEMESTERS_FALLBACK_FILE, 'utf-8')) as Semester[];
  if (data.some(s => s.id === semester.id)) {
    throw new Error('Semester ID already exists');
  }
  data.push(semester);
  fs.writeFileSync(SEMESTERS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return semester;
}

export async function updateSemester(id: string, name: string, total_fee?: number, fee_breakdown?: any[]): Promise<boolean> {
  // MongoDB
  const mongoCol = await getMongoSemestersCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne({ id }, { $set: { name, total_fee, fee_breakdown } });
      return res.modifiedCount > 0;
    } catch (err) {
      console.error('MongoDB updateSemester error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const breakdownStr = Array.isArray(fee_breakdown) ? JSON.stringify(fee_breakdown) : '[]';
      const res = await pool.query(
        'UPDATE semesters SET name = $1, total_fee = $2, fee_breakdown = $3 WHERE id = $4',
        [name, total_fee || 0, breakdownStr, id]
      );
      return (res.rowCount ?? 0) > 0;
    } catch (err) {
      console.error('PostgreSQL updateSemester error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(SEMESTERS_FALLBACK_FILE, 'utf-8')) as Semester[];
  const idx = data.findIndex(s => s.id === id);
  if (idx === -1) return false;
  data[idx].name = name;
  data[idx].total_fee = total_fee;
  data[idx].fee_breakdown = fee_breakdown;
  fs.writeFileSync(SEMESTERS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}

export async function deleteSemester(id: string): Promise<boolean> {
  // MongoDB
  const mongoCol = await getMongoSemestersCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.deleteOne({ id });
      return (res.deletedCount ?? 0) > 0;
    } catch (err) {
      console.error('MongoDB deleteSemester error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('DELETE FROM semesters WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {
      console.error('PostgreSQL deleteSemester error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(SEMESTERS_FALLBACK_FILE, 'utf-8')) as Semester[];
  const filtered = data.filter(s => s.id !== id);
  if (filtered.length < data.length) {
    fs.writeFileSync(SEMESTERS_FALLBACK_FILE, JSON.stringify(filtered, null, 2));
    return true;
  }
  return false;
}

export interface ImportRecord {
  id: string;
  filename: string;
  imported_at: string;
  record_count: number;
  status: string;
}

async function getMongoImportHistoryCollection() {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<ImportRecord>('import_history');
  } catch (err) {
    console.error('Failed to connect to MongoDB import_history collection:', err);
    return null;
  }
}

export async function getStudentByPhone(phone: string): Promise<Student | null> {
  // MongoDB execution
  const mongoCol = await getMongoCollection();
  if (mongoCol) {
    try {
      const doc = await mongoCol.findOne({
        $or: [
          { contact_number: phone },
          { phone: phone },
          { phone_number: phone }
        ]
      });
      if (doc) {
        const { _id, ...clean } = doc as any;
        return clean;
      }
      return null;
    } catch (err) {
      console.error('MongoDB findOne by phone error, falling back:', err);
    }
  }

  // PostgreSQL execution
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM students WHERE contact_number = $1', [phone]);
      if (res.rows[0]) {
        const row = res.rows[0];
        if (row.extra_data && typeof row.extra_data === 'string') {
          try {
            row.extra_data = JSON.parse(row.extra_data);
          } catch (_) {}
        }
        return row;
      }
      return null;
    } catch (err) {
      console.error('PostgreSQL query by phone error, falling back to JSON:', err);
    }
  }

  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(FALLBACK_FILE, 'utf-8')) as Student[];
  const found = data.find(st => st.contact_number === phone || (st as any).phone === phone || (st as any).phone_number === phone);
  return found || null;
}

export async function getImportHistory(): Promise<ImportRecord[]> {
  // MongoDB
  const mongoCol = await getMongoImportHistoryCollection();
  if (mongoCol) {
    try {
      const list = await mongoCol.find({}).sort({ imported_at: -1 }).toArray();
      return list.map(item => {
        const { _id, ...clean } = item as any;
        return clean;
      });
    } catch (err) {
      console.error('MongoDB getImportHistory error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM import_history ORDER BY imported_at DESC');
      return res.rows;
    } catch (err) {
      console.error('PostgreSQL getImportHistory error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  if (!fs.existsSync(IMPORT_HISTORY_FALLBACK_FILE)) return [];
  const data = JSON.parse(fs.readFileSync(IMPORT_HISTORY_FALLBACK_FILE, 'utf-8')) as ImportRecord[];
  return data.sort((a, b) => new Date(b.imported_at).getTime() - new Date(a.imported_at).getTime());
}

export async function createImportRecord(record: ImportRecord): Promise<ImportRecord> {
  // MongoDB
  const mongoCol = await getMongoImportHistoryCollection();
  if (mongoCol) {
    try {
      await mongoCol.insertOne(record);
      return record;
    } catch (err) {
      console.error('MongoDB createImportRecord error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      await pool.query(
        'INSERT INTO import_history (id, filename, imported_at, record_count, status) VALUES ($1, $2, $3, $4, $5)',
        [record.id, record.filename, record.imported_at, record.record_count, record.status]
      );
      return record;
    } catch (err) {
      console.error('PostgreSQL createImportRecord error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(IMPORT_HISTORY_FALLBACK_FILE, 'utf-8')) as ImportRecord[];
  data.push(record);
  fs.writeFileSync(IMPORT_HISTORY_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return record;
}

async function getMongoBatchFeesCollection() {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<BatchFee>('batch_fees');
  } catch (err) {
    console.error('Failed to connect to MongoDB batch_fees collection:', err);
    return null;
  }
}

// --- Batch Fees CRUD ---
export async function getBatchFees(): Promise<BatchFee[]> {
  // MongoDB
  const mongoCol = await getMongoBatchFeesCollection();
  if (mongoCol) {
    try {
      const list = await mongoCol.find({}).toArray();
      return list.map(item => {
        const { _id, ...clean } = item as any;
        return clean;
      });
    } catch (err) {
      console.error('MongoDB getBatchFees error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM batch_fees');
      return res.rows;
    } catch (err) {
      console.error('PostgreSQL getBatchFees error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  if (!fs.existsSync(BATCH_FEES_FALLBACK_FILE)) return [];
  const data = JSON.parse(fs.readFileSync(BATCH_FEES_FALLBACK_FILE, 'utf-8')) as BatchFee[];
  return data;
}

export async function createBatchFee(fee: BatchFee): Promise<BatchFee> {
  // MongoDB
  const mongoCol = await getMongoBatchFeesCollection();
  if (mongoCol) {
    try {
      await mongoCol.insertOne(fee);
      return fee;
    } catch (err) {
      console.error('MongoDB createBatchFee error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      await pool.query(
        'INSERT INTO batch_fees (id, course_id, batch_id, term, fee_name, amount, due_date, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
        [fee.id, fee.course_id, fee.batch_id, fee.term, fee.fee_name, fee.amount, fee.due_date, fee.status]
      );
      return fee;
    } catch (err) {
      console.error('PostgreSQL createBatchFee error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(BATCH_FEES_FALLBACK_FILE, 'utf-8')) as BatchFee[];
  if (data.some(f => f.id === fee.id)) {
    throw new Error('Batch Fee ID already exists');
  }
  data.push(fee);
  fs.writeFileSync(BATCH_FEES_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return fee;
}

export async function deleteBatchFee(id: string): Promise<boolean> {
  // MongoDB
  const mongoCol = await getMongoBatchFeesCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.deleteOne({ id });
      return (res.deletedCount ?? 0) > 0;
    } catch (err) {
      console.error('MongoDB deleteBatchFee error:', err);
    }
  }

  // PostgreSQL
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('DELETE FROM batch_fees WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {
      console.error('PostgreSQL deleteBatchFee error:', err);
    }
  }

  // JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(BATCH_FEES_FALLBACK_FILE, 'utf-8')) as BatchFee[];
  const filtered = data.filter(f => f.id !== id);
  if (filtered.length < data.length) {
    fs.writeFileSync(BATCH_FEES_FALLBACK_FILE, JSON.stringify(filtered, null, 2));
    return true;
  }
  return false;
}

// --- Roles Configuration CRUD ---
export async function getRoles(): Promise<Role[]> {
  const mongoCol = await getMongoRolesCollection();
  if (mongoCol) {
    try {
      const list = await mongoCol.find({}).toArray();
      return list.map(item => {
        const { _id, ...clean } = item as any;
        return clean;
      });
    } catch (err) {
      console.error('MongoDB getRoles error:', err);
    }
  }

  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM roles');
      return res.rows;
    } catch (err) {
      console.error('PostgreSQL getRoles error:', err);
    }
  }

  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(ROLES_FALLBACK_FILE, 'utf-8')) as Role[];
  return data;
}

export async function updateRole(name: string, description: string, permissions: string[]): Promise<boolean> {
  const mongoCol = await getMongoRolesCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne({ name }, { $set: { description, permissions } });
      return res.modifiedCount > 0;
    } catch (err) {
      console.error('MongoDB updateRole error:', err);
    }
  }

  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query(
        'UPDATE roles SET description = $1, permissions = $2 WHERE name = $3',
        [description, permissions, name]
      );
      return (res.rowCount ?? 0) > 0;
    } catch (err) {
      console.error('PostgreSQL updateRole error:', err);
    }
  }

  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(ROLES_FALLBACK_FILE, 'utf-8')) as Role[];
  const idx = data.findIndex(r => r.name === name);
  if (idx === -1) return false;
  data[idx].description = description;
  data[idx].permissions = permissions;
  fs.writeFileSync(ROLES_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}



// --- MongoDB Structural Getters ---
async function getMongoCampusesCollection() {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<Campus>('campuses');
  } catch (err) {
    return null;
  }
}
async function getMongoSchoolsCollection() {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<School>('schools');
  } catch (err) {
    return null;
  }
}
async function getMongoDepartmentsCollection() {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<Department>('departments');
  } catch (err) {
    return null;
  }
}
async function getMongoProgramsStructuralCollection() {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<ProgramStructural>('programs_structural');
  } catch (err) {
    return null;
  }
}
async function getMongoAcademicYearsCollection() {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<AcademicYear>('academic_years');
  } catch (err) {
    return null;
  }
}
async function getMongoBatchesStructuralCollection() {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<BatchStructural>('batches_structural');
  } catch (err) {
    return null;
  }
}
async function getMongoSessionsCollection() {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<Session>('sessions');
  } catch (err) {
    return null;
  }
}
async function getMongoProgramOfferingsCollection() {
  if (!process.env.MONGODB_URI) return null;
  try {
    const { db } = await connectToMongo();
    return db.collection<ProgramOffering>('program_offerings');
  } catch (err) {
    return null;
  }
}

// --- Campuses CRUD Helpers ---
export async function getCampuses(): Promise<Campus[]> {
  const mongoCol = await getMongoCampusesCollection();
  if (mongoCol) {
    try {
      const list = await mongoCol.find({}).toArray();
      return list.map(item => {
        const { _id, ...clean } = item as any;
        return clean;
      });
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM campuses ORDER BY name ASC');
      return res.rows;
    } catch (err) {}
  }
  initFallbackDb();
  return JSON.parse(fs.readFileSync(CAMPUSES_FALLBACK_FILE, 'utf-8')) as Campus[];
}

export async function createCampus(campus: Campus): Promise<Campus> {
  const mongoCol = await getMongoCampusesCollection();
  if (mongoCol) {
    try {
      await mongoCol.insertOne(campus);
      return campus;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      await pool.query(
        'INSERT INTO campuses (id, name, location, established_year, description, status) VALUES ($1, $2, $3, $4, $5, $6)',
        [campus.id, campus.name, campus.location || '', campus.established_year || '', campus.description || '', campus.status]
      );
      return campus;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(CAMPUSES_FALLBACK_FILE, 'utf-8')) as Campus[];
  if (data.some(c => c.id === campus.id)) throw new Error('Campus ID already exists');
  data.push(campus);
  fs.writeFileSync(CAMPUSES_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return campus;
}

export async function updateCampus(id: string, updates: Partial<Campus>): Promise<boolean> {
  const mongoCol = await getMongoCampusesCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne({ id }, { $set: updates });
      return res.modifiedCount > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const sets: string[] = [];
      const vals: any[] = [];
      Object.entries(updates).forEach(([key, val]) => {
        sets.push(`${key} = $${vals.length + 1}`);
        vals.push(val);
      });
      vals.push(id);
      const res = await pool.query(`UPDATE campuses SET ${sets.join(', ')} WHERE id = $${vals.length}`, vals);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(CAMPUSES_FALLBACK_FILE, 'utf-8')) as Campus[];
  const idx = data.findIndex(c => c.id === id);
  if (idx === -1) return false;
  data[idx] = { ...data[idx], ...updates };
  fs.writeFileSync(CAMPUSES_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}

export async function deleteCampus(id: string): Promise<boolean> {
  const mongoCol = await getMongoCampusesCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.deleteOne({ id });
      return (res.deletedCount ?? 0) > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('DELETE FROM campuses WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(CAMPUSES_FALLBACK_FILE, 'utf-8')) as Campus[];
  const filtered = data.filter(c => c.id !== id);
  if (filtered.length < data.length) {
    fs.writeFileSync(CAMPUSES_FALLBACK_FILE, JSON.stringify(filtered, null, 2));
    return true;
  }
  return false;
}

// --- Schools CRUD Helpers ---
export async function getSchools(): Promise<School[]> {
  const mongoCol = await getMongoSchoolsCollection();
  if (mongoCol) {
    try {
      const list = await mongoCol.find({}).toArray();
      return list.map(item => {
        const { _id, ...clean } = item as any;
        return clean;
      });
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM schools ORDER BY name ASC');
      return res.rows;
    } catch (err) {}
  }
  initFallbackDb();
  return JSON.parse(fs.readFileSync(SCHOOLS_FALLBACK_FILE, 'utf-8')) as School[];
}

export async function createSchool(school: School): Promise<School> {
  const mongoCol = await getMongoSchoolsCollection();
  if (mongoCol) {
    try {
      await mongoCol.insertOne(school);
      return school;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      await pool.query(
        'INSERT INTO schools (id, name, code, campus_id, dean_name, description, status) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [school.id, school.name, school.code || '', school.campus_id, school.dean_name || '', school.description || '', school.status]
      );
      return school;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(SCHOOLS_FALLBACK_FILE, 'utf-8')) as School[];
  if (data.some(s => s.id === school.id)) throw new Error('School ID already exists');
  data.push(school);
  fs.writeFileSync(SCHOOLS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return school;
}

export async function updateSchool(id: string, updates: Partial<School>): Promise<boolean> {
  const mongoCol = await getMongoSchoolsCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne({ id }, { $set: updates });
      return res.modifiedCount > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const sets: string[] = [];
      const vals: any[] = [];
      Object.entries(updates).forEach(([key, val]) => {
        sets.push(`${key} = $${vals.length + 1}`);
        vals.push(val);
      });
      vals.push(id);
      const res = await pool.query(`UPDATE schools SET ${sets.join(', ')} WHERE id = $${vals.length}`, vals);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(SCHOOLS_FALLBACK_FILE, 'utf-8')) as School[];
  const idx = data.findIndex(s => s.id === id);
  if (idx === -1) return false;
  data[idx] = { ...data[idx], ...updates };
  fs.writeFileSync(SCHOOLS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}

export async function deleteSchool(id: string): Promise<boolean> {
  const mongoCol = await getMongoSchoolsCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.deleteOne({ id });
      return (res.deletedCount ?? 0) > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('DELETE FROM schools WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(SCHOOLS_FALLBACK_FILE, 'utf-8')) as School[];
  const filtered = data.filter(s => s.id !== id);
  if (filtered.length < data.length) {
    fs.writeFileSync(SCHOOLS_FALLBACK_FILE, JSON.stringify(filtered, null, 2));
    return true;
  }
  return false;
}

// --- Departments CRUD Helpers ---
export async function getDepartments(): Promise<Department[]> {
  const mongoCol = await getMongoDepartmentsCollection();
  if (mongoCol) {
    try {
      const list = await mongoCol.find({}).toArray();
      return list.map(item => {
        const { _id, ...clean } = item as any;
        return clean;
      });
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM departments ORDER BY name ASC');
      return res.rows;
    } catch (err) {}
  }
  initFallbackDb();
  return JSON.parse(fs.readFileSync(DEPARTMENTS_FALLBACK_FILE, 'utf-8')) as Department[];
}

export async function createDepartment(department: Department): Promise<Department> {
  const mongoCol = await getMongoDepartmentsCollection();
  if (mongoCol) {
    try {
      await mongoCol.insertOne(department);
      return department;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      await pool.query(
        'INSERT INTO departments (id, name, code, school_id, campus_id, hod_name, description, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
        [department.id, department.name, department.code || '', department.school_id, department.campus_id, department.hod_name || '', department.description || '', department.status]
      );
      return department;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(DEPARTMENTS_FALLBACK_FILE, 'utf-8')) as Department[];
  if (data.some(d => d.id === department.id)) throw new Error('Department ID already exists');
  data.push(department);
  fs.writeFileSync(DEPARTMENTS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return department;
}

export async function updateDepartment(id: string, updates: Partial<Department>): Promise<boolean> {
  const mongoCol = await getMongoDepartmentsCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne({ id }, { $set: updates });
      return res.modifiedCount > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const sets: string[] = [];
      const vals: any[] = [];
      Object.entries(updates).forEach(([key, val]) => {
        sets.push(`${key} = $${vals.length + 1}`);
        vals.push(val);
      });
      vals.push(id);
      const res = await pool.query(`UPDATE departments SET ${sets.join(', ')} WHERE id = $${vals.length}`, vals);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(DEPARTMENTS_FALLBACK_FILE, 'utf-8')) as Department[];
  const idx = data.findIndex(d => d.id === id);
  if (idx === -1) return false;
  data[idx] = { ...data[idx], ...updates };
  fs.writeFileSync(DEPARTMENTS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}

export async function deleteDepartment(id: string): Promise<boolean> {
  const mongoCol = await getMongoDepartmentsCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.deleteOne({ id });
      return (res.deletedCount ?? 0) > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('DELETE FROM departments WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(DEPARTMENTS_FALLBACK_FILE, 'utf-8')) as Department[];
  const filtered = data.filter(d => d.id !== id);
  if (filtered.length < data.length) {
    fs.writeFileSync(DEPARTMENTS_FALLBACK_FILE, JSON.stringify(filtered, null, 2));
    return true;
  }
  return false;
}

// --- Programs Structural CRUD Helpers ---
export async function getProgramsStructural(): Promise<ProgramStructural[]> {
  const mongoCol = await getMongoProgramsStructuralCollection();
  if (mongoCol) {
    try {
      const list = await mongoCol.find({}).toArray();
      return list.map(item => {
        const { _id, ...clean } = item as any;
        return clean;
      });
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM programs_structural ORDER BY name ASC');
      return res.rows;
    } catch (err) {}
  }
  initFallbackDb();
  return JSON.parse(fs.readFileSync(PROGRAMS_STRUCTURAL_FALLBACK_FILE, 'utf-8')) as ProgramStructural[];
}

export async function createProgramStructural(program: ProgramStructural): Promise<ProgramStructural> {
  const mongoCol = await getMongoProgramsStructuralCollection();
  if (mongoCol) {
    try {
      await mongoCol.insertOne(program);
      return program;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      await pool.query(
        'INSERT INTO programs_structural (id, name, code, department_id, school_id, duration_years, description, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
        [program.id, program.name, program.code || '', program.department_id, program.school_id, program.duration_years, program.description || '', program.status]
      );
      return program;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(PROGRAMS_STRUCTURAL_FALLBACK_FILE, 'utf-8')) as ProgramStructural[];
  if (data.some(p => p.id === program.id)) throw new Error('Program ID already exists');
  data.push(program);
  fs.writeFileSync(PROGRAMS_STRUCTURAL_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return program;
}

export async function updateProgramStructural(id: string, updates: Partial<ProgramStructural>): Promise<boolean> {
  const mongoCol = await getMongoProgramsStructuralCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne({ id }, { $set: updates });
      return res.modifiedCount > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const sets: string[] = [];
      const vals: any[] = [];
      Object.entries(updates).forEach(([key, val]) => {
        sets.push(`${key} = $${vals.length + 1}`);
        vals.push(val);
      });
      vals.push(id);
      const res = await pool.query(`UPDATE programs_structural SET ${sets.join(', ')} WHERE id = $${vals.length}`, vals);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(PROGRAMS_STRUCTURAL_FALLBACK_FILE, 'utf-8')) as ProgramStructural[];
  const idx = data.findIndex(p => p.id === id);
  if (idx === -1) return false;
  data[idx] = { ...data[idx], ...updates };
  fs.writeFileSync(PROGRAMS_STRUCTURAL_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}

export async function deleteProgramStructural(id: string): Promise<boolean> {
  const mongoCol = await getMongoProgramsStructuralCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.deleteOne({ id });
      return (res.deletedCount ?? 0) > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('DELETE FROM programs_structural WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(PROGRAMS_STRUCTURAL_FALLBACK_FILE, 'utf-8')) as ProgramStructural[];
  const filtered = data.filter(p => p.id !== id);
  if (filtered.length < data.length) {
    fs.writeFileSync(PROGRAMS_STRUCTURAL_FALLBACK_FILE, JSON.stringify(filtered, null, 2));
    return true;
  }
  return false;
}

// --- Academic Years CRUD Helpers ---
export async function getAcademicYears(): Promise<AcademicYear[]> {
  const mongoCol = await getMongoAcademicYearsCollection();
  if (mongoCol) {
    try {
      const list = await mongoCol.find({}).toArray();
      return list.map(item => {
        const { _id, ...clean } = item as any;
        return clean;
      });
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM academic_years ORDER BY name DESC');
      return res.rows;
    } catch (err) {}
  }
  initFallbackDb();
  return JSON.parse(fs.readFileSync(ACADEMIC_YEARS_FALLBACK_FILE, 'utf-8')) as AcademicYear[];
}

export async function createAcademicYear(ay: AcademicYear): Promise<AcademicYear> {
  const mongoCol = await getMongoAcademicYearsCollection();
  if (mongoCol) {
    try {
      await mongoCol.insertOne(ay);
      return ay;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      await pool.query(
        'INSERT INTO academic_years (id, name, code, start_date, end_date, status) VALUES ($1, $2, $3, $4, $5, $6)',
        [ay.id, ay.name, ay.code || '', ay.start_date || '', ay.end_date || '', ay.status]
      );
      return ay;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(ACADEMIC_YEARS_FALLBACK_FILE, 'utf-8')) as AcademicYear[];
  if (data.some(a => a.id === ay.id)) throw new Error('Academic Year ID already exists');
  data.push(ay);
  fs.writeFileSync(ACADEMIC_YEARS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return ay;
}

export async function updateAcademicYear(id: string, updates: Partial<AcademicYear>): Promise<boolean> {
  const mongoCol = await getMongoAcademicYearsCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne({ id }, { $set: updates });
      return res.modifiedCount > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const sets: string[] = [];
      const vals: any[] = [];
      Object.entries(updates).forEach(([key, val]) => {
        sets.push(`${key} = $${vals.length + 1}`);
        vals.push(val);
      });
      vals.push(id);
      const res = await pool.query(`UPDATE academic_years SET ${sets.join(', ')} WHERE id = $${vals.length}`, vals);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(ACADEMIC_YEARS_FALLBACK_FILE, 'utf-8')) as AcademicYear[];
  const idx = data.findIndex(a => a.id === id);
  if (idx === -1) return false;
  data[idx] = { ...data[idx], ...updates };
  fs.writeFileSync(ACADEMIC_YEARS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}

export async function deleteAcademicYear(id: string): Promise<boolean> {
  const mongoCol = await getMongoAcademicYearsCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.deleteOne({ id });
      return (res.deletedCount ?? 0) > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('DELETE FROM academic_years WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(ACADEMIC_YEARS_FALLBACK_FILE, 'utf-8')) as AcademicYear[];
  const filtered = data.filter(a => a.id !== id);
  if (filtered.length < data.length) {
    fs.writeFileSync(ACADEMIC_YEARS_FALLBACK_FILE, JSON.stringify(filtered, null, 2));
    return true;
  }
  return false;
}

// --- Batches Structural CRUD Helpers ---
export async function getBatchesStructural(): Promise<BatchStructural[]> {
  const mongoCol = await getMongoBatchesStructuralCollection();
  if (mongoCol) {
    try {
      const list = await mongoCol.find({}).toArray();
      return list.map(item => {
        const { _id, ...clean } = item as any;
        return clean;
      });
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM batches_structural ORDER BY name ASC');
      return res.rows;
    } catch (err) {}
  }
  initFallbackDb();
  return JSON.parse(fs.readFileSync(BATCHES_STRUCTURAL_FALLBACK_FILE, 'utf-8')) as BatchStructural[];
}

export async function createBatchStructural(batch: BatchStructural): Promise<BatchStructural> {
  const mongoCol = await getMongoBatchesStructuralCollection();
  if (mongoCol) {
    try {
      await mongoCol.insertOne(batch);
      return batch;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      await pool.query(
        'INSERT INTO batches_structural (id, name, code, academic_year_id, intake_capacity, status) VALUES ($1, $2, $3, $4, $5, $6)',
        [batch.id, batch.name, batch.code || '', batch.academic_year_id, batch.intake_capacity || 0, batch.status]
      );
      return batch;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(BATCHES_STRUCTURAL_FALLBACK_FILE, 'utf-8')) as BatchStructural[];
  if (data.some(b => b.id === batch.id)) throw new Error('Batch ID already exists');
  data.push(batch);
  fs.writeFileSync(BATCHES_STRUCTURAL_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return batch;
}

export async function updateBatchStructural(id: string, updates: Partial<BatchStructural>): Promise<boolean> {
  const mongoCol = await getMongoBatchesStructuralCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne({ id }, { $set: updates });
      return res.modifiedCount > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const sets: string[] = [];
      const vals: any[] = [];
      Object.entries(updates).forEach(([key, val]) => {
        sets.push(`${key} = $${vals.length + 1}`);
        vals.push(val);
      });
      vals.push(id);
      const res = await pool.query(`UPDATE batches_structural SET ${sets.join(', ')} WHERE id = $${vals.length}`, vals);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(BATCHES_STRUCTURAL_FALLBACK_FILE, 'utf-8')) as BatchStructural[];
  const idx = data.findIndex(b => b.id === id);
  if (idx === -1) return false;
  data[idx] = { ...data[idx], ...updates };
  fs.writeFileSync(BATCHES_STRUCTURAL_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}

export async function deleteBatchStructural(id: string): Promise<boolean> {
  const mongoCol = await getMongoBatchesStructuralCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.deleteOne({ id });
      return (res.deletedCount ?? 0) > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('DELETE FROM batches_structural WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(BATCHES_STRUCTURAL_FALLBACK_FILE, 'utf-8')) as BatchStructural[];
  const filtered = data.filter(b => b.id !== id);
  if (filtered.length < data.length) {
    fs.writeFileSync(BATCHES_STRUCTURAL_FALLBACK_FILE, JSON.stringify(filtered, null, 2));
    return true;
  }
  return false;
}

// --- Sessions CRUD Helpers ---
export async function getSessions(): Promise<Session[]> {
  const mongoCol = await getMongoSessionsCollection();
  if (mongoCol) {
    try {
      const list = await mongoCol.find({}).toArray();
      return list.map(item => {
        const { _id, ...clean } = item as any;
        return clean;
      });
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM sessions ORDER BY name ASC');
      return res.rows;
    } catch (err) {}
  }
  initFallbackDb();
  return JSON.parse(fs.readFileSync(SESSIONS_FALLBACK_FILE, 'utf-8')) as Session[];
}

export async function createSession(session: Session): Promise<Session> {
  const mongoCol = await getMongoSessionsCollection();
  if (mongoCol) {
    try {
      await mongoCol.insertOne(session);
      return session;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      await pool.query(
        'INSERT INTO sessions (id, name, code, academic_year_id, start_date, end_date, status) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [session.id, session.name, session.code || '', session.academic_year_id, session.start_date || '', session.end_date || '', session.status]
      );
      return session;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(SESSIONS_FALLBACK_FILE, 'utf-8')) as Session[];
  if (data.some(s => s.id === session.id)) throw new Error('Session ID already exists');
  data.push(session);
  fs.writeFileSync(SESSIONS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return session;
}

export async function updateSession(id: string, updates: Partial<Session>): Promise<boolean> {
  const mongoCol = await getMongoSessionsCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne({ id }, { $set: updates });
      return res.modifiedCount > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const sets: string[] = [];
      const vals: any[] = [];
      Object.entries(updates).forEach(([key, val]) => {
        sets.push(`${key} = $${vals.length + 1}`);
        vals.push(val);
      });
      vals.push(id);
      const res = await pool.query(`UPDATE sessions SET ${sets.join(', ')} WHERE id = $${vals.length}`, vals);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(SESSIONS_FALLBACK_FILE, 'utf-8')) as Session[];
  const idx = data.findIndex(s => s.id === id);
  if (idx === -1) return false;
  data[idx] = { ...data[idx], ...updates };
  fs.writeFileSync(SESSIONS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}

export async function deleteSession(id: string): Promise<boolean> {
  const mongoCol = await getMongoSessionsCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.deleteOne({ id });
      return (res.deletedCount ?? 0) > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('DELETE FROM sessions WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(SESSIONS_FALLBACK_FILE, 'utf-8')) as Session[];
  const filtered = data.filter(s => s.id !== id);
  if (filtered.length < data.length) {
    fs.writeFileSync(SESSIONS_FALLBACK_FILE, JSON.stringify(filtered, null, 2));
    return true;
  }
  return false;
}

// --- Program Offerings CRUD Helpers ---
export async function getProgramOfferings(): Promise<ProgramOffering[]> {
  const mongoCol = await getMongoProgramOfferingsCollection();
  if (mongoCol) {
    try {
      const list = await mongoCol.find({}).toArray();
      return list.map(item => {
        const { _id, ...clean } = item as any;
        return clean;
      });
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM program_offerings');
      return res.rows;
    } catch (err) {}
  }
  initFallbackDb();
  return JSON.parse(fs.readFileSync(PROGRAM_OFFERINGS_FALLBACK_FILE, 'utf-8')) as ProgramOffering[];
}

export async function createProgramOffering(offering: ProgramOffering): Promise<ProgramOffering> {
  const mongoCol = await getMongoProgramOfferingsCollection();
  if (mongoCol) {
    try {
      await mongoCol.insertOne(offering);
      return offering;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      await pool.query(
        'INSERT INTO program_offerings (id, program_id, academic_year_id, batch_id, campus_id, status) VALUES ($1, $2, $3, $4, $5, $6)',
        [offering.id, offering.program_id, offering.academic_year_id, offering.batch_id, offering.campus_id, offering.status]
      );
      return offering;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(PROGRAM_OFFERINGS_FALLBACK_FILE, 'utf-8')) as ProgramOffering[];
  if (data.some(o => o.id === offering.id)) throw new Error('Program Offering ID already exists');
  data.push(offering);
  fs.writeFileSync(PROGRAM_OFFERINGS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return offering;
}

export async function updateProgramOffering(id: string, updates: Partial<ProgramOffering>): Promise<boolean> {
  const mongoCol = await getMongoProgramOfferingsCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne({ id }, { $set: updates });
      return res.modifiedCount > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const sets: string[] = [];
      const vals: any[] = [];
      Object.entries(updates).forEach(([key, val]) => {
        sets.push(`${key} = $${vals.length + 1}`);
        vals.push(val);
      });
      vals.push(id);
      const res = await pool.query(`UPDATE program_offerings SET ${sets.join(', ')} WHERE id = $${vals.length}`, vals);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(PROGRAM_OFFERINGS_FALLBACK_FILE, 'utf-8')) as ProgramOffering[];
  const idx = data.findIndex(o => o.id === id);
  if (idx === -1) return false;
  data[idx] = { ...data[idx], ...updates };
  fs.writeFileSync(PROGRAM_OFFERINGS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}

export async function deleteProgramOffering(id: string): Promise<boolean> {
  const mongoCol = await getMongoProgramOfferingsCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.deleteOne({ id });
      return (res.deletedCount ?? 0) > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('DELETE FROM program_offerings WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(PROGRAM_OFFERINGS_FALLBACK_FILE, 'utf-8')) as ProgramOffering[];
  const filtered = data.filter(o => o.id !== id);
  if (filtered.length < data.length) {
    fs.writeFileSync(PROGRAM_OFFERINGS_FALLBACK_FILE, JSON.stringify(filtered, null, 2));
    return true;
  }
  return false;
}

// --- Student Profile General Updater ---
export async function updateStudentProfile(id: string, updates: Partial<Student>): Promise<Student | null> {
  const allowedFields = ['name', 'email', 'contact_number', 'address', 'priority_1', 'priority_2', 'priority_3', 'has_logged_in'];
  
  // MongoDB execution
  const mongoCol = await getMongoCollection();
  if (mongoCol) {
    try {
      const updateData: any = {};
      Object.entries(updates).forEach(([key, val]) => {
        if (allowedFields.includes(key)) {
          updateData[key] = val;
        }
      });
      if (Object.keys(updateData).length > 0) {
        await mongoCol.updateOne({ id }, { $set: updateData });
      }
      return await getStudentById(id);
    } catch (err) {
      console.error('MongoDB updateStudentProfile error:', err);
    }
  }
  
  // PostgreSQL execution
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const sets: string[] = [];
      const vals: any[] = [];
      Object.entries(updates).forEach(([key, val]) => {
        if (allowedFields.includes(key)) {
          sets.push(`${key} = $${vals.length + 1}`);
          vals.push(val);
        }
      });
      if (sets.length > 0) {
        vals.push(id);
        await pool.query(`UPDATE students SET ${sets.join(', ')} WHERE id = $${vals.length}`, vals);
      }
      return await getStudentById(id);
    } catch (err) {
      console.error('PostgreSQL updateStudentProfile error:', err);
    }
  }
  
  // JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(FALLBACK_FILE, 'utf-8')) as Student[];
  const idx = data.findIndex(st => st.id === id);
  if (idx === -1) return null;
  
  const current = data[idx];
  const updated: Student = { ...current };
  allowedFields.forEach(field => {
    const key = field as keyof Student;
    if (updates[key] !== undefined) {
      // @ts-ignore
      updated[key] = updates[key];
    }
  });
  data[idx] = updated;
  fs.writeFileSync(FALLBACK_FILE, JSON.stringify(data, null, 2));
  return updated;
}

export async function getApplicants(): Promise<Applicant[]> {
  const helper = (a: any) => {
    const sid = a.student_id || '';
    let reg_number = a.reg_number;
    if (sid.startsWith('REG')) {
      reg_number = sid;
    }
    if (!reg_number) {
      let hash = 0;
      for (let i = 0; i < sid.length; i++) {
        hash = sid.charCodeAt(i) + ((hash << 5) - hash);
      }
      const suffix = Math.abs(hash % 1000000).toString().padStart(6, '0');
      reg_number = `REG2026${suffix}`;
    }
    return {
      ...a,
      name: a.name ?? '',
      email: a.email ?? '',
      contact_number: a.contact_number ?? '',
      address: a.address ?? '',
      priority_1: a.priority_1 ?? '',
      priority_2: a.priority_2 ?? '',
      priority_3: a.priority_3 ?? '',
      status: a.status ?? 'Pending',
      reg_number,
      sent_to_hod: a.sent_to_hod ?? false,
      adm_council_count: a.adm_council_count ?? 0,
      hod_count: a.hod_count ?? 0,
      selected_date: a.selected_date || a.created_at,
    };
  };

  const mongoCol = await getMongoApplicantsCollection();
  if (mongoCol) {
    try {
      const list = await mongoCol.find({}).toArray();
      return list.map(item => {
        const { _id, ...clean } = item as any;
        return helper(clean);
      });
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('SELECT * FROM applicants ORDER BY created_at DESC');
      return res.rows.map(helper);
    } catch (err) {}
  }
  initFallbackDb();
  const raw = JSON.parse(fs.readFileSync(APPLICANTS_FALLBACK_FILE, 'utf-8')) as Applicant[];
  return raw.map(helper);
}

export async function createApplicant(applicant: Applicant): Promise<Applicant> {
  // Prevent duplicate applicant records by checking for existing student_id
  const existing = await getApplicants();
  const match = existing.find(a => a.student_id === applicant.student_id);
  if (match) {
    return match;
  }

  // Derive stable reg_number
  const sid = applicant.student_id || '';
  let reg_number = applicant.reg_number;
  if (sid.startsWith('REG')) {
    reg_number = sid;
  }
  if (!reg_number) {
    let hash = 0;
    for (let i = 0; i < sid.length; i++) {
      hash = sid.charCodeAt(i) + ((hash << 5) - hash);
    }
    const suffix = Math.abs(hash % 1000000).toString().padStart(6, '0');
    reg_number = `REG2026${suffix}`;
  }

  const fullApplicant = {
    ...applicant,
    reg_number,
    sent_to_hod: applicant.sent_to_hod ?? false,
    adm_council_count: applicant.adm_council_count ?? 0,
    hod_count: applicant.hod_count ?? 0,
    selected_date: applicant.selected_date || applicant.created_at
  };

  const mongoCol = await getMongoApplicantsCollection();
  if (mongoCol) {
    try {
      await mongoCol.insertOne(fullApplicant);
      return fullApplicant;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      await pool.query(
        'INSERT INTO applicants (id, student_id, name, email, contact_number, address, priority_1, priority_2, priority_3, status, paid, created_at, remarks, verified_documents, reg_number, sent_to_hod, adm_council_count, hod_count, selected_date) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)',
        [
          fullApplicant.id,
          fullApplicant.student_id,
          fullApplicant.name,
          fullApplicant.email,
          fullApplicant.contact_number,
          fullApplicant.address,
          fullApplicant.priority_1,
          fullApplicant.priority_2,
          fullApplicant.priority_3,
          fullApplicant.status,
          fullApplicant.paid,
          fullApplicant.created_at,
          fullApplicant.remarks || '',
          fullApplicant.verified_documents || '',
          fullApplicant.reg_number,
          fullApplicant.sent_to_hod,
          fullApplicant.adm_council_count,
          fullApplicant.hod_count,
          fullApplicant.selected_date
        ]
      );
      return fullApplicant;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(APPLICANTS_FALLBACK_FILE, 'utf-8')) as Applicant[];
  if (data.some(a => a.id === fullApplicant.id)) throw new Error('Applicant ID already exists');
  data.push(fullApplicant);
  fs.writeFileSync(APPLICANTS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return fullApplicant;
}

export async function updateApplicantStatus(id: string, status: 'Pending' | 'Approved' | 'Rejected'): Promise<boolean> {
  const mongoCol = await getMongoApplicantsCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.updateOne({ id }, { $set: { status } });
      return res.modifiedCount > 0;
    } catch (err) {}
  }
  const statusDb = await getDbStatus();
  if (statusDb.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('UPDATE applicants SET status = $1 WHERE id = $2', [status, id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(APPLICANTS_FALLBACK_FILE, 'utf-8')) as Applicant[];
  const idx = data.findIndex(a => a.id === id);
  if (idx === -1) return false;
  data[idx].status = status;
  fs.writeFileSync(APPLICANTS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}

export async function deleteApplicant(id: string): Promise<boolean> {
  const mongoCol = await getMongoApplicantsCollection();
  if (mongoCol) {
    try {
      const res = await mongoCol.deleteOne({ id });
      return (res.deletedCount ?? 0) > 0;
    } catch (err) {}
  }
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const res = await pool.query('DELETE FROM applicants WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    } catch (err) {}
  }
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(APPLICANTS_FALLBACK_FILE, 'utf-8')) as Applicant[];
  const filtered = data.filter(a => a.id !== id);
  if (filtered.length < data.length) {
    fs.writeFileSync(APPLICANTS_FALLBACK_FILE, JSON.stringify(filtered, null, 2));
    return true;
  }
  return false;
}

// --- Intake Funnel Status Helper ---
export function getApplicantStatus(student: Student, docsCount: number): string {
  const isBasicInfoComplete = 
    student.name && 
    student.email && 
    student.contact_number && 
    student.address;

  const arePreferencesComplete = 
    student.priority_1 && 
    student.priority_2 && 
    student.priority_3;

  const isProfileCompleted = !!(isBasicInfoComplete && arePreferencesComplete);
  const isFeePaid = student.fee_application === true;
  const isDocsUploaded = docsCount > 0;

  if (isProfileCompleted && isFeePaid && isDocsUploaded) {
    return 'Ready for Admission';
  }
  if (isProfileCompleted && isFeePaid) {
    return 'Application Fee Paid';
  }
  if (isProfileCompleted && isDocsUploaded) {
    return 'Documents Uploaded';
  }
  if (isProfileCompleted) {
    return 'Profile Completed';
  }
  if (student.has_logged_in) {
    return 'Logged In';
  }
  return 'New Registration';
}

export async function updateApplicantDetails(id: string, updates: Partial<Applicant>): Promise<boolean> {
  const allowedFields = ['status', 'remarks', 'verified_documents', 'sent_to_hod', 'adm_council_count', 'hod_count', 'paid', 'name', 'email', 'contact_number', 'address', 'priority_1', 'priority_2', 'priority_3'];
  
  // MongoDB execution
  const mongoCol = await getMongoApplicantsCollection();
  if (mongoCol) {
    try {
      const updateData: any = {};
      Object.entries(updates).forEach(([key, val]) => {
        if (allowedFields.includes(key)) {
          updateData[key] = val;
        }
      });
      if (Object.keys(updateData).length > 0) {
        const res = await mongoCol.updateOne({ id }, { $set: updateData });
        return (res.modifiedCount ?? 0) > 0 || (res.matchedCount ?? 0) > 0;
      }
      return true;
    } catch (err) {}
  }
  
  // PostgreSQL execution
  const status = await getDbStatus();
  if (status.type === 'postgresql' && pool) {
    try {
      const sets: string[] = [];
      const vals: any[] = [];
      Object.entries(updates).forEach(([key, val]) => {
        if (allowedFields.includes(key)) {
          sets.push(`${key} = $${vals.length + 1}`);
          vals.push(val);
        }
      });
      if (sets.length > 0) {
        vals.push(id);
        const res = await pool.query(`UPDATE applicants SET ${sets.join(', ')} WHERE id = $${vals.length}`, vals);
        return (res.rowCount ?? 0) > 0;
      }
      return true;
    } catch (err) {}
  }
  
  // JSON Fallback
  initFallbackDb();
  const data = JSON.parse(fs.readFileSync(APPLICANTS_FALLBACK_FILE, 'utf-8')) as Applicant[];
  const idx = data.findIndex(a => a.id === id);
  if (idx === -1) return false;
  
  const current = data[idx];
  const updated = { ...current };
  allowedFields.forEach(field => {
    const key = field as keyof Applicant;
    if (updates[key] !== undefined) {
      // @ts-ignore
      updated[key] = updates[key];
    }
  });
  data[idx] = updated;
  fs.writeFileSync(APPLICANTS_FALLBACK_FILE, JSON.stringify(data, null, 2));
  return true;
}

// --- Grade Sheets CRUD Operations ---

export async function getGradeSheets(): Promise<GradeSheetRecord[]> {
  initFallbackDb();
  if (fs.existsSync(GRADE_SHEETS_FALLBACK_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(GRADE_SHEETS_FALLBACK_FILE, 'utf-8'));
      return Array.isArray(data) ? data : [];
    } catch (err) {
      console.error('Error reading grade sheets JSON:', err);
    }
  }
  return [];
}

export function getProgramDefaultSemesters(programName: string): SemesterResult[] {
  const pLower = (programName || '').toLowerCase();
  
  if (pLower.includes('pharm')) {
    return [
      {
        semester: 'SEMESTER-1',
        sgpa: 8.50,
        total_pc: 22,
        total_cp: 187,
        papers: [
          { code: 'BP101T', title: 'HUMAN ANATOMY AND PHYSIOLOGY I', pc: 6, go: 'A+', gp: 9, cp: 54 },
          { code: 'BP102T', title: 'PHARMACEUTICAL ANALYSIS I', pc: 6, go: 'A', gp: 8, cp: 48 },
          { code: 'BP103T', title: 'PHARMACEUTICS I', pc: 6, go: 'A+', gp: 9, cp: 54 },
          { code: 'BP104T', title: 'PHARMACEUTICAL INORGANIC CHEMISTRY', pc: 4, go: 'A', gp: 8, cp: 31 }
        ]
      },
      {
        semester: 'SEMESTER-2',
        sgpa: 8.75,
        total_pc: 24,
        total_cp: 210,
        papers: [
          { code: 'BP201T', title: 'HUMAN ANATOMY AND PHYSIOLOGY II', pc: 6, go: 'A+', gp: 9, cp: 54 },
          { code: 'BP202T', title: 'PHARMACEUTICAL ORGANIC CHEMISTRY I', pc: 6, go: 'A+', gp: 9, cp: 54 },
          { code: 'BP203T', title: 'BIOCHEMISTRY', pc: 6, go: 'A', gp: 8, cp: 48 },
          { code: 'BP204T', title: 'PATHOPHYSIOLOGY', pc: 6, go: 'A+', gp: 9, cp: 54 }
        ]
      }
    ];
  }

  if (pLower.includes('english') || pLower.includes('ba')) {
    return [
      {
        semester: 'SEMESTER-1',
        sgpa: 8.00,
        total_pc: 20,
        total_cp: 160,
        papers: [
          { code: 'ENG-HC-1016', title: 'INDIAN CLASSICAL LITERATURE', pc: 6, go: 'A', gp: 8, cp: 48 },
          { code: 'ENG-HC-1026', title: 'EUROPEAN CLASSICAL LITERATURE', pc: 6, go: 'A', gp: 8, cp: 48 },
          { code: 'ENG-AE-1014', title: 'COMMUNICATION ENGLISH', pc: 4, go: 'A+', gp: 9, cp: 36 },
          { code: 'ALT-GE-1014', title: 'ALTERNATIVE ENGLISH', pc: 4, go: 'B+', gp: 7, cp: 28 }
        ]
      },
      {
        semester: 'SEMESTER-2',
        sgpa: 8.25,
        total_pc: 20,
        total_cp: 165,
        papers: [
          { code: 'ENG-HC-2016', title: 'INDIAN WRITING IN ENGLISH', pc: 6, go: 'A+', gp: 9, cp: 54 },
          { code: 'ENG-HC-2026', title: 'BRITISH POETRY AND DRAMA 14TH-17TH CENTURY', pc: 6, go: 'A', gp: 8, cp: 48 },
          { code: 'ENV-AE-2014', title: 'ENVIRONMENTAL STUDIES', pc: 4, go: 'A', gp: 8, cp: 32 },
          { code: 'HIST-GE-2014', title: 'HISTORY OF INDIA I', pc: 4, go: 'B+', gp: 7, cp: 28 }
        ]
      }
    ];
  }

  // Default B.Tech Computer Science & Engineering mapping
  return [
    {
      semester: 'SEMESTER-1',
      sgpa: 8.25,
      total_pc: 22,
      total_cp: 181.5,
      papers: [
        { code: 'ENG-AE-1014', title: 'ENGLISH COMMUNICATION', pc: 4, go: 'B+', gp: 7, cp: 28 },
        { code: 'CSE-HC-1016', title: 'COMPUTER PROGRAMMING IN C', pc: 6, go: 'A+', gp: 9, cp: 54 },
        { code: 'MAT-HG-1026', title: 'ENGINEERING MATHEMATICS - I', pc: 6, go: 'A', gp: 8, cp: 48 },
        { code: 'PHY-HG-1016', title: 'PHYSICS FOR COMPUTING', pc: 6, go: 'A', gp: 8, cp: 48 }
      ]
    },
    {
      semester: 'SEMESTER-2',
      sgpa: 8.50,
      total_pc: 22,
      total_cp: 187,
      papers: [
        { code: 'ENV-AE-2014', title: 'ENVIRONMENTAL SCIENCE', pc: 4, go: 'A', gp: 8, cp: 32 },
        { code: 'CSE-HC-2016', title: 'DATA STRUCTURES & ALGORITHMS', pc: 6, go: 'A+', gp: 9, cp: 54 },
        { code: 'CSE-HC-2026', title: 'DIGITAL LOGIC & COMPUTER DESIGN', pc: 6, go: 'A', gp: 8, cp: 48 },
        { code: 'MAT-HG-2026', title: 'ENGINEERING MATHEMATICS - II', pc: 6, go: 'A+', gp: 9, cp: 54 }
      ]
    }
  ];
}

export async function getGradeSheetByStudentId(studentId: string): Promise<GradeSheetRecord | null> {
  const sheets = await getGradeSheets();
  const searchLower = studentId.toLowerCase().trim();
  const match = sheets.find(
    s => s.student_id.toLowerCase() === searchLower || s.roll_no.toLowerCase() === searchLower
  );
  if (match) return match;

  // Fallback generation for any active student if missing
  const student = await getStudentById(studentId);
  if (!student) return null;

  const progName = (student.program || 'B.TECH IN COMPUTER SCIENCE & ENGINEERING').toUpperCase();
  const semMapped = getProgramDefaultSemesters(progName);

  let cumPc = 0, cumCp = 0;
  semMapped.forEach(s => {
    cumPc += s.total_pc;
    cumCp += s.total_cp;
  });

  const defaultRecord: GradeSheetRecord = {
    id: `gs-${student.id.toLowerCase()}`,
    student_id: student.id,
    student_name: student.name.toUpperCase(),
    roll_no: `US-191-001-${student.id}`,
    registration_no: `${19000000 + Math.floor(Math.random() * 90000)}`,
    college_school: progName.includes('PHARM') ? 'Girijananda Chowdhury Institute of Pharmaceutical Science' : 'School of Engineering & Technology (SOE)',
    program_name: progName,
    session_batch: 'Batch 2022-2026 (Monsoon Session)',
    examination_title: 'FINAL SEMESTER EXAMINATION - 2026 (Choice Based Credit System)',
    academic_year: '2022-2026',
    issue_date: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
    cgpa: cumPc > 0 ? Number((cumCp / cumPc).toFixed(2)) : 8.45,
    result_status: 'PASS WITH FIRST CLASS HONOURS',
    total_credits: cumPc,
    total_credit_points: cumCp,
    semesters: semMapped
  };

  await saveGradeSheetRecord(defaultRecord);
  return defaultRecord;
}

export async function saveGradeSheetRecord(record: GradeSheetRecord): Promise<GradeSheetRecord> {
  initFallbackDb();
  const sheets = await getGradeSheets();
  const index = sheets.findIndex(s => s.id === record.id || s.student_id === record.student_id);
  if (index !== -1) {
    sheets[index] = record;
  } else {
    sheets.push(record);
  }
  fs.writeFileSync(GRADE_SHEETS_FALLBACK_FILE, JSON.stringify(sheets, null, 2));
  return record;
}

export async function deleteGradeSheetRecord(idOrStudentId: string): Promise<boolean> {
  initFallbackDb();
  const sheets = await getGradeSheets();
  const targetLower = idOrStudentId.toLowerCase().trim();
  const filtered = sheets.filter(
    s => s.id.toLowerCase() !== targetLower &&
         s.student_id.toLowerCase() !== targetLower &&
         s.id.toLowerCase() !== `gs-${targetLower}`
  );
  if (filtered.length < sheets.length) {
    fs.writeFileSync(GRADE_SHEETS_FALLBACK_FILE, JSON.stringify(filtered, null, 2));
    return true;
  }
  return false;
}

