'use client';

import MentoringModuleTabs from '@/components/MentoringModuleTabs';

export default function AcademicProgressPage() {
  return (
    <div style={{ padding: '24px 32px', background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      <MentoringModuleTabs />

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
          Academic Progress & Risk Prediction
        </h1>
        <div style={{ fontSize: '0.825rem', color: '#64748b' }}>
          Semester results, SGPA/CGPA trends, internal/external marks, backlogs analysis & risk prediction engine
        </div>
      </div>

      {/* Grid Overview Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '20px' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#2563eb' }}>AVERAGE COHORT CGPA</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>7.82 CGPA</div>
          <div style={{ fontSize: '0.75rem', color: '#16a34a', marginTop: '4px', fontWeight: 700 }}>+0.3 SGPA improvement this term</div>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '20px' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#9333ea' }}>STRENGTH AREAS</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#7e22ce', marginTop: '6px' }}>Data Structures, OOP, Web Systems</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>Highest avg marks & lab clearance</div>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '20px' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#ea580c' }}>WEAK SUBJECTS / RISK</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#c2410c', marginTop: '6px' }}>Discrete Math, Signals & Systems</div>
          <div style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: '4px', fontWeight: 700 }}>9 mentees with pending backlogs</div>
        </div>
      </div>

      {/* Heatmap & Result Breakdown */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '24px' }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
          🔥 Semester Grade Heatmap & Backlog Risk Matrix
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          {[
            { sem: 'Semester 1', sgpa: '8.12 SGPA', backlogs: 0, status: 'Passed' },
            { sem: 'Semester 2', sgpa: '8.25 SGPA', backlogs: 0, status: 'Passed' },
            { sem: 'Semester 3', sgpa: '7.95 SGPA', backlogs: 1, status: '1 Backlog' },
            { sem: 'Semester 4', sgpa: '8.40 SGPA', backlogs: 0, status: 'Passed' },
            { sem: 'Semester 5', sgpa: '8.10 SGPA', backlogs: 0, status: 'Passed' },
            { sem: 'Semester 6 (Active)', sgpa: '8.45 SGPA', backlogs: 0, status: 'Ongoing' },
          ].map((item, idx) => (
            <div key={idx} style={{ padding: '16px', borderRadius: '10px', background: item.backlogs > 0 ? '#fff7ed' : '#f0fdf4', border: item.backlogs > 0 ? '1px solid #ffedd5' : '1px solid #bbf7d0' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0f172a' }}>{item.sem}</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: item.backlogs > 0 ? '#c2410c' : '#15803d', marginTop: '4px' }}>{item.sgpa}</div>
              <div style={{ fontSize: '0.725rem', color: '#64748b', marginTop: '4px' }}>{item.status}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
