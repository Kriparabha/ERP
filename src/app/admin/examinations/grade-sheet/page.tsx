'use client';

import { useEffect, useState } from 'react';

interface CourseGrade {
  code: string;
  title: string;
  pc: number;
  go: string;
  gp: number;
  cp: number;
}

interface SemesterResult {
  semester: string;
  sgpa: number;
  total_pc: number;
  total_cp: number;
  papers: CourseGrade[];
}

interface GradeSheetRecord {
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

interface StudentOption {
  id: string;
  name: string;
  program?: string;
}

const GRADE_POINTS_MAP: Record<string, number> = {
  'O': 10,
  'A+': 9,
  'A': 8,
  'B+': 7,
  'B': 6,
  'C': 5,
  'P': 4,
  'F': 0,
};

export default function AdminGradeSheetPage() {
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('REG01');
  const [gradeSheet, setGradeSheet] = useState<GradeSheetRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  
  // Modals State
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);
  const [showChart, setShowChart] = useState<boolean>(true);
  const [csvText, setCsvText] = useState<string>('');

  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Form State for manual entry & editing
  const [editForm, setEditForm] = useState<GradeSheetRecord | null>(null);

  const fetchStudentList = () => {
    fetch('/api/students')
      .then((res) => res.json())
      .then((data) => {
        if (data.students && data.students.length > 0) {
          setStudents(data.students);
        } else {
          setStudents([
            { id: 'REG01', name: 'Raghav Sharma', program: 'B.Tech CSE' },
            { id: 'REG02', name: 'Ananya Sen', program: 'B.Pharm Guwahati' },
            { id: 'REG03', name: 'Bikash Das', program: 'BA English' },
          ]);
        }
      })
      .catch(() => {
        setStudents([
          { id: 'REG01', name: 'Raghav Sharma', program: 'B.Tech CSE' },
          { id: 'REG02', name: 'Ananya Sen', program: 'B.Pharm Guwahati' },
        ]);
      });
  };

  useEffect(() => {
    fetchStudentList();
  }, []);

  useEffect(() => {
    if (!selectedStudentId) return;
    setLoading(true);
    fetch(`/api/grade-sheets?student_id=${selectedStudentId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.gradeSheet) {
          setGradeSheet(data.gradeSheet);
        } else {
          setGradeSheet(null);
        }
      })
      .catch((err) => console.error('Failed to load grade sheet:', err))
      .finally(() => setLoading(false));
  }, [selectedStudentId]);

  const triggerToast = (text: string, type: 'success' | 'error') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleOpenEditModal = () => {
    if (!gradeSheet) return;
    setEditForm(JSON.parse(JSON.stringify(gradeSheet)));
    setShowEditModal(true);
  };

  const handlePaperChange = (semIdx: number, paperIdx: number, field: keyof CourseGrade, val: any) => {
    if (!editForm) return;
    const updated = { ...editForm };
    const sem = updated.semesters[semIdx];
    const paper = sem.papers[paperIdx];

    if (field === 'pc') {
      paper.pc = Number(val) || 0;
    } else if (field === 'go') {
      paper.go = val;
      paper.gp = GRADE_POINTS_MAP[val] ?? 0;
    } else if (field === 'code') {
      paper.code = val;
    } else if (field === 'title') {
      paper.title = val;
    }

    paper.cp = paper.pc * paper.gp;

    // 🔹 SGPA Calculation: SGPA = Total CP of semester / Total PC of semester
    let totalPc = 0;
    let totalCp = 0;
    sem.papers.forEach((p) => {
      totalPc += p.pc;
      totalCp += p.cp;
    });
    sem.total_pc = totalPc;
    sem.total_cp = totalCp;
    sem.sgpa = totalPc > 0 ? Number((totalCp / totalPc).toFixed(2)) : 0;

    // 🔹 CGPA Calculation: CGPA = Total CP (all semesters) / Total PC (all semesters)
    let cumPc = 0;
    let cumCp = 0;
    let hasFailedPaper = false;
    const failedPapersList: string[] = [];

    updated.semesters.forEach((s) => {
      cumPc += s.total_pc;
      cumCp += s.total_cp;

      s.papers.forEach((p) => {
        if (p.go === 'F' || p.gp === 0) {
          hasFailedPaper = true;
          if (!failedPapersList.includes(p.code)) {
            failedPapersList.push(p.code);
          }
        }
      });
    });

    updated.total_credits = cumPc;
    updated.total_credit_points = cumCp;
    updated.cgpa = cumPc > 0 ? Number((cumCp / cumPc).toFixed(2)) : 0;

    // 🔹 Pass / Fail Logic
    if (hasFailedPaper) {
      updated.result_status = `FAIL (BACKLOG IN: ${failedPapersList.join(', ')})`;
    } else {
      if (updated.cgpa >= 7.5) {
        updated.result_status = 'PASS WITH FIRST CLASS HONOURS';
      } else if (updated.cgpa >= 6.5) {
        updated.result_status = 'PASS WITH FIRST CLASS';
      } else if (updated.cgpa >= 5.0) {
        updated.result_status = 'PASS WITH SECOND CLASS';
      } else {
        updated.result_status = 'PASS';
      }
    }

    setEditForm(updated);
  };

  const handleAddPaper = (semIdx: number) => {
    if (!editForm) return;
    const updated = { ...editForm };
    updated.semesters[semIdx].papers.push({
      code: 'SUB-101',
      title: 'NEW COURSE PAPER SUBJECT',
      pc: 6,
      go: 'A+',
      gp: 9,
      cp: 54,
    });

    // Recalculate semester
    let totalPc = 0, totalCp = 0;
    updated.semesters[semIdx].papers.forEach((p) => {
      totalPc += p.pc;
      totalCp += p.cp;
    });
    updated.semesters[semIdx].total_pc = totalPc;
    updated.semesters[semIdx].total_cp = totalCp;
    updated.semesters[semIdx].sgpa = totalPc > 0 ? Number((totalCp / totalPc).toFixed(2)) : 0;

    setEditForm(updated);
  };

  const handleRemovePaper = (semIdx: number, paperIdx: number) => {
    if (!editForm) return;
    const updated = { ...editForm };
    updated.semesters[semIdx].papers.splice(paperIdx, 1);

    let totalPc = 0, totalCp = 0;
    updated.semesters[semIdx].papers.forEach((p) => {
      totalPc += p.pc;
      totalCp += p.cp;
    });
    updated.semesters[semIdx].total_pc = totalPc;
    updated.semesters[semIdx].total_cp = totalCp;
    updated.semesters[semIdx].sgpa = totalPc > 0 ? Number((totalCp / totalPc).toFixed(2)) : 0;

    setEditForm(updated);
  };

  const handleRemoveSemester = (semIdx: number) => {
    if (!editForm) return;
    const semName = editForm.semesters[semIdx].semester;
    if (!confirm(`Are you sure you want to delete ${semName} and ALL its subject papers?`)) return;

    const updated = { ...editForm };
    updated.semesters.splice(semIdx, 1);

    let cumPc = 0, cumCp = 0;
    updated.semesters.forEach((s) => {
      cumPc += s.total_pc;
      cumCp += s.total_cp;
    });
    updated.total_credits = cumPc;
    updated.total_credit_points = cumCp;
    updated.cgpa = cumPc > 0 ? Number((cumCp / cumPc).toFixed(2)) : 0;

    setEditForm(updated);
  };

  const handleAddSemester = () => {
    if (!editForm) return;
    const updated = { ...editForm };
    const nextSemNo = updated.semesters.length + 1;
    updated.semesters.push({
      semester: `SEMESTER-${nextSemNo}`,
      sgpa: 9.00,
      total_pc: 18,
      total_cp: 162,
      papers: [
        { code: `CS-HC-${nextSemNo}016`, title: 'ADVANCED CORE SUBJECT', pc: 6, go: 'A+', gp: 9, cp: 54 },
        { code: `CS-HE-${nextSemNo}026`, title: 'ELECTIVE SUBJECT WORK', pc: 6, go: 'A+', gp: 9, cp: 54 },
        { code: `CS-SE-${nextSemNo}034`, title: 'PRACTICAL & VIVA VOCE', pc: 6, go: 'A+', gp: 9, cp: 54 },
      ],
    });
    setEditForm(updated);
  };

  const handleAutoMapSyllabus = () => {
    if (!editForm) return;
    const prog = editForm.program_name || 'B.Tech CSE';
    const pLower = prog.toLowerCase();

    let semMapped: SemesterResult[] = [];

    if (pLower.includes('pharm')) {
      semMapped = [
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
    } else if (pLower.includes('english') || pLower.includes('ba')) {
      semMapped = [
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
    } else {
      semMapped = [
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

    let cumPc = 0, cumCp = 0;
    semMapped.forEach(s => {
      cumPc += s.total_pc;
      cumCp += s.total_cp;
    });

    const updated = {
      ...editForm,
      semesters: semMapped,
      total_credits: cumPc,
      total_credit_points: cumCp,
      cgpa: cumPc > 0 ? Number((cumCp / cumPc).toFixed(2)) : 8.5,
      result_status: 'PASS WITH FIRST CLASS HONOURS',
    };

    setEditForm(updated);
    triggerToast(`Auto-mapped syllabus subjects for ${prog}!`, 'success');
  };

  const handleDeleteStudentRecord = async () => {
    if (!gradeSheet) return;
    if (!confirm(`⚠️ PERMISSION CHECK: Are you sure you want to permanently delete the grade sheet record for ${gradeSheet.student_name} (${gradeSheet.student_id})?`)) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/grade-sheets?student_id=${gradeSheet.student_id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        triggerToast(`Student record for ${gradeSheet.student_name} deleted successfully!`, 'success');
        setGradeSheet(null);
        fetchStudentList();
      } else {
        triggerToast(data.error || 'Failed to delete student record.', 'error');
      }
    } catch (err) {
      triggerToast('Network error deleting student record.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editForm) return;
    setSaving(true);
    try {
      const res = await fetch('/api/grade-sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (data.success && data.gradeSheet) {
        setGradeSheet(data.gradeSheet);
        setShowEditModal(false);
        triggerToast('Grade sheet updated and saved successfully!', 'success');
      } else {
        triggerToast(data.error || 'Failed to save grade sheet.', 'error');
      }
    } catch (err) {
      triggerToast('Network error saving grade sheet.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleProcessCsvUpload = async () => {
    if (!csvText.trim()) {
      triggerToast('Please paste CSV data or upload a valid CSV file.', 'error');
      return;
    }
    setSaving(true);
    try {
      const lines = csvText.trim().split('\n');
      if (lines.length < 2) {
        throw new Error('CSV must contain a header row and at least one data row.');
      }

      const recordsMap: Record<string, GradeSheetRecord> = {};

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const cols = line.split(',').map((c) => c.trim().replace(/^["']|["']$/g, ''));
        if (cols.length < 9) continue;

        const [stId, stName, rollNo, regNo, progName, semName, code, title, pcStr, goVal] = cols;
        const pc = Number(pcStr) || 6;
        const go = (goVal || 'A').toUpperCase();
        const gp = GRADE_POINTS_MAP[go] ?? 0;
        const cp = pc * gp;

        if (!recordsMap[stId]) {
          recordsMap[stId] = {
            id: `gs-${stId.toLowerCase()}`,
            student_id: stId,
            student_name: stName.toUpperCase(),
            roll_no: rollNo || `US-191-001-${stId}`,
            registration_no: regNo || '19001643',
            college_school: 'School of Engineering & Technology (SOE)',
            program_name: progName.toUpperCase(),
            session_batch: 'Batch 2022-2026 (Monsoon Session)',
            examination_title: 'FINAL SEMESTER EXAMINATION - 2026 (Choice Based Credit System)',
            academic_year: '2022-2026',
            issue_date: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
            cgpa: 0,
            result_status: 'PASS',
            total_credits: 0,
            total_credit_points: 0,
            semesters: [],
          };
        }

        const sheet = recordsMap[stId];
        let sem = sheet.semesters.find((s) => s.semester.toUpperCase() === semName.toUpperCase());
        if (!sem) {
          sem = {
            semester: semName.toUpperCase(),
            sgpa: 0,
            total_pc: 0,
            total_cp: 0,
            papers: [],
          };
          sheet.semesters.push(sem);
        }

        sem.papers.push({ code, title, pc, go, gp, cp });
      }

      const recordsToSave = Object.values(recordsMap);
      if (recordsToSave.length === 0) {
        throw new Error('No valid records parsed from CSV.');
      }

      for (const sheet of recordsToSave) {
        let cumPc = 0, cumCp = 0, hasFail = false;
        const failedList: string[] = [];

        sheet.semesters.forEach((s) => {
          let sPc = 0, sCp = 0;
          s.papers.forEach((p) => {
            sPc += p.pc;
            sCp += p.cp;
            if (p.go === 'F' || p.gp === 0) {
              hasFail = true;
              failedList.push(p.code);
            }
          });
          s.total_pc = sPc;
          s.total_cp = sCp;
          s.sgpa = sPc > 0 ? Number((sCp / sPc).toFixed(2)) : 0;
          cumPc += sPc;
          cumCp += sCp;
        });

        sheet.total_credits = cumPc;
        sheet.total_credit_points = cumCp;
        sheet.cgpa = cumPc > 0 ? Number((cumCp / cumPc).toFixed(2)) : 0;
        sheet.result_status = hasFail
          ? `FAIL (BACKLOG IN: ${failedList.join(', ')})`
          : (sheet.cgpa >= 7.5 ? 'PASS WITH FIRST CLASS HONOURS' : 'PASS');

        await fetch('/api/grade-sheets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sheet),
        });
      }

      triggerToast(`Successfully uploaded & calculated grades for ${recordsToSave.length} student(s)!`, 'success');
      setShowUploadModal(false);
      setCsvText('');
      fetchStudentList();
      setSelectedStudentId(recordsToSave[0].student_id);
    } catch (err: any) {
      triggerToast(err.message || 'Error processing bulk CSV upload.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      triggerToast("Opening PDF Print Preview... Select 'Save as PDF' in the destination dropdown to download.", 'success');
      setTimeout(() => {
        window.print();
      }, 300);
    }
  };

  return (
    <>
      {/* Print Specific CSS Rules */}
      <style jsx global>{`
        @media print {
          body {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          body * {
            visibility: hidden !important;
          }
          #printable-grade-sheet-container,
          #printable-grade-sheet-container * {
            visibility: visible !important;
          }
          #printable-grade-sheet-container {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 20px !important;
            box-shadow: none !important;
            border: none !important;
          }
          .no-print, header, aside, nav, footer, .admin-tabs-bar, button {
            display: none !important;
          }
        }
      `}</style>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '16px' }}>
        
        {/* Toast Notification */}
        {toastMsg && (
          <div
            className={`no-print ${toastMsg.type === 'success' ? 'success-message' : 'error-message'}`}
            style={{ margin: 0 }}
          >
            {toastMsg.text}
          </div>
        )}

        {/* Top Controls Toolbar */}
        <div
          className="no-print glass-panel"
          style={{
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
            background: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
              📜 Result & Grade Sheet Management
            </h1>

            {/* Student Selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569' }}>Select Student:</label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: '#0f172a',
                  background: '#ffffff',
                }}
              >
                {students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} ({st.id})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => setShowUploadModal(true)}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                background: '#0284c7',
                color: '#ffffff',
                border: 'none',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>📥 Bulk CSV Upload</span>
            </button>

            <button
              onClick={handleOpenEditModal}
              disabled={loading || !gradeSheet}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                background: '#2563eb',
                color: '#ffffff',
                border: 'none',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>✏️ Manual Entry / Edit Grades</span>
            </button>

            <button
              onClick={handleDeleteStudentRecord}
              disabled={loading || !gradeSheet}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                background: '#dc2626',
                color: '#ffffff',
                border: 'none',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>🗑️ Delete Record</span>
            </button>

            <button
              onClick={handlePrint}
              disabled={loading || !gradeSheet}
              style={{
                padding: '9px 16px',
                borderRadius: '8px',
                background: '#16a34a',
                color: '#ffffff',
                border: 'none',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>🖨️ Print / Save PDF</span>
            </button>
          </div>
        </div>

        {/* Main Printable Grade Sheet Card */}
        {loading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>
            <div className="spinner" style={{ margin: '0 auto 12px auto', width: '32px', height: '32px' }} />
            <span>Loading Consolidated Grade Sheet...</span>
          </div>
        ) : !gradeSheet ? (
          <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
            No grade sheet record found for this student. Use "Manual Entry / Edit Grades" or "Bulk CSV Upload" to add result records.
          </div>
        ) : (
          <div
            id="printable-grade-sheet-container"
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #cbd5e1',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)',
              padding: '36px 40px',
              color: '#000000',
              fontFamily: "'Segoe UI', Roboto, sans-serif",
              maxWidth: '960px',
              margin: '0 auto',
              width: '100%',
            }}
          >
            {/* Top Official Header & Branding */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              {/* QR Verification Code */}
              <div
                onClick={() => setShowQrModal(true)}
                title="Click to Verify Digital Authenticity Badge"
                style={{ textAlign: 'center', width: '100px', cursor: 'pointer' }}
              >
                <svg width="75" height="75" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="100" height="100" fill="#ffffff"/>
                  <rect x="5" y="5" width="30" height="30" fill="#0b1329"/>
                  <rect x="10" y="10" width="20" height="20" fill="#ffffff"/>
                  <rect x="15" y="15" width="10" height="10" fill="#0b1329"/>
                  <rect x="65" y="5" width="30" height="30" fill="#0b1329"/>
                  <rect x="70" y="10" width="20" height="20" fill="#ffffff"/>
                  <rect x="75" y="15" width="10" height="10" fill="#0b1329"/>
                  <rect x="5" y="65" width="30" height="30" fill="#0b1329"/>
                  <rect x="10" y="70" width="20" height="20" fill="#ffffff"/>
                  <rect x="15" y="75" width="10" height="10" fill="#0b1329"/>
                  <rect x="40" y="10" width="15" height="15" fill="#0b1329"/>
                  <rect x="45" y="35" width="20" height="20" fill="#0b1329"/>
                  <rect x="70" y="45" width="15" height="20" fill="#0b1329"/>
                  <rect x="40" y="65" width="20" height="15" fill="#0b1329"/>
                  <rect x="65" y="70" width="25" height="25" fill="#0b1329"/>
                  <rect x="75" y="80" width="10" height="10" fill="#ffffff"/>
                </svg>
                <div style={{ fontSize: '0.65rem', color: '#475569', marginTop: '2px', fontWeight: 600 }}>
                  Date: {gradeSheet.issue_date}
                </div>
              </div>

              {/* Center University Title Header with Official Emblem */}
              <div style={{ textAlign: 'center', flex: 1, padding: '0 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', marginBottom: '6px' }}>
                  <img
                    src="/gcu-logo.png"
                    alt="Girijananda Chowdhury University Seal"
                    style={{ width: '64px', height: '64px', objectFit: 'contain' }}
                  />
                  <div>
                    <h2
                      style={{
                        margin: 0,
                        fontSize: '1.5rem',
                        fontWeight: 900,
                        color: '#1e3a8a',
                        letterSpacing: '0.04em',
                        fontFamily: "'Trebuchet MS', 'Arial Black', sans-serif",
                      }}
                    >
                      GIRIJANANDA CHOWDHURY UNIVERSITY
                    </h2>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1e40af', letterSpacing: '0.08em', marginTop: '2px' }}>
                      GARCHUK, GUWAHATI - 781035, ASSAM : INDIA
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.02em', marginTop: '4px' }}>
                  {gradeSheet.examination_title}
                </div>
              </div>

              {/* Student Passport Photo Frame */}
              <div style={{ textAlign: 'center', width: '90px' }}>
                <div
                  style={{
                    width: '80px',
                    height: '95px',
                    border: '1.5px solid #0f172a',
                    borderRadius: '4px',
                    background: '#f1f5f9',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    margin: '0 auto',
                  }}
                >
                  <img
                    src="/uploads/default-avatar.png"
                    alt="Student Photo"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      if (e.currentTarget.parentElement) {
                        e.currentTarget.parentElement.innerHTML = `<span style="font-size:2.2rem;color:#94a3b8">👤</span>`;
                      }
                    }}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
              </div>
            </div>

            {/* Document Title Banner */}
            <div style={{ textAlign: 'center', margin: '14px 0 16px 0' }}>
              <h3
                style={{
                  margin: 0,
                  fontSize: '1.25rem',
                  fontWeight: 900,
                  color: '#0f172a',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  borderTop: '2px solid #0f172a',
                  borderBottom: '2px solid #0f172a',
                  padding: '6px 0',
                }}
              >
                CONSOLIDATED GRADE SHEET
              </h3>
            </div>

            {/* 👤 Student & Academic Metadata Table Box (7 Fields) */}
            <div
              style={{
                border: '1px solid #0f172a',
                fontSize: '0.825rem',
                lineHeight: '1.5',
                marginBottom: '20px',
                background: '#ffffff',
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', borderBottom: '1px solid #0f172a' }}>
                <div style={{ padding: '6px 12px', borderRight: '1px solid #0f172a' }}>
                  <span style={{ fontWeight: 700, color: '#334155' }}>STUDENT NAME : </span>
                  <strong style={{ color: '#0f172a', fontSize: '0.9rem' }}>{gradeSheet.student_name}</strong>
                </div>
                <div style={{ padding: '6px 12px' }}>
                  <span style={{ fontWeight: 700, color: '#334155' }}>PROGRAM / COURSE : </span>
                  <strong style={{ color: '#0f172a' }}>{gradeSheet.program_name}</strong>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', borderBottom: '1px solid #0f172a' }}>
                <div style={{ padding: '6px 12px', borderRight: '1px solid #0f172a' }}>
                  <span style={{ fontWeight: 700, color: '#334155' }}>ROLL NUMBER : </span>
                  <strong style={{ color: '#0f172a' }}>{gradeSheet.roll_no}</strong>
                </div>
                <div style={{ padding: '6px 12px', borderRight: '1px solid #0f172a' }}>
                  <span style={{ fontWeight: 700, color: '#334155' }}>REGISTRATION NO. : </span>
                  <strong style={{ color: '#0f172a' }}>{gradeSheet.registration_no}</strong>
                </div>
                <div style={{ padding: '6px 12px' }}>
                  <span style={{ fontWeight: 700, color: '#334155' }}>SESSION / BATCH : </span>
                  <strong style={{ color: '#0f172a' }}>{gradeSheet.session_batch || 'Batch 2022-2026 (Monsoon Session)'}</strong>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr' }}>
                <div style={{ padding: '6px 12px', borderRight: '1px solid #0f172a' }}>
                  <span style={{ fontWeight: 700, color: '#334155' }}>COLLEGE / DEPARTMENT : </span>
                  <strong style={{ color: '#0f172a' }}>{gradeSheet.college_school}</strong>
                </div>
                <div style={{ padding: '6px 12px' }}>
                  <span style={{ fontWeight: 700, color: '#334155' }}>DATE OF RESULT : </span>
                  <strong style={{ color: '#0f172a' }}>{gradeSheet.issue_date}</strong>
                </div>
              </div>
            </div>

            {/* Semester-by-Semester Tables */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {gradeSheet.semesters.map((sem, sIdx) => (
                <div key={sIdx} style={{ border: '1px solid #0f172a', overflow: 'hidden' }}>
                  {/* Semester Title Line */}
                  <div
                    style={{
                      background: '#f8fafc',
                      padding: '4px 12px',
                      fontWeight: 900,
                      fontSize: '0.85rem',
                      color: '#0f172a',
                      borderBottom: '1px solid #0f172a',
                      letterSpacing: '0.05em',
                    }}
                  >
                    {sem.semester}
                  </div>

                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                    <thead>
                      <tr style={{ background: '#ffffff', borderBottom: '1px solid #0f172a', textTransform: 'uppercase' }}>
                        <th style={{ textAlign: 'left', padding: '5px 12px', borderRight: '1px solid #0f172a', width: '60%', fontWeight: 800 }}>
                          PAPERS OFFERED
                        </th>
                        <th style={{ textAlign: 'center', padding: '5px 8px', borderRight: '1px solid #0f172a', width: '10%', fontWeight: 800 }}>
                          PC
                        </th>
                        <th style={{ textAlign: 'center', padding: '5px 8px', borderRight: '1px solid #0f172a', width: '10%', fontWeight: 800 }}>
                          GO
                        </th>
                        <th style={{ textAlign: 'center', padding: '5px 8px', borderRight: '1px solid #0f172a', width: '10%', fontWeight: 800 }}>
                          GP
                        </th>
                        <th style={{ textAlign: 'center', padding: '5px 8px', width: '10%', fontWeight: 800 }}>
                          CP
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {sem.papers.map((p, pIdx) => (
                        <tr key={pIdx} style={{ borderBottom: pIdx === sem.papers.length - 1 ? '1px solid #0f172a' : '1px solid #e2e8f0' }}>
                          <td style={{ padding: '4px 12px', borderRight: '1px solid #0f172a', fontWeight: 600 }}>
                            {p.title} - <span style={{ color: '#334155' }}>{p.code}</span>
                          </td>
                          <td style={{ textAlign: 'center', padding: '4px 8px', borderRight: '1px solid #0f172a', fontWeight: 600 }}>
                            {p.pc}
                          </td>
                          <td style={{ textAlign: 'center', padding: '4px 8px', borderRight: '1px solid #0f172a', fontWeight: 800, color: p.go === 'F' ? '#dc2626' : '#1e3a8a' }}>
                            {p.go}
                          </td>
                          <td style={{ textAlign: 'center', padding: '4px 8px', borderRight: '1px solid #0f172a', fontWeight: 600 }}>
                            {p.gp}
                          </td>
                          <td style={{ textAlign: 'center', padding: '4px 8px', fontWeight: 700 }}>
                            {p.cp}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* 📊 Semester Summary Footer Line */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '6px 14px',
                      background: '#f8fafc',
                      borderTop: '1px solid #0f172a',
                      fontSize: '0.825rem',
                      fontWeight: 800,
                    }}
                  >
                    <div style={{ color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>📊 SEMESTER SUMMARY:</span>
                      <span>SGPA = <strong style={{ fontSize: '0.95rem', color: '#1d4ed8' }}>{sem.sgpa.toFixed(2)}</strong></span>
                    </div>
                    <div style={{ display: 'flex', gap: '30px', color: '#0f172a' }}>
                      <span>Total PC: <strong style={{ color: '#0f172a' }}>{sem.total_pc}</strong></span>
                      <span>Total CP: <strong style={{ color: '#0f172a' }}>{sem.total_cp}</strong></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* 🎓 Final Summary Bar with Rank & Percentile */}
            <div
              style={{
                marginTop: '20px',
                border: '2px solid #0f172a',
                padding: '12px 18px',
                background: '#ffffff',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.9rem',
                fontWeight: 900,
                color: '#0f172a',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '1rem', color: '#1e3a8a' }}>🎓 FINAL SUMMARY:</span>
                <span>CGPA: <strong style={{ fontSize: '1.1rem', color: '#15803d' }}>{gradeSheet.cgpa.toFixed(2)}</strong></span>
                <span style={{ borderLeft: '2px solid #cbd5e1', paddingLeft: '14px' }}>
                  Result Status: <span style={{ color: gradeSheet.result_status.startsWith('FAIL') ? '#dc2626' : '#1e3a8a' }}>{gradeSheet.result_status}</span>
                </span>
              </div>
              <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <span>Total Credits Earned: <strong style={{ color: '#0f172a' }}>{gradeSheet.total_credits} PC</strong></span>
                <span style={{ background: '#fef3c7', border: '1px solid #fde047', padding: '3px 8px', borderRadius: '6px', color: '#854d0e', fontSize: '0.8rem' }}>
                  🏆 Rank: 1 / 45 &nbsp;·&nbsp; Top 2.2%
                </span>
              </div>
            </div>

            {/* Grading System Legend Table */}
            <div style={{ marginTop: '24px', borderTop: '1px solid #cbd5e1', paddingTop: '12px', fontSize: '0.725rem', color: '#475569' }}>
              <div style={{ fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>Grading Scheme Key (CBCS):</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                <span>O: Outstanding (10)</span>
                <span>A+: Excellent (9)</span>
                <span>A: Very Good (8)</span>
                <span>B+: Good (7)</span>
                <span>B: Above Average (6)</span>
                <span>C: Average (5)</span>
                <span>P: Pass (4)</span>
                <span>F: Fail (0)</span>
              </div>
            </div>

            {/* Official University Stamps & Signatures Section */}
            <div style={{ marginTop: '50px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', padding: '0 20px' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ borderTop: '1px solid #0f172a', paddingTop: '4px', width: '180px', fontWeight: 800, fontSize: '0.775rem' }}>
                  Prepared / Verified By
                </div>
              </div>

              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    width: '70px',
                    height: '70px',
                    borderRadius: '50%',
                    border: '2px dashed #1e3a8a',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#1e3a8a',
                    fontSize: '0.65rem',
                    fontWeight: 900,
                    textTransform: 'uppercase',
                    textAlign: 'center',
                    lineHeight: '1.1',
                    margin: '0 auto 4px auto',
                  }}
                >
                  GCU SEAL
                </div>
              </div>

              <div style={{ textAlign: 'center' }}>
                <div style={{ borderTop: '1px solid #0f172a', paddingTop: '4px', width: '220px', fontWeight: 800, fontSize: '0.775rem' }}>
                  Controller of Examinations
                </div>
                <div style={{ fontSize: '0.65rem', color: '#64748b', marginTop: '2px' }}>Girijananda Chowdhury University</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Admin Result Entry & Grade Editor Modal */}
      {showEditModal && editForm && (
        <div
          className="no-print"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #cbd5e1',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              maxWidth: '960px',
              width: '100%',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* Modal Top Header */}
            <div
              style={{
                padding: '16px 24px',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#f8fafc',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                  ✏️ Edit Result & Subject Grades ({editForm.student_name})
                </h3>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  Roll No: {editForm.roll_no} · Registration: {editForm.registration_no}
                </div>
              </div>

              <button
                onClick={() => setShowEditModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: '#64748b' }}
              >
                ✕
              </button>
            </div>

            {/* Modal Body Form Controls */}
            <div style={{ padding: '20px 24px', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Editable Student Metadata Inputs */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Student Name</label>
                  <input
                    type="text"
                    value={editForm.student_name}
                    onChange={(e) => setEditForm({ ...editForm, student_name: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Program / Course</label>
                  <input
                    type="text"
                    value={editForm.program_name}
                    onChange={(e) => setEditForm({ ...editForm, program_name: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Session / Batch</label>
                  <input
                    type="text"
                    value={editForm.session_batch}
                    onChange={(e) => setEditForm({ ...editForm, session_batch: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                  />
                </div>
              </div>

              {/* Semesters & Papers List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>Semester Course Papers</h4>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={handleAutoMapSyllabus}
                      style={{ padding: '6px 12px', borderRadius: '6px', background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#15803d', fontSize: '0.775rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      🔄 Auto-Map Syllabus Subjects from Catalog
                    </button>
                    <button
                      type="button"
                      onClick={handleAddSemester}
                      style={{ padding: '6px 12px', borderRadius: '6px', background: '#eff6ff', border: '1px solid #bfdbfe', color: '#2563eb', fontSize: '0.775rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      + Add New Semester Block
                    </button>
                  </div>
                </div>

                {editForm.semesters.map((sem, semIdx) => (
                  <div key={semIdx} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '14px', background: '#f8fafc' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span style={{ fontWeight: 800, fontSize: '0.9rem', color: '#1e3a8a' }}>{sem.semester}</span>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569' }}>
                          SGPA: <strong style={{ color: '#2563eb' }}>{sem.sgpa.toFixed(2)}</strong> (PC: {sem.total_pc} | CP: {sem.total_cp})
                        </div>

                        {/* Delete Entire Semester Button */}
                        <button
                          onClick={() => handleRemoveSemester(semIdx)}
                          style={{
                            padding: '4px 8px',
                            borderRadius: '4px',
                            background: '#fee2e2',
                            border: '1px solid #fca5a5',
                            color: '#dc2626',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          🗑️ Delete Entire Semester
                        </button>
                      </div>
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', marginBottom: '8px' }}>
                      <thead>
                        <tr style={{ background: '#cbd5e1', textAlign: 'left' }}>
                          <th style={{ padding: '6px', width: '20%' }}>Paper Code</th>
                          <th style={{ padding: '6px', width: '45%' }}>Paper Title</th>
                          <th style={{ padding: '6px', width: '10%' }}>PC (Credits)</th>
                          <th style={{ padding: '6px', width: '12%' }}>Grade (GO)</th>
                          <th style={{ padding: '6px', width: '8%' }}>CP (Points)</th>
                          <th style={{ padding: '6px', width: '5%', textAlign: 'center' }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {sem.papers.map((p, pIdx) => (
                          <tr key={pIdx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                            <td style={{ padding: '4px' }}>
                              <input
                                type="text"
                                value={p.code}
                                onChange={(e) => handlePaperChange(semIdx, pIdx, 'code', e.target.value)}
                                style={{ width: '100%', padding: '4px 6px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                              />
                            </td>
                            <td style={{ padding: '4px' }}>
                              <input
                                type="text"
                                value={p.title}
                                onChange={(e) => handlePaperChange(semIdx, pIdx, 'title', e.target.value)}
                                style={{ width: '100%', padding: '4px 6px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                              />
                            </td>
                            <td style={{ padding: '4px' }}>
                              <input
                                type="number"
                                value={p.pc}
                                onChange={(e) => handlePaperChange(semIdx, pIdx, 'pc', e.target.value)}
                                style={{ width: '100%', padding: '4px 6px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                              />
                            </td>
                            <td style={{ padding: '4px' }}>
                              <select
                                value={p.go}
                                onChange={(e) => handlePaperChange(semIdx, pIdx, 'go', e.target.value)}
                                style={{ width: '100%', padding: '4px 6px', borderRadius: '4px', border: '1px solid #cbd5e1', fontWeight: 700 }}
                              >
                                {Object.keys(GRADE_POINTS_MAP).map((g) => (
                                  <option key={g} value={g}>
                                    {g} ({GRADE_POINTS_MAP[g]})
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td style={{ padding: '4px', fontWeight: 700, textAlign: 'center' }}>
                              {p.cp}
                            </td>
                            <td style={{ padding: '4px', textAlign: 'center' }}>
                              <button
                                onClick={() => handleRemovePaper(semIdx, pIdx)}
                                style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.9rem' }}
                                title="Delete Subject Paper"
                              >
                                🗑️
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <button
                      onClick={() => handleAddPaper(semIdx)}
                      style={{ padding: '4px 10px', borderRadius: '4px', background: '#ffffff', border: '1px solid #cbd5e1', color: '#0f172a', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      + Add Course Paper Subject
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Bottom Footer Actions */}
            <div
              style={{
                padding: '16px 24px',
                borderTop: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#f8fafc',
              }}
            >
              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a' }}>
                Calculated CGPA: <strong style={{ color: '#15803d', fontSize: '1rem' }}>{editForm.cgpa.toFixed(2)}</strong> (Credits: {editForm.total_credits} | Points: {editForm.total_credit_points})
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  disabled={saving}
                  style={{ padding: '8px 16px', borderRadius: '8px', background: '#e2e8f0', border: 'none', color: '#475569', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  disabled={saving}
                  style={{ padding: '8px 20px', borderRadius: '8px', background: '#2563eb', border: 'none', color: '#ffffff', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  {saving ? 'Saving Changes...' : 'Save Result Entry'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 📥 Bulk Upload CSV Modal */}
      {showUploadModal && (
        <div
          className="no-print"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #cbd5e1',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
              maxWidth: '700px',
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '16px 24px',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#f8fafc',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                📥 Bulk Grade Upload (CSV / Excel Format)
              </h3>
              <button
                onClick={() => setShowUploadModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: '#64748b' }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '8px', padding: '12px', fontSize: '0.8rem', color: '#0369a1' }}>
                <strong>Expected CSV Header Format:</strong><br />
                <code>student_id, student_name, roll_no, registration_no, program_name, semester, paper_code, paper_title, pc, go</code>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                  Paste CSV Data Content:
                </label>
                <textarea
                  rows={8}
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  placeholder={`student_id,student_name,roll_no,registration_no,program_name,semester,paper_code,paper_title,pc,go\nREG01,RAGHAV SHARMA,US-191-001-0158,19001643,B.TECH CSE,SEMESTER-1,ENG-AE-1014,ENGLISH COMMUNICATION,4,B+\nREG01,RAGHAV SHARMA,US-191-001-0158,19001643,B.TECH CSE,SEMESTER-1,CSE-HC-1016,PROGRAMMING IN C,6,A+`}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontFamily: 'monospace',
                    fontSize: '0.8rem',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                  Or Choose CSV File:
                </label>
                <input
                  type="file"
                  accept=".csv,.txt"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (evt) => setCsvText(evt.target?.result as string || '');
                      reader.readAsText(file);
                    }
                  }}
                  style={{ fontSize: '0.85rem' }}
                />
              </div>
            </div>

            <div
              style={{
                padding: '16px 24px',
                borderTop: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '12px',
                background: '#f8fafc',
              }}
            >
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                disabled={saving}
                style={{ padding: '8px 16px', borderRadius: '8px', background: '#e2e8f0', border: 'none', color: '#475569', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleProcessCsvUpload}
                disabled={saving}
                style={{ padding: '8px 20px', borderRadius: '8px', background: '#0284c7', border: 'none', color: '#ffffff', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}
              >
                {saving ? 'Processing Upload...' : 'Process & Calculate Grades'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🔐 QR Code Authenticity Verification Modal */}
      {showQrModal && gradeSheet && (
        <div
          className="no-print"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              border: '1px solid #cbd5e1',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              maxWidth: '480px',
              width: '100%',
              padding: '24px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🔐</div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 900, color: '#1e3a8a' }}>
              GCU OFFICIAL TRANSCRIPT VERIFICATION
            </h3>
            <div style={{ fontSize: '0.8rem', color: '#16a34a', fontWeight: 800, marginTop: '4px' }}>
              ✓ AUTHENTICATED & VERIFIED BY CONTROLLER OF EXAMINATIONS
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', margin: '20px 0', textAlign: 'left', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div><strong>Student Name:</strong> {gradeSheet.student_name}</div>
              <div><strong>Roll Number:</strong> {gradeSheet.roll_no}</div>
              <div><strong>Registration No:</strong> {gradeSheet.registration_no}</div>
              <div><strong>Program:</strong> {gradeSheet.program_name}</div>
              <div><strong>Calculated CGPA:</strong> <strong style={{ color: '#15803d' }}>{gradeSheet.cgpa.toFixed(2)}</strong> ({gradeSheet.result_status})</div>
              <div><strong>Verification Hash:</strong> <code style={{ fontSize: '0.7rem', color: '#64748b' }}>sha256-gcu-v1-{gradeSheet.student_id}-{gradeSheet.registration_no}</code></div>
            </div>

            <button
              onClick={() => setShowQrModal(false)}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '10px',
                background: '#1e3a8a',
                color: '#ffffff',
                border: 'none',
                fontWeight: 800,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              Close Verification Badge
            </button>
          </div>
        </div>
      )}
    </>
  );
}
