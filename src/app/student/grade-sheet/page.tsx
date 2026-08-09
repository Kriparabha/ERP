'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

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
  session_batch?: string;
  examination_title: string;
  academic_year: string;
  issue_date: string;
  cgpa: number;
  result_status: string;
  total_credits: number;
  total_credit_points: number;
  semesters: SemesterResult[];
}

export default function StudentGradeSheetPage() {
  const [session, setSession] = useState<any>(null);
  const [gradeSheet, setGradeSheet] = useState<GradeSheetRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated && data.user) {
          setSession(data.user);
          const studentId = data.user.userId || 'REG01';
          return fetch(`/api/grade-sheets?student_id=${studentId}`);
        }
        throw new Error('Not logged in');
      })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.gradeSheet) {
          setGradeSheet(data.gradeSheet);
        }
      })
      .catch((err) => console.error('Student grade sheet fetch error:', err))
      .finally(() => setLoading(false));
  }, []);

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <>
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
          #printable-student-grade-sheet,
          #printable-student-grade-sheet * {
            visibility: visible !important;
          }
          #printable-student-grade-sheet {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 20px !important;
            border: none !important;
            box-shadow: none !important;
          }
          .no-print, header, nav, footer, button {
            display: none !important;
          }
        }
      `}</style>

      <Navbar />

      <div style={{ minHeight: 'calc(100vh - 140px)', background: '#f8fafc', padding: '24px 16px' }}>
        <div style={{ maxWidth: '980px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Top Bar Navigation Actions */}
          <div
            className="no-print"
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              padding: '16px 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            }}
          >
            <div>
              <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                🎓 Consolidated Grade Sheet
              </h1>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                Official Academic Transcript & Semester Credit Statement
              </div>
            </div>

            <button
              onClick={handlePrint}
              disabled={loading || !gradeSheet}
              style={{
                padding: '9px 18px',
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
              <span>🖨️ Download / Print Grade Sheet PDF</span>
            </button>
          </div>

          {/* Main Grade Sheet Card */}
          {loading ? (
            <div style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>
              <div className="spinner" style={{ margin: '0 auto 12px auto', width: '32px', height: '32px' }} />
              <span>Fetching Official Result Record...</span>
            </div>
          ) : !gradeSheet ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748b', background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
              No result record currently published for this account.
            </div>
          ) : (
            <div
              id="printable-student-grade-sheet"
              style={{
                background: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #cbd5e1',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
                padding: '36px 40px',
                color: '#000000',
                fontFamily: "'Segoe UI', Roboto, sans-serif",
                width: '100%',
              }}
            >
              {/* Header & Logo */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                {/* QR Code */}
                <div style={{ textAlign: 'center', width: '100px' }}>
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

                {/* University Name & Emblem */}
                <div style={{ textAlign: 'center', flex: 1, padding: '0 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', marginBottom: '6px' }}>
                    <img
                      src="/gcu-logo.png"
                      alt="Girijananda Chowdhury University Emblem"
                      style={{ width: '64px', height: '64px', objectFit: 'contain' }}
                    />
                    <div>
                      <h2
                        style={{
                          margin: 0,
                          fontSize: '1.45rem',
                          fontWeight: 900,
                          color: '#1e3a8a',
                          letterSpacing: '0.04em',
                          fontFamily: "'Trebuchet MS', sans-serif",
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

                {/* Photo Frame */}
                <div style={{ textAlign: 'center', width: '90px' }}>
                  <div
                    style={{
                      width: '80px',
                      height: '95px',
                      border: '1.5px solid #0f172a',
                      borderRadius: '4px',
                      background: '#f1f5f9',
                      display: 'flex',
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

              {/* Title */}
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

              {/* Student & Academic Metadata Table Box */}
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
                    <strong style={{ color: '#0f172a' }}>{gradeSheet.session_batch || 'Batch 2022-2026 (Monsoon)'}</strong>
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

              {/* Semester Tables */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {gradeSheet.semesters.map((sem, sIdx) => (
                  <div key={sIdx} style={{ border: '1px solid #0f172a', overflow: 'hidden' }}>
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
                            <td style={{ textAlign: 'center', padding: '4px 8px', borderRight: '1px solid #0f172a', fontWeight: 800, color: '#1e3a8a' }}>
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

              {/* Footer Stamp & Controller Signature */}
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
      </div>

      <Footer />
    </>
  );
}
