'use client';

import { useState, useEffect } from 'react';
import MentoringModuleTabs from '@/components/MentoringModuleTabs';

interface StudentRecord {
  id: string;
  rollNo: string;
  regNo: string;
  uniNo: string;
  name: string;
  photo: string;
  department: string;
  program: string;
  semester: string;
  section: string;
  email: string;
  phone: string;
  emergencyPhone: string;
  guardianName: string;
  guardianPhone: string;
  scholarship: string;
  hostel: string;
  transport: string;
  mentorName: string;
  academicSession: string;
  isDeleted?: boolean;
  deletedDate?: string;
}

interface ImportHistoryLog {
  id: string;
  filename: string;
  date: string;
  recordsCount: number;
  status: 'SUCCESS' | 'FAILED';
  headersValid: boolean;
}

const STORAGE_DELETED_KEY = 'mentoring_deleted_students_v1';
const STORAGE_ADDED_KEY = 'mentoring_added_students_v1';
const STORAGE_IMPORT_HISTORY = 'mentoring_import_history_v1';
const STORAGE_TRANSFERS_KEY = 'mentoring_transfer_requests_v1';

// Required Exact Headers
const REQUIRED_HEADERS = [
  'STUDENT INFO',
  'IDENTIFIERS',
  'ACADEMIC & PROGRAMS',
  'SESSION',
  'GUARDIAN CONTACT',
  'ASSIGNED MENTOR',
];

export default function StudentManagementPage() {
  const [students, setStudents] = useState<StudentRecord[]>([
    {
      id: 'REG01',
      rollNo: '2023-CS-001',
      regNo: 'GCU-2023-0101',
      uniNo: 'UNI-89101',
      name: 'Kripa Rabha',
      photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      department: 'Computer Science & Engineering',
      program: 'B.Tech CSE',
      semester: '6th Semester',
      section: 'A',
      email: 'kripa.rabha@gcu.ac.in',
      phone: '+91 9876543210',
      emergencyPhone: '+91 9876549999',
      guardianName: 'Dilip Rabha',
      guardianPhone: '+91 9876500001',
      scholarship: 'Merit Scholarship (50%)',
      hostel: 'Hostel Block-B (Room 304)',
      transport: 'University Bus Route 4',
      mentorName: 'Dr. Anupam Sharma',
      academicSession: '2026–2027',
      isDeleted: false,
    },
    {
      id: 'REG02',
      rollNo: '2023-CS-002',
      regNo: 'GCU-2023-0102',
      uniNo: 'UNI-89102',
      name: 'Priya Sharma',
      photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      department: 'Computer Science & Engineering',
      program: 'B.Tech CSE',
      semester: '6th Semester',
      section: 'A',
      email: 'priya.sharma@gcu.ac.in',
      phone: '+91 9876543211',
      emergencyPhone: '+91 9876548888',
      guardianName: 'Ramesh Sharma',
      guardianPhone: '+91 9876500002',
      scholarship: 'None',
      hostel: 'Day Scholar',
      transport: 'Self Transport',
      mentorName: 'Dr. Anupam Sharma',
      academicSession: '2026–2027',
      isDeleted: false,
    },
    {
      id: 'REG03',
      rollNo: '2023-EE-014',
      regNo: 'GCU-2023-0204',
      uniNo: 'UNI-89204',
      name: 'Rahul Verma',
      photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      department: 'Electrical Engineering',
      program: 'B.Tech EE',
      semester: '4th Semester',
      section: 'B',
      email: 'rahul.verma@gcu.ac.in',
      phone: '+91 9876543212',
      emergencyPhone: '+91 9876547777',
      guardianName: 'Suresh Verma',
      guardianPhone: '+91 9876500003',
      scholarship: 'None',
      hostel: 'Hostel Block-A (Room 112)',
      transport: 'N/A',
      mentorName: 'Prof. Sunita Das',
      academicSession: '2026–2027',
      isDeleted: false,
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSession, setSelectedSession] = useState('2026–2027');
  const [showTrashBin, setShowTrashBin] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [importWizardOpen, setImportWizardOpen] = useState(false);
  const [showImportHistory, setShowImportHistory] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Import Wizard State
  const [importFile, setImportFile] = useState<File | null>(null);
  const [parsedHeaders, setParsedHeaders] = useState<string[]>([]);
  const [headerValidationMsg, setHeaderValidationMsg] = useState<string | null>(null);
  const [isHeaderValid, setIsHeaderValid] = useState<boolean | null>(null);
  const [previewRows, setPreviewRows] = useState<any[]>([]);
  const [importHistory, setImportHistory] = useState<ImportHistoryLog[]>([]);
  const [transferRequests, setTransferRequests] = useState<any[]>([]);
  const [selectedTransferAudit, setSelectedTransferAudit] = useState<any | null>(null);
  const [availableMentors, setAvailableMentors] = useState<string[]>([
    'Dr. Anupam Sharma',
    'Prof. Sunita Das',
    'Prof. Bhaben Kalita',
  ]);
  const [availableSessions, setAvailableSessions] = useState<string[]>([
    '2026 - 2027',
    '2027 - 2028',
    '2025 - 2026',
    '2024 - 2025',
  ]);

  // Form State for Adding Student
  const [formData, setFormData] = useState({
    name: '',
    id: '',
    rollNo: '',
    regNo: '',
    uniNo: '',
    email: '',
    phone: '',
    department: 'Computer Science & Engineering',
    program: 'B.Tech CSE',
    semester: '6th Semester',
    section: 'A',
    guardianName: '',
    guardianPhone: '',
    mentorName: 'Dr. Anupam Sharma',
  });

  // Edit State
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);

  // Load deleted & added students & import history & transfer requests from localStorage for persistence
  const loadStudents = async () => {
    try {
      let deletedMap: Record<string, string> = {};
      const savedDeleted = localStorage.getItem(STORAGE_DELETED_KEY);
      if (savedDeleted) {
        try { deletedMap = JSON.parse(savedDeleted); } catch (e) {}
      }

      let savedAdded: StudentRecord[] = [];
      const addedStr = localStorage.getItem(STORAGE_ADDED_KEY);
      if (addedStr) {
        try { savedAdded = JSON.parse(addedStr); } catch (e) {}
      }

      const savedHistory = localStorage.getItem(STORAGE_IMPORT_HISTORY);
      if (savedHistory) {
        try { setImportHistory(JSON.parse(savedHistory)); } catch (e) {}
      }

      const savedTransfers = localStorage.getItem(STORAGE_TRANSFERS_KEY);
      if (savedTransfers) {
        try { setTransferRequests(JSON.parse(savedTransfers)); } catch (e) {}
      }

      let customMentors: any[] = [];
      const customStr = localStorage.getItem('mentoring_custom_mentors_v1');
      if (customStr) {
        try { customMentors = JSON.parse(customStr); } catch (e) {}
      }

      const allMentorNames = Array.from(
        new Set([
          ...customMentors.map((m) => m.name),
          'Dr. Anupam Sharma',
          'Prof. Sunita Das',
          'Prof. Bhaben Kalita',
        ])
      );
      setAvailableMentors(allMentorNames);

      let customSessions: any[] = [];
      const sessionsStr = localStorage.getItem('mentoring_academic_sessions_v1');
      if (sessionsStr) {
        try { customSessions = JSON.parse(sessionsStr); } catch (e) {}
      }

      const activeObj = customSessions.find((s) => s.status === 'ACTIVE');
      if (activeObj && activeObj.name) {
        setSelectedSession(activeObj.name);
      }

      const allSessionNames = Array.from(
        new Set([
          ...customSessions.map((s) => s.name),
          '2026 - 2027',
          '2027 - 2028',
          '2025 - 2026',
          '2024 - 2025',
        ])
      );
      setAvailableSessions(allSessionNames);

      const res = await fetch('/api/students');
      const data = await res.json();
      let fetchedList: StudentRecord[] = [];
      if (data.success && Array.isArray(data.students)) {
        fetchedList = data.students.map((s: any, idx: number) => ({
          id: s.id || `REG0${idx + 1}`,
          rollNo: `2023-CS-0${idx + 1}`,
          regNo: `GCU-2023-0${idx + 1}`,
          uniNo: `UNI-8900${idx + 1}`,
          name: s.name,
          photo: s.photo_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
          department: s.program || 'Computer Science & Engineering',
          program: s.program || 'B.Tech CSE',
          semester: '6th Semester',
          section: 'A',
          email: s.email,
          phone: s.contact_number || '+91 9876543210',
          emergencyPhone: '+91 9876549999',
          guardianName: 'Guardian',
          guardianPhone: s.contact_number || '+91 9876500001',
          scholarship: 'None',
          hostel: 'Day Scholar',
          transport: 'N/A',
          mentorName: 'Dr. Anupam Sharma',
          academicSession: '2026–2027',
          isDeleted: false,
        }));
      }

      setStudents((prev) => {
        const pool = [...savedAdded, ...prev, ...fetchedList];
        const uniqueMap = new Map<string, StudentRecord>();

        pool.forEach((item) => {
          if (!uniqueMap.has(item.id)) {
            const isDel = !!deletedMap[item.id];
            const delDate = deletedMap[item.id];

            if (isDel && delDate) {
              const deletedTime = new Date(delDate).getTime();
              const daysPassed = (Date.now() - deletedTime) / (1000 * 60 * 60 * 24);
              if (daysPassed >= 30) return;
            }

            uniqueMap.set(item.id, {
              ...item,
              isDeleted: isDel,
              deletedDate: delDate || item.deletedDate,
            });
          }
        });

        return Array.from(uniqueMap.values());
      });
    } catch (err) {
      console.error('Failed to load students persistent state:', err);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Persistent Soft Delete Handler
  const handleSoftDelete = (id: string) => {
    const isoDate = new Date().toISOString();
    try {
      const saved = localStorage.getItem(STORAGE_DELETED_KEY);
      const map = saved ? JSON.parse(saved) : {};
      map[id] = isoDate;
      localStorage.setItem(STORAGE_DELETED_KEY, JSON.stringify(map));
    } catch (e) {}

    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isDeleted: true, deletedDate: isoDate } : s))
    );
    triggerToast(`Mentee ${id} soft-deleted. Moved to Trash Bin (Auto-clears in 30 days).`);
  };

  // Restore Record Handler
  const handleRestoreRecord = (id: string) => {
    try {
      const saved = localStorage.getItem(STORAGE_DELETED_KEY);
      const map = saved ? JSON.parse(saved) : {};
      delete map[id];
      localStorage.setItem(STORAGE_DELETED_KEY, JSON.stringify(map));
    } catch (e) {}

    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isDeleted: false, deletedDate: undefined } : s))
    );
    triggerToast(`Mentee record ${id} restored back to Active List!`);
  };

  // Permanent Delete Handler
  const handlePermanentDelete = (id: string, name: string) => {
    if (!confirm(`Are you sure you want to PERMANENTLY delete mentee "${name}" (${id})? This cannot be undone.`)) {
      return;
    }

    try {
      const saved = localStorage.getItem(STORAGE_DELETED_KEY);
      const map = saved ? JSON.parse(saved) : {};
      delete map[id];
      localStorage.setItem(STORAGE_DELETED_KEY, JSON.stringify(map));

      const addedSaved = localStorage.getItem(STORAGE_ADDED_KEY);
      if (addedSaved) {
        const addedList: StudentRecord[] = JSON.parse(addedSaved);
        const filtered = addedList.filter((s) => s.id !== id);
        localStorage.setItem(STORAGE_ADDED_KEY, JSON.stringify(filtered));
      }
    } catch (e) {}

    setStudents((prev) => prev.filter((s) => s.id !== id));
    triggerToast(`Mentee "${name}" permanently deleted from system.`);
  };

  // Download Sample Template CSV with Required Headers
  const handleDownloadTemplate = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      REQUIRED_HEADERS.join(',') +
      '\n' +
      'Ananya Das (ananya.das@gcu.ac.in),REG05 | Roll: 2023-CS-005 | Uni: UNI-89005,B.Tech CSE (6th Semester) - Computer Science & Engineering,2026–2027,Subhash Das (+91 9876500005),Dr. Anupam Sharma\n' +
      'Debajit Nath (debajit.nath@gcu.ac.in),REG06 | Roll: 2023-CS-006 | Uni: UNI-89006,B.Tech CSE (6th Semester) - Computer Science & Engineering,2026–2027,Ganesh Nath (+91 9876500006),Prof. Sunita Das';

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'Mentee_Import_Template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast('Sample CSV template with required headers downloaded!');
  };

  // Process and Validate File Upload for Import Wizard
  const handleFileSelected = (file: File) => {
    setImportFile(file);
    const reader = new FileReader();

    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (!content) return;

      const lines = content.split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.length === 0) {
        setIsHeaderValid(false);
        setHeaderValidationMsg('File is empty.');
        return;
      }

      // Parse Header Line (Row 0)
      const headers = lines[0].split(',').map((h) => h.replace(/^["']|["']$/g, '').trim().toUpperCase());
      setParsedHeaders(headers);

      // Validate exact header format match
      const matched = REQUIRED_HEADERS.every((req) => headers.includes(req));

      if (matched) {
        setIsHeaderValid(true);
        setHeaderValidationMsg(`✓ Header Format Validated (${REQUIRED_HEADERS.length}/${REQUIRED_HEADERS.length} columns matched)`);

        // Parse sample preview rows
        const parsedRowsData: any[] = [];
        for (let i = 1; i < lines.length; i++) {
          const rowVals = lines[i].split(',').map((v) => v.replace(/^["']|["']$/g, '').trim());
          if (rowVals.length >= 4) {
            const studentInfo = rowVals[headers.indexOf('STUDENT INFO')] || rowVals[0] || 'New Student';
            const identifiers = rowVals[headers.indexOf('IDENTIFIERS')] || rowVals[1] || `REG0${students.length + i}`;
            const academic = rowVals[headers.indexOf('ACADEMIC & PROGRAMS')] || rowVals[2] || 'B.Tech CSE';
            const session = rowVals[headers.indexOf('SESSION')] || rowVals[3] || '2026–2027';
            const guardian = rowVals[headers.indexOf('GUARDIAN CONTACT')] || rowVals[4] || 'Guardian';
            const mentor = rowVals[headers.indexOf('ASSIGNED MENTOR')] || rowVals[5] || 'Dr. Anupam Sharma';

            // Extract Name & Email from STUDENT INFO
            let name = studentInfo;
            let email = `${name.toLowerCase().replace(/\s+/g, '.')}@gcu.ac.in`;
            if (studentInfo.includes('(')) {
              name = studentInfo.split('(')[0].trim();
              email = studentInfo.split('(')[1].replace(')', '').trim();
            }

            parsedRowsData.push({
              id: identifiers.includes('|') ? identifiers.split('|')[0].trim() : `REG${Math.floor(1000 + Math.random() * 9000)}`,
              rollNo: identifiers.includes('Roll:') ? identifiers.split('Roll:')[1].split('|')[0].trim() : `2023-CS-0${i + 5}`,
              regNo: `GCU-2023-0${i + 5}`,
              uniNo: `UNI-8900${i + 5}`,
              name,
              email,
              photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
              department: academic.includes('-') ? academic.split('-')[1].trim() : 'Computer Science & Engineering',
              program: academic.split('(')[0].trim() || 'B.Tech CSE',
              semester: '6th Semester',
              section: 'A',
              phone: '+91 9876543210',
              emergencyPhone: '+91 9876549999',
              guardianName: guardian.split('(')[0].trim() || 'Guardian',
              guardianPhone: guardian.includes('(') ? guardian.split('(')[1].replace(')', '').trim() : '+91 9876500000',
              scholarship: 'None',
              hostel: 'Day Scholar',
              transport: 'N/A',
              mentorName: mentor,
              academicSession: '2026–2027', // Ensure all imported students fall under 2026–2027 session
              isDeleted: false,
              status: 'Valid Record ✓',
            });
          }
        }

        setPreviewRows(parsedRowsData);
      } else {
        setIsHeaderValid(false);
        setHeaderValidationMsg(
          `❌ Header Format Mismatch! Required Headers: ${REQUIRED_HEADERS.join(', ')}`
        );
        setPreviewRows([]);
      }
    };

    reader.readAsText(file);
  };

  // Confirm and Execute Import
  const handleConfirmImport = async () => {
    if (!isHeaderValid || previewRows.length === 0) {
      alert('Please select a valid CSV/Excel file matching the required header format.');
      return;
    }

    // Ensure all imported rows have academicSession: selectedSession ('2026–2027')
    const finalImportedRows = previewRows.map((r) => ({
      ...r,
      academicSession: selectedSession || '2026–2027',
    }));

    // 1. Add imported records to students state & localStorage
    setStudents((prev) => [...finalImportedRows, ...prev]);

    try {
      const addedSaved = localStorage.getItem(STORAGE_ADDED_KEY);
      const addedList: StudentRecord[] = addedSaved ? JSON.parse(addedSaved) : [];
      const updatedList = [...finalImportedRows, ...addedList];
      localStorage.setItem(STORAGE_ADDED_KEY, JSON.stringify(updatedList));

      // 2. Save to Import History Log
      const historyItem: ImportHistoryLog = {
        id: `IMP-${Date.now()}`,
        filename: importFile?.name || 'Students_Batch_Import.csv',
        date: new Date().toLocaleString(),
        recordsCount: finalImportedRows.length,
        status: 'SUCCESS',
        headersValid: true,
      };

      const updatedHistory = [historyItem, ...importHistory];
      setImportHistory(updatedHistory);
      localStorage.setItem(STORAGE_IMPORT_HISTORY, JSON.stringify(updatedHistory));
    } catch (e) {}

    setImportWizardOpen(false);
    setImportFile(null);
    setPreviewRows([]);
    setIsHeaderValid(null);
    triggerToast(`Imported ${previewRows.length} students! Records are now visible in Student Management list.`);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const studentName = formData.name.trim();
    if (!studentName) {
      alert('Please enter student name');
      setLoading(false);
      return;
    }

    const regId = formData.id.trim() || `REG0${students.length + 1}`;
    const studentEmail = formData.email.trim() || `${studentName.toLowerCase().replace(/\s+/g, '.')}@gcu.ac.in`;

    const newStudentObj: StudentRecord = {
      id: regId,
      name: studentName,
      rollNo: formData.rollNo.trim() || `2023-CS-0${students.length + 1}`,
      regNo: formData.regNo.trim() || `GCU-2023-0${students.length + 1}`,
      uniNo: formData.uniNo.trim() || `UNI-8900${students.length + 1}`,
      photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      department: formData.department,
      program: formData.program,
      semester: formData.semester,
      section: formData.section,
      email: studentEmail,
      phone: formData.phone.trim() || '+91 9876543299',
      emergencyPhone: '+91 9876549999',
      guardianName: formData.guardianName.trim() || 'Guardian',
      guardianPhone: formData.guardianPhone.trim() || '+91 9876500000',
      scholarship: 'None',
      hostel: 'Day Scholar',
      transport: 'N/A',
      mentorName: formData.mentorName,
      academicSession: selectedSession,
      isDeleted: false,
    };

    try {
      const addedSaved = localStorage.getItem(STORAGE_ADDED_KEY);
      const addedList: StudentRecord[] = addedSaved ? JSON.parse(addedSaved) : [];
      addedList.unshift(newStudentObj);
      localStorage.setItem(STORAGE_ADDED_KEY, JSON.stringify(addedList));
    } catch (e) {}

    setStudents((prev) => [newStudentObj, ...prev]);

    try {
      await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: newStudentObj.id,
          name: newStudentObj.name,
          email: newStudentObj.email,
          contact_number: newStudentObj.phone,
          address: 'GCU Campus Hostel',
          program: newStudentObj.program,
        }),
      });
    } catch (apiErr) {}

    setAddModalOpen(false);
    setLoading(false);
    triggerToast(`New Student "${studentName}" added successfully!`);

    setFormData({
      name: '',
      id: '',
      rollNo: '',
      regNo: '',
      uniNo: '',
      email: '',
      phone: '',
      department: 'Computer Science & Engineering',
      program: 'B.Tech CSE',
      semester: '6th Semester',
      section: 'A',
      guardianName: '',
      guardianPhone: '',
      mentorName: 'Dr. Anupam Sharma',
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    setStudents((prev) =>
      prev.map((s) => (s.id === editingStudent.id ? editingStudent : s))
    );
    setEditModalOpen(false);
    triggerToast(`Student record for "${editingStudent.name}" updated!`);
  };

  const normalizeSess = (str?: string) => (str || '2026–2027').replace(/[\s\-\u2013\u2014]/g, '');

  const activeStudents = students.filter(
    (s) =>
      !s.isDeleted &&
      (selectedSession === 'ALL' || normalizeSess(s.academicSession) === normalizeSess(selectedSession)) &&
      (s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.rollNo.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const deletedStudents = students.filter((s) => s.isDeleted);

  const getRemainingDays = (deletedDate?: string) => {
    if (!deletedDate) return 30;
    const delTime = new Date(deletedDate).getTime();
    const daysPassed = Math.floor((Date.now() - delTime) / (1000 * 60 * 60 * 24));
    return Math.max(0, 30 - daysPassed);
  };

  return (
    <div style={{ padding: '24px 32px', background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      {toastMsg && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', background: '#10b981', color: '#fff', padding: '12px 20px', borderRadius: '8px', fontWeight: 700, zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
          ✓ {toastMsg}
        </div>
      )}

      <MentoringModuleTabs />

      {/* Header & Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Student Management Hub ({activeStudents.length} Active Mentees)
          </h1>
          <div style={{ fontSize: '0.825rem', color: '#64748b' }}>
            Complete student directory, header-validated bulk import wizard, soft delete audit recovery & session history
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setAddModalOpen(true)}
            style={{ background: '#2563eb', color: '#ffffff', border: 'none', padding: '8px 14px', borderRadius: '8px', fontSize: '0.825rem', fontWeight: 700, cursor: 'pointer' }}
          >
            ➕ Add New Student
          </button>

          <button
            onClick={() => setImportWizardOpen(true)}
            style={{ background: '#ffffff', border: '1px solid #cbd5e1', padding: '8px 14px', borderRadius: '8px', fontSize: '0.825rem', fontWeight: 700, cursor: 'pointer' }}
          >
            📥 Import Wizard
          </button>

          <button
            onClick={() => setShowImportHistory(true)}
            style={{ background: '#ffffff', border: '1px solid #cbd5e1', padding: '8px 14px', borderRadius: '8px', fontSize: '0.825rem', fontWeight: 700, cursor: 'pointer' }}
          >
            📜 Import History ({importHistory.length})
          </button>

          <button
            onClick={() => setShowTrashBin(true)}
            style={{ background: '#fff7ed', border: '1px solid #ffedd5', color: '#c2410c', padding: '8px 14px', borderRadius: '8px', fontSize: '0.825rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            🗑️ Trash Bin ({deletedStudents.length})
          </button>
        </div>
      </div>

      {/* Search & Academic Session Selector */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', marginBottom: '20px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, position: 'relative', minWidth: '260px' }}>
          <span style={{ position: 'absolute', left: '12px', top: '9px', color: '#94a3b8' }}>🔍</span>
          <input
            type="text"
            placeholder="Search student name, ID, roll number, or university number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.825rem', outline: 'none' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 700 }}>Academic Session:</span>
          <select value={selectedSession} onChange={(e) => setSelectedSession(e.target.value)} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.8rem', fontWeight: 700 }}>
            <option value="ALL">All Academic Sessions</option>
            {availableSessions.map((sName) => (
              <option key={sName} value={sName}>{sName}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Student Data Table */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.825rem' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', textTransform: 'uppercase' }}>
              <th style={{ padding: '12px 16px' }}>Student Info</th>
              <th style={{ padding: '12px 16px' }}>Identifiers</th>
              <th style={{ padding: '12px 16px' }}>Academic & Program</th>
              <th style={{ padding: '12px 16px' }}>Session</th>
              <th style={{ padding: '12px 16px' }}>Guardian Contact</th>
              <th style={{ padding: '12px 16px' }}>Assigned Mentor</th>
              <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {activeStudents.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>
                  No active students found matching search filters for session {selectedSession}.
                </td>
              </tr>
            ) : (
              activeStudents.map((s) => (
                <tr key={s.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img src={s.photo} alt={s.name} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
                      <div>
                        <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.9rem' }}>{s.name}</div>
                        <div style={{ fontSize: '0.725rem', color: '#64748b' }}>{s.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 800, color: '#2563eb' }}>{s.id}</div>
                    <div style={{ fontSize: '0.725rem', color: '#64748b' }}>Roll: {s.rollNo}</div>
                    <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Uni: {s.uniNo}</div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{s.program} ({s.semester})</div>
                    <div style={{ fontSize: '0.725rem', color: '#64748b' }}>{s.department}</div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ background: '#dbeafe', color: '#1d4ed8', padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 800 }}>
                      {s.academicSession || '2026–2027'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>{s.guardianName}</div>
                    <div style={{ fontSize: '0.725rem', color: '#64748b' }}>{s.guardianPhone}</div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 700, color: '#16a34a' }}>{s.mentorName}</div>
                    {(() => {
                      const trf = transferRequests.find((r) => r.studentId === s.id);
                      if (!trf) return null;
                      return (
                        <button
                          onClick={() => setSelectedTransferAudit(trf)}
                          style={{
                            marginTop: '4px',
                            background: trf.status === 'PENDING' ? '#fff7ed' : trf.status === 'ACCEPTED' ? '#f0fdf4' : '#fef2f2',
                            color: trf.status === 'PENDING' ? '#c2410c' : trf.status === 'ACCEPTED' ? '#15803d' : '#b91c1c',
                            border: trf.status === 'PENDING' ? '1px solid #ffedd5' : trf.status === 'ACCEPTED' ? '1px solid #bbf7d0' : '1px solid #fecaca',
                            padding: '2px 8px',
                            borderRadius: '10px',
                            fontSize: '0.675rem',
                            fontWeight: 800,
                            cursor: 'pointer',
                            display: 'inline-block',
                          }}
                        >
                          {trf.status === 'PENDING' && `⏳ Transfer -> ${trf.toMentor}`}
                          {trf.status === 'ACCEPTED' && `✅ Transferred (Audit Log)`}
                          {trf.status === 'REJECTED' && `🚫 Transfer Rejected`}
                        </button>
                      );
                    })()}
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button
                        onClick={() => {
                          setEditingStudent(s);
                          setEditModalOpen(true);
                        }}
                        style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleSoftDelete(s.id)}
                        title="Move to Trash Bin"
                        style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* IMPORT WIZARD MODAL DIALOG WITH HEADER VALIDATION & PREVIEW */}
      {importWizardOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '750px', borderRadius: '16px', padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
                  📥 Bulk Student Import Wizard & Header Validation
                </h3>
                <div style={{ fontSize: '0.775rem', color: '#64748b', marginTop: '2px' }}>
                  Strictly validates column headers before importing records into Student Management.
                </div>
              </div>
              <button onClick={() => setImportWizardOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            {/* Required Header Spec Info Card */}
            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '14px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#1d4ed8' }}>
                  📌 Strict Header Requirement Format:
                </span>
                <button
                  onClick={handleDownloadTemplate}
                  style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '6px', fontSize: '0.725rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  ⬇️ Download Sample Template CSV
                </button>
              </div>

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {REQUIRED_HEADERS.map((h) => (
                  <span key={h} style={{ background: '#ffffff', border: '1px solid #93c5fd', padding: '2px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 800, color: '#1e40af' }}>
                    {h}
                  </span>
                ))}
              </div>
            </div>

            {/* Drag & Drop File Selector */}
            <div style={{ border: '2px dashed #cbd5e1', borderRadius: '12px', padding: '20px', textAlign: 'center', marginBottom: '16px', background: '#f8fafc' }}>
              <div style={{ fontSize: '1.6rem', marginBottom: '4px' }}>📁</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>
                {importFile ? importFile.name : 'Select CSV/Excel File to Validate'}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                Only CSV files matching the 6 exact column headers above will be accepted.
              </div>

              <input
                type="file"
                accept=".csv,.xlsx"
                id="wizard-file-input"
                style={{ display: 'none' }}
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) handleFileSelected(e.target.files[0]);
                }}
              />
              <label
                htmlFor="wizard-file-input"
                style={{ display: 'inline-block', marginTop: '10px', padding: '8px 16px', background: '#2563eb', color: '#ffffff', borderRadius: '6px', fontSize: '0.775rem', fontWeight: 700, cursor: 'pointer' }}
              >
                Browse File
              </label>
            </div>

            {/* Header Validation Message Banner */}
            {headerValidationMsg && (
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  background: isHeaderValid ? '#dcfce7' : '#fee2e2',
                  color: isHeaderValid ? '#15803d' : '#dc2626',
                  border: isHeaderValid ? '1px solid #bbf7d0' : '1px solid #fecaca',
                }}
              >
                {headerValidationMsg}
              </div>
            )}

            {/* Validated Rows Preview Table */}
            {previewRows.length > 0 && (
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '0.825rem', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>
                  Preview Rows Ready for Import ({previewRows.length} Valid Records):
                </div>
                <div style={{ maxHeight: '180px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.775rem', textAlign: 'left' }}>
                    <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0 }}>
                      <tr>
                        <th style={{ padding: '8px' }}>Name</th>
                        <th style={{ padding: '8px' }}>Email</th>
                        <th style={{ padding: '8px' }}>ID / Roll</th>
                        <th style={{ padding: '8px' }}>Program / Dept</th>
                        <th style={{ padding: '8px' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {previewRows.map((r, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '8px', fontWeight: 700 }}>{r.name}</td>
                          <td style={{ padding: '8px', color: '#64748b' }}>{r.email}</td>
                          <td style={{ padding: '8px', color: '#2563eb', fontWeight: 700 }}>{r.id}</td>
                          <td style={{ padding: '8px' }}>{r.program}</td>
                          <td style={{ padding: '8px', color: '#16a34a', fontWeight: 700 }}>{r.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setImportWizardOpen(false)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: 600 }}>
                Cancel
              </button>
              <button
                onClick={handleConfirmImport}
                disabled={!isHeaderValid || previewRows.length === 0}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '8px',
                  border: 'none',
                  background: isHeaderValid && previewRows.length > 0 ? '#10b981' : '#cbd5e1',
                  color: '#ffffff',
                  fontWeight: 700,
                  cursor: isHeaderValid && previewRows.length > 0 ? 'pointer' : 'not-allowed',
                }}
              >
                Confirm & Complete Final Import ({previewRows.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* IMPORT HISTORY LOG MODAL DIALOG */}
      {showImportHistory && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '640px', borderRadius: '16px', padding: '24px', maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                  📜 Bulk Import History & Header Audit Log
                </h3>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                  Historical log of all completed file imports and header validation checks.
                </div>
              </div>
              <button onClick={() => setShowImportHistory(false)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            {importHistory.length === 0 ? (
              <div style={{ padding: '32px 0', textAlign: 'center', color: '#94a3b8' }}>
                No batch imports completed yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {importHistory.map((log) => (
                  <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 800, color: '#0f172a' }}>{log.filename}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Imported: {log.date}</div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span style={{ background: '#dcfce7', color: '#16a34a', padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 800 }}>
                        {log.recordsCount} Records Imported ✓
                      </span>
                      <div style={{ fontSize: '0.7rem', color: '#15803d', fontWeight: 700, marginTop: '2px' }}>
                        Header Format Validated (6/6)
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Trash Bin Dialog */}
      {showTrashBin && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '680px', borderRadius: '16px', padding: '24px', maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                  🗑️ Mentee Soft-Delete Trash Bin ({deletedStudents.length})
                </h3>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                  Soft-deleted mentees are kept for 30 days before permanent auto-deletion. You can manually retrieve or permanently delete anytime.
                </div>
              </div>
              <button onClick={() => setShowTrashBin(false)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#64748b' }}>✕</button>
            </div>

            {deletedStudents.length === 0 ? (
              <div style={{ padding: '40px 0', textAlign: 'center', color: '#94a3b8' }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🍃</div>
                <div style={{ fontWeight: 700, color: '#475569' }}>Trash Bin is empty</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {deletedStudents.map((ds) => {
                  const daysLeft = getRemainingDays(ds.deletedDate);
                  return (
                    <div key={ds.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderRadius: '10px', background: '#fff7ed', border: '1px solid #ffedd5', flexWrap: 'wrap', gap: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={ds.photo} alt={ds.name} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                        <div>
                          <div style={{ fontWeight: 800, color: '#0f172a' }}>{ds.name} ({ds.id})</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{ds.program} • Roll: {ds.rollNo}</div>
                          <div style={{ fontSize: '0.7rem', color: '#ea580c', fontWeight: 700, marginTop: '2px' }}>⏳ Auto-deletes in {daysLeft} days</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => handleRestoreRecord(ds.id)} style={{ background: '#10b981', color: '#ffffff', border: 'none', padding: '7px 14px', borderRadius: '6px', fontSize: '0.775rem', fontWeight: 700, cursor: 'pointer' }}>
                          ♻️ Retrieve / Restore
                        </button>
                        <button onClick={() => handlePermanentDelete(ds.id, ds.name)} style={{ background: '#ef4444', color: '#ffffff', border: 'none', padding: '7px 14px', borderRadius: '6px', fontSize: '0.775rem', fontWeight: 700, cursor: 'pointer' }}>
                          ❌ Permanent Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {addModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '500px', borderRadius: '16px', padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', fontWeight: 800 }}>➕ Add New Student Record</h3>
            <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Student Name *</label>
                  <input type="text" placeholder="Full name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} required />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Registration ID *</label>
                  <input type="text" placeholder="e.g. REG04" value={formData.id} onChange={(e) => setFormData({ ...formData, id: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} required />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Email Address *</label>
                <input type="email" placeholder="student@gcu.ac.in" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} required />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Roll Number</label>
                  <input type="text" placeholder="2023-CS-004" value={formData.rollNo} onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Phone Number</label>
                  <input type="text" placeholder="+91 9876543210" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Department</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  >
                    <option value="Computer Science & Engineering">Computer Science</option>
                    <option value="Electrical Engineering">Electrical Engg</option>
                    <option value="Pharmaceutical Science">Pharmacy</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Assigned Mentor</label>
                  <select
                    value={formData.mentorName}
                    onChange={(e) => setFormData({ ...formData, mentorName: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  >
                    {availableMentors.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setAddModalOpen(false)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc' }}>Cancel</button>
                <button type="submit" disabled={loading} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}>
                  {loading ? 'Saving...' : 'Save Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModalOpen && editingStudent && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '500px', borderRadius: '16px', padding: '24px' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', fontWeight: 800 }}>✏️ Edit Student Record</h3>
            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Student Name</label>
                <input type="text" value={editingStudent.name} onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} required />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setEditModalOpen(false)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc' }}>Cancel</button>
                <button type="submit" style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontWeight: 700 }}>Update Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transfer Audit Details Modal */}
      {selectedTransferAudit && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '520px', borderRadius: '16px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>📋 Mentee Transfer Audit Details</h3>
              <button onClick={() => setSelectedTransferAudit(null)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.825rem' }}>
              <div>
                <span style={{ color: '#64748b', fontWeight: 700 }}>Request ID:</span>{' '}
                <strong style={{ color: '#2563eb' }}>{selectedTransferAudit.id}</strong>
              </div>

              <div>
                <span style={{ color: '#64748b', fontWeight: 700 }}>Student:</span>{' '}
                <strong>{selectedTransferAudit.studentName} ({selectedTransferAudit.studentId})</strong>
              </div>

              <div>
                <span style={{ color: '#64748b', fontWeight: 700 }}>Initiator & Date:</span>{' '}
                <span>{selectedTransferAudit.requestedBy} · {selectedTransferAudit.requestedDate}</span>
              </div>

              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '8px' }}>
                <span style={{ color: '#64748b', fontWeight: 700 }}>Original Mentor:</span>{' '}
                <strong>{selectedTransferAudit.fromMentor}</strong>
              </div>

              <div>
                <span style={{ color: '#64748b', fontWeight: 700 }}>Requested Target Mentor:</span>{' '}
                <strong>{selectedTransferAudit.toMentor}</strong>
              </div>

              <div>
                <span style={{ color: '#64748b', fontWeight: 700 }}>Transfer Reason:</span>{' '}
                <span style={{ fontStyle: 'italic' }}>"{selectedTransferAudit.reason}"</span>
              </div>

              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#64748b', fontWeight: 700 }}>Decision Status:</span>
                <span
                  style={{
                    padding: '3px 10px',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    background: selectedTransferAudit.status === 'PENDING' ? '#fef3c7' : selectedTransferAudit.status === 'ACCEPTED' ? '#dcfce7' : '#fee2e2',
                    color: selectedTransferAudit.status === 'PENDING' ? '#b45309' : selectedTransferAudit.status === 'ACCEPTED' ? '#16a34a' : '#dc2626',
                  }}
                >
                  {selectedTransferAudit.status === 'PENDING' ? '⏳ PENDING TARGET APPROVAL' : selectedTransferAudit.status === 'ACCEPTED' ? '✅ ACCEPTED & TRANSFERRED' : '🚫 REJECTED'}
                </span>
              </div>

              {selectedTransferAudit.decisionNotes && (
                <div>
                  <span style={{ color: '#64748b', fontWeight: 700 }}>Decision Notes:</span>{' '}
                  <span style={{ color: '#0f172a' }}>{selectedTransferAudit.decisionNotes}</span>
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedTransferAudit(null)}
              style={{ width: '100%', marginTop: '16px', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: 700, cursor: 'pointer' }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
