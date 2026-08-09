'use client';

import { useState } from 'react';
import MentoringModuleTabs from '@/components/MentoringModuleTabs';

export default function StudentProfilePage() {
  const [selectedTab, setSelectedTab] = useState<'personal' | 'academic' | 'attendance' | 'notes' | 'documents'>('personal');

  const student = {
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
    guardianName: 'Dilip Rabha',
    guardianPhone: '+91 9876500001',
    hostel: 'Hostel Block-B (Room 304)',
    scholarship: 'Merit Scholarship (50%)',
    discipline: 'Clean record',
  };

  return (
    <div style={{ padding: '24px 32px', background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      <MentoringModuleTabs />

      {/* Hero Profile Card Header */}
      <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px', marginBottom: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <img src={student.photo} alt={student.name} style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover' }} />
          
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, color: '#0f172a' }}>{student.name}</h1>
              <span style={{ background: '#dcfce7', color: '#16a34a', padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 800 }}>Low Risk</span>
            </div>
            
            <div style={{ fontSize: '0.85rem', color: '#2563eb', fontWeight: 700, marginTop: '2px' }}>
              {student.id} • Roll No: {student.rollNo} • {student.program} ({student.semester})
            </div>

            <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>
              Department of {student.department} • Assigned Mentor: <strong>{student.mentorName}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', textAlign: 'center' }}>
            <div style={{ padding: '10px 16px', background: '#f0fdf4', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
              <div style={{ fontSize: '0.7rem', color: '#16a34a', fontWeight: 700 }}>ATTENDANCE</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#15803d' }}>{student.attendance}%</div>
            </div>

            <div style={{ padding: '10px 16px', background: '#eef2ff', borderRadius: '10px', border: '1px solid #c7d2fe' }}>
              <div style={{ fontSize: '0.7rem', color: '#4338ca', fontWeight: 700 }}>CGPA</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#3730a3' }}>{student.cgpa}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Row */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #cbd5e1', marginBottom: '20px' }}>
        {[
          { key: 'personal', label: '👤 Personal & Guardian Info' },
          { key: 'academic', label: '🎓 Academic & Semester Results' },
          { key: 'attendance', label: '📉 Attendance History' },
          { key: 'notes', label: '📝 Mentor Notes & Timeline' },
          { key: 'documents', label: '📁 Uploaded Documents' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setSelectedTab(t.key as any)}
            style={{
              padding: '10px 16px',
              border: 'none',
              borderBottom: selectedTab === t.key ? '2px solid #2563eb' : '2px solid transparent',
              background: 'transparent',
              color: selectedTab === t.key ? '#2563eb' : '#64748b',
              fontWeight: selectedTab === t.key ? 700 : 500,
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content Panels */}
      <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        {selectedTab === 'personal' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', fontSize: '0.85rem' }}>
            <div><span style={{ color: '#64748b' }}>Email:</span> <strong style={{ color: '#0f172a' }}>{student.email}</strong></div>
            <div><span style={{ color: '#64748b' }}>Phone:</span> <strong style={{ color: '#0f172a' }}>{student.phone}</strong></div>
            <div><span style={{ color: '#64748b' }}>Guardian Name:</span> <strong style={{ color: '#0f172a' }}>{student.guardianName}</strong></div>
            <div><span style={{ color: '#64748b' }}>Guardian Contact:</span> <strong style={{ color: '#0f172a' }}>{student.guardianPhone}</strong></div>
            <div><span style={{ color: '#64748b' }}>Hostel Info:</span> <strong style={{ color: '#0f172a' }}>{student.hostel}</strong></div>
            <div><span style={{ color: '#64748b' }}>Scholarship:</span> <strong style={{ color: '#0f172a' }}>{student.scholarship}</strong></div>
            <div><span style={{ color: '#64748b' }}>Disciplinary Record:</span> <strong style={{ color: '#15803d' }}>{student.discipline}</strong></div>
          </div>
        )}

        {selectedTab === 'academic' && (
          <div>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 800 }}>Semester Performance Breakdown</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.825rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textTransform: 'uppercase' }}>
                  <th style={{ padding: '10px 14px' }}>Semester</th>
                  <th style={{ padding: '10px 14px' }}>SGPA</th>
                  <th style={{ padding: '10px 14px' }}>Backlogs</th>
                  <th style={{ padding: '10px 14px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px 14px', fontWeight: 700 }}>Semester 1</td>
                  <td style={{ padding: '10px 14px' }}>8.20</td>
                  <td style={{ padding: '10px 14px' }}>0</td>
                  <td style={{ padding: '10px 14px', color: '#16a34a', fontWeight: 700 }}>Passed ✓</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px 14px', fontWeight: 700 }}>Semester 2</td>
                  <td style={{ padding: '10px 14px' }}>8.50</td>
                  <td style={{ padding: '10px 14px' }}>0</td>
                  <td style={{ padding: '10px 14px', color: '#16a34a', fontWeight: 700 }}>Passed ✓</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px 14px', fontWeight: 700 }}>Semester 3</td>
                  <td style={{ padding: '10px 14px' }}>8.60</td>
                  <td style={{ padding: '10px 14px' }}>0</td>
                  <td style={{ padding: '10px 14px', color: '#16a34a', fontWeight: 700 }}>Passed ✓</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {selectedTab === 'attendance' && (
          <div>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '1rem', fontWeight: 800 }}>Subject-wise Attendance Breakdown</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              <div style={{ padding: '14px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>Data Structures</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#16a34a', marginTop: '4px' }}>92%</div>
              </div>
              <div style={{ padding: '14px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>Computer Org & Arch</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#16a34a', marginTop: '4px' }}>88%</div>
              </div>
              <div style={{ padding: '14px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>Discrete Mathematics</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#16a34a', marginTop: '4px' }}>85%</div>
              </div>
            </div>
          </div>
        )}

        {selectedTab === 'notes' && (
          <div>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '1rem', fontWeight: 800 }}>Faculty Mentor Observation Logs</h3>
            <div style={{ padding: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.825rem' }}>
              <strong>Dr. Anupam Sharma:</strong> "Student is performing exceptionally well in laboratory assignments and algorithm design."
            </div>
          </div>
        )}

        {selectedTab === 'documents' && (
          <div>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '1rem', fontWeight: 800 }}>Uploaded Counseling & Academic Files</h3>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ padding: '12px 16px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', fontSize: '0.8rem', color: '#1d4ed8', fontWeight: 700 }}>
                📄 Mentorship_Agreement_2026.pdf
              </div>
              <div style={{ padding: '12px 16px', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', fontSize: '0.8rem', color: '#1d4ed8', fontWeight: 700 }}>
                📄 Midterm_Review_Report.pdf
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
