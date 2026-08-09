'use client';

import AdminFeesTabs from '@/components/AdminFeesTabs';

export default function FeeExemptionPage() {
  const exemptions = [
    { id: '1', studentId: 'STU-2025-045', name: 'Vikram Mehta', type: 'Tuition Waiver', approvedBy: 'Dean (Finance)' },
    { id: '2', studentId: 'STU-2026-102', name: 'Neha Gupta', type: 'Late Fee Waiver', approvedBy: 'Registrar Staff' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <AdminFeesTabs />
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '8px' }}>Fee Exemption</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Record approved financial exemptions, emergency write-offs, and late fee waivers.</p>
      </div>

      <div className="glass-panel" style={{ padding: '20px' }}>
        <div className="table-container">
          <table className="glass-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Student ID</th>
                <th>Student Name</th>
                <th>Exemption Type</th>
                <th>Approval Authority</th>
              </tr>
            </thead>
            <tbody>
              {exemptions.map((ex) => (
                <tr key={ex.id}>
                  <td>{ex.id}</td>
                  <td style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{ex.studentId}</td>
                  <td>{ex.name}</td>
                  <td>
                    <span className="badge badge-warning">{ex.type}</span>
                  </td>
                  <td>{ex.approvedBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
