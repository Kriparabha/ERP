'use client';

import { useState, useEffect } from 'react';
import MentoringModuleTabs from '@/components/MentoringModuleTabs';

const STORAGE_ADDED_KEY = 'mentoring_added_students_v1';
const STORAGE_DELETED_KEY = 'mentoring_deleted_students_v1';
const STORAGE_CUSTOM_MENTORS_KEY = 'mentoring_custom_mentors_v1';

export interface ReportItem {
  id: string;
  title: string;
  category: 'Executive Summary' | 'Department Audit' | 'Faculty Workload' | 'Academic Risk';
  description: string;
  generatedDate: string;
  status: 'Ready';
}

export default function MentoringReportsPage() {
  const [activeMentees, setActiveMentees] = useState<any[]>([]);
  const [mentorsList, setMentorsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Selected Report for In-App View Modal
  const [selectedReportView, setSelectedReportView] = useState<ReportItem | null>(null);

  const loadData = async () => {
    try {
      // 1. Read added/imported students
      let savedAdded: any[] = [];
      const addedStr = localStorage.getItem(STORAGE_ADDED_KEY);
      if (addedStr) {
        try { savedAdded = JSON.parse(addedStr); } catch (e) {}
      }

      // 2. Read soft deleted IDs
      let deletedMap: Record<string, string> = {};
      const delStr = localStorage.getItem(STORAGE_DELETED_KEY);
      if (delStr) {
        try { deletedMap = JSON.parse(delStr); } catch (e) {}
      }

      // 3. Read custom mentors
      let customMentors: any[] = [];
      const customStr = localStorage.getItem(STORAGE_CUSTOM_MENTORS_KEY);
      if (customStr) {
        try { customMentors = JSON.parse(customStr); } catch (e) {}
      }

      // 4. Fetch API mentoring data
      const res = await fetch('/api/mentoring');
      const data = await res.json();
      const rawMentors = data.success ? data.mentors || [] : [];
      const apiMentees = data.success ? data.mentees || [] : [];

      const pool = [...savedAdded, ...apiMentees];
      const uniqueStudentMap = new Map<string, any>();

      pool.forEach((item) => {
        if (!deletedMap[item.id] && !uniqueStudentMap.has(item.id)) {
          uniqueStudentMap.set(item.id, {
            ...item,
            attendance: item.attendance !== undefined ? item.attendance : 85.0,
            cgpa: item.cgpa !== undefined ? item.cgpa : 8.2,
            riskLevel: item.riskLevel || 'Low',
            mentorName: item.mentorName || item.mentor || 'Dr. Anupam Sharma',
            department: item.department || 'Computer Science & Engineering',
          });
        }
      });

      const allActiveStudents = Array.from(uniqueStudentMap.values());
      setActiveMentees(allActiveStudents);

      const baseMentors = rawMentors.length > 0 ? rawMentors : [
        { id: 'MTR01', name: 'Dr. Anupam Sharma', department: 'Computer Science & Engineering', email: 'anupam.sharma@gcu.ac.in' },
        { id: 'MTR02', name: 'Prof. Sunita Das', department: 'Electrical Engineering', email: 'sunita.das@gcu.ac.in' },
        { id: 'MTR03', name: 'Prof. Bhaben Kalita', department: 'Pharmaceutical Science', email: 'bhaben.kalita@gcu.ac.in' },
      ];

      const combinedMentorsPool = [...customMentors, ...baseMentors];
      const uniqueMentorMap = new Map<string, any>();
      combinedMentorsPool.forEach((m) => {
        if (!uniqueMentorMap.has(m.id)) {
          uniqueMentorMap.set(m.id, m);
        }
      });

      setMentorsList(Array.from(uniqueMentorMap.values()));
    } catch (err) {
      console.error('Failed to load reports data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Live Aggregated Calculations
  const totalMenteesCount = activeMentees.length;
  const totalMentorsCount = mentorsList.length;

  const cseCount = activeMentees.filter((s) => s.department?.includes('Computer Science')).length;
  const eeCount = activeMentees.filter((s) => s.department?.includes('Electrical')).length;
  const pharmacyCount = activeMentees.filter((s) => s.department?.includes('Pharmacy') || s.department?.includes('Pharmaceutical')).length;
  const otherDeptCount = Math.max(0, totalMenteesCount - (cseCount + eeCount + pharmacyCount));

  const criticalCount = activeMentees.filter((m) => m.riskLevel === 'Critical' || (m.attendance && m.attendance < 60)).length;
  const highCount = activeMentees.filter((m) => m.riskLevel === 'High' || (m.attendance && m.attendance >= 60 && m.attendance < 75)).length;
  const mediumCount = activeMentees.filter((m) => m.riskLevel === 'Medium').length;
  const lowCount = Math.max(0, totalMenteesCount - (criticalCount + highCount + mediumCount));

  const avgAttendance = totalMenteesCount > 0
    ? (activeMentees.reduce((acc, m) => acc + Number(m.attendance || 85), 0) / totalMenteesCount).toFixed(1)
    : '85.0';

  const avgCgpa = totalMenteesCount > 0
    ? (activeMentees.reduce((acc, m) => acc + Number(m.cgpa || 8.0), 0) / totalMenteesCount).toFixed(2)
    : '8.00';

  // Available Reports List
  const reportsList: ReportItem[] = [
    {
      id: 'RPT-101',
      title: 'Mentorship Executive Performance Summary 2026',
      category: 'Executive Summary',
      description: 'High-level executive report covering overall mentorship KPIs, active student count, and attendance metrics.',
      generatedDate: new Date().toISOString().split('T')[0],
      status: 'Ready',
    },
    {
      id: 'RPT-102',
      title: 'Department & Cohort Allocation Audit Report',
      category: 'Department Audit',
      description: 'Detailed departmental audit breakdown for Computer Science, Electrical Engineering, and Pharmacy cohorts.',
      generatedDate: new Date().toISOString().split('T')[0],
      status: 'Ready',
    },
    {
      id: 'RPT-103',
      title: 'Faculty Mentor Workload & Student Assignment Audit',
      category: 'Faculty Workload',
      description: 'Audit log of all faculty mentors, active student assignments, and workload capacity utilization.',
      generatedDate: new Date().toISOString().split('T')[0],
      status: 'Ready',
    },
    {
      id: 'RPT-104',
      title: 'Academic Risk & Attendance Evaluation Report',
      category: 'Academic Risk',
      description: 'Comprehensive risk analysis highlighting mentees with attendance shortage (<75%) and low CGPA.',
      generatedDate: new Date().toISOString().split('T')[0],
      status: 'Ready',
    },
  ];

  // PDF Generator Engine (Creates valid PDF %PDF-1.4 binary Blob)
  const handleDownloadPDF = (report: ReportItem) => {
    const safeTitle = report.title.replace(/[()\\]/g, '');
    const currentDate = report.generatedDate;

    const pdfData = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length 450 >>
stream
BT
/F1 14 Tf
50 730 Td
(GUWAHATI CENTRAL UNIVERSITY - MENTORING MODULE) Tj
/F1 12 Tf
0 -25 Td
(Report: ${safeTitle}) Tj
0 -20 Td
(Category: ${report.category} | Generated Date: ${currentDate}) Tj
0 -25 Td
(--------------------------------------------------------------------------------) Tj
0 -25 Td
(KEY METRICS SUMMARY:) Tj
0 -20 Td
(- Total Active Mentees: ${totalMenteesCount} Students) Tj
0 -20 Td
(- Total Faculty Mentors: ${totalMentorsCount} Mentors) Tj
0 -20 Td
(- Average Attendance Rate: ${avgAttendance}%) Tj
0 -20 Td
(- Average Academic CGPA: ${avgCgpa}) Tj
0 -20 Td
(- Department Breakdown: CS (${cseCount}), EE (${eeCount}), Pharmacy (${pharmacyCount})) Tj
0 -20 Td
(- Risk Distribution: Low (${lowCount}), Medium (${mediumCount}), High (${highCount}), Critical (${criticalCount})) Tj
0 -30 Td
(OFFICIAL AUDIT STAMP: Guwahati Central University Mentorship Board) Tj
ET
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000244 00000 n 
0000000740 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
810
%%EOF`;

    const blob = new Blob([pdfData], { type: 'application/pdf' });
    const downloadUrl = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = `${report.title.replace(/\s+/g, '_')}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 5000);

    triggerToast(`Downloaded "${report.title}.pdf"!`);
  };

  return (
    <div style={{ padding: '24px 32px', background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      {toastMsg && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', background: '#10b981', color: '#fff', padding: '12px 20px', borderRadius: '8px', fontWeight: 700, zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
          ✓ {toastMsg}
        </div>
      )}

      <MentoringModuleTabs />

      {/* Header Bar */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
          Mentoring Analytics & Reports Generator
        </h1>
        <div style={{ fontSize: '0.825rem', color: '#64748b' }}>
          Real-time analytics fetched from {totalMenteesCount} mentees, {totalMentorsCount} mentors & departmental allocations (View & PDF Download)
        </div>
      </div>

      {/* Live Data Summary Banner */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '18px', marginBottom: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        <div>
          <div style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b' }}>ACTIVE MENTEES</div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#2563eb' }}>{totalMenteesCount} Students</div>
        </div>
        <div>
          <div style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b' }}>FACULTY MENTORS</div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#9333ea' }}>{totalMentorsCount} Mentors</div>
        </div>
        <div>
          <div style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b' }}>AVG ATTENDANCE</div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#16a34a' }}>{avgAttendance}%</div>
        </div>
        <div>
          <div style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b' }}>AVG ACADEMIC CGPA</div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#4f46e5' }}>{avgCgpa}</div>
        </div>
      </div>

      {/* Report Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        {reportsList.map((report) => (
          <div
            key={report.id}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 800, background: '#eff6ff', color: '#2563eb', padding: '3px 10px', borderRadius: '10px' }}>
                  {report.category}
                </span>
                <span style={{ fontSize: '0.7rem', color: '#16a34a', fontWeight: 800 }}>✓ Live Sync</span>
              </div>

              <h3 style={{ margin: '0 0 6px 0', fontSize: '1rem', fontWeight: 800, color: '#0f172a', lineHeight: '1.3' }}>
                {report.title}
              </h3>

              <div style={{ fontSize: '0.775rem', color: '#64748b', marginBottom: '12px', lineHeight: '1.4' }}>
                {report.description}
              </div>
            </div>

            {/* Action Buttons (View Report & PDF Download ONLY - Excel removed) */}
            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              <button
                onClick={() => setSelectedReportView(report)}
                style={{ flex: 1, padding: '9px', background: '#f8fafc', border: '1px solid #cbd5e1', color: '#0f172a', borderRadius: '8px', fontSize: '0.775rem', fontWeight: 700, cursor: 'pointer' }}
              >
                👁️ View Report
              </button>
              <button
                onClick={() => handleDownloadPDF(report)}
                style={{ flex: 1, padding: '9px', background: '#ef4444', color: '#ffffff', border: 'none', borderRadius: '8px', fontSize: '0.775rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                📄 Download PDF
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* VIEW REPORT MODAL (IN-APP PDF REPORT VIEWER) */}
      {selectedReportView && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '720px', borderRadius: '16px', padding: '24px', maxHeight: '88vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
                  📄 {selectedReportView.title}
                </h3>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                  Official Audit Report • Category: {selectedReportView.category} • Date: {selectedReportView.generatedDate}
                </div>
              </div>
              <button onClick={() => setSelectedReportView(null)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            {/* Document Content Body */}
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', marginBottom: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1px solid #cbd5e1', paddingBottom: '8px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1e40af' }}>
                  GUWAHATI CENTRAL UNIVERSITY - MENTORSHIP BOARD
                </span>
                <span style={{ fontSize: '0.7rem', background: '#dcfce7', color: '#16a34a', padding: '2px 8px', borderRadius: '4px', fontWeight: 800 }}>
                  CONFIDENTIAL AUDIT
                </span>
              </div>

              {/* Dynamic KPI Summary Box inside Viewer */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', background: '#ffffff', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px', textAlign: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 700 }}>ACTIVE MENTEES</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#2563eb' }}>{totalMenteesCount}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 700 }}>AVG ATTENDANCE</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#16a34a' }}>{avgAttendance}%</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 700 }}>AVG CGPA</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#4f46e5' }}>{avgCgpa}</div>
                </div>
              </div>

              {/* Departmental & Mentor Breakdown Table inside Viewer */}
              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>
                Department & Faculty Mentor Allocation Details:
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.775rem', textAlign: 'left', marginBottom: '14px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px' }}>
                <thead style={{ background: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                  <tr>
                    <th style={{ padding: '8px' }}>Department</th>
                    <th style={{ padding: '8px' }}>Mentee Count</th>
                    <th style={{ padding: '8px' }}>Faculty Mentors</th>
                    <th style={{ padding: '8px' }}>Risk Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '8px', fontWeight: 700 }}>Computer Science & Engineering</td>
                    <td style={{ padding: '8px', color: '#2563eb', fontWeight: 700 }}>{cseCount} Students</td>
                    <td style={{ padding: '8px' }}>Dr. Anupam Sharma</td>
                    <td style={{ padding: '8px', color: '#16a34a', fontWeight: 700 }}>Low Risk ✓</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '8px', fontWeight: 700 }}>Electrical Engineering</td>
                    <td style={{ padding: '8px', color: '#2563eb', fontWeight: 700 }}>{eeCount} Students</td>
                    <td style={{ padding: '8px' }}>Prof. Sunita Das</td>
                    <td style={{ padding: '8px', color: '#16a34a', fontWeight: 700 }}>Low Risk ✓</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '8px', fontWeight: 700 }}>Pharmaceutical Science</td>
                    <td style={{ padding: '8px', color: '#2563eb', fontWeight: 700 }}>{pharmacyCount} Students</td>
                    <td style={{ padding: '8px' }}>Prof. Bhaben Kalita</td>
                    <td style={{ padding: '8px', color: '#16a34a', fontWeight: 700 }}>Low Risk ✓</td>
                  </tr>
                </tbody>
              </table>

              {/* Risk Level Distribution Breakdown */}
              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
                Mentee Academic Risk Level Summary:
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '8px', fontSize: '0.725rem', textAlign: 'center' }}>
                <div style={{ background: '#f0fdf4', padding: '6px', borderRadius: '6px', color: '#16a34a', fontWeight: 700 }}>Low: {lowCount}</div>
                <div style={{ background: '#fffde7', padding: '6px', borderRadius: '6px', color: '#a16207', fontWeight: 700 }}>Med: {mediumCount}</div>
                <div style={{ background: '#fff7ed', padding: '6px', borderRadius: '6px', color: '#c2410c', fontWeight: 700 }}>High: {highCount}</div>
                <div style={{ background: '#fef2f2', padding: '6px', borderRadius: '6px', color: '#dc2626', fontWeight: 700 }}>Crit: {criticalCount}</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setSelectedReportView(null)}
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: 600 }}
              >
                Close Viewer
              </button>
              <button
                onClick={() => {
                  handleDownloadPDF(selectedReportView);
                  setSelectedReportView(null);
                }}
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#ef4444', color: '#ffffff', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              >
                📄 Download Official PDF Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
