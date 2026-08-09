'use client';

import AdminFeesTabs from '@/components/AdminFeesTabs';

export default function CollectionWindowsPage() {
  const windows = [
    { id: '1', term: '3rd Semester', openDate: '01/07/2026', closeDate: '31/08/2026', status: 'open' },
    { id: '2', term: '4th Semester', openDate: '01/01/2027', closeDate: '28/02/2027', status: 'closed' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <AdminFeesTabs />
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '8px' }}>Collection Windows</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Set open and close timelines for student semester fee transaction portals.</p>
      </div>

      <div className="glass-panel" style={{ padding: '20px' }}>
        <div className="table-container">
          <table className="glass-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Academic Term</th>
                <th>Portal Opening Date</th>
                <th>Portal Closing Date</th>
                <th>Portal Status</th>
              </tr>
            </thead>
            <tbody>
              {windows.map((win) => (
                <tr key={win.id}>
                  <td>{win.id}</td>
                  <td style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{win.term}</td>
                  <td>{win.openDate}</td>
                  <td>{win.closeDate}</td>
                  <td>
                    <span className={`badge ${win.status === 'open' ? 'badge-success' : 'badge-danger'}`} style={win.status === 'closed' ? { background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)' } : {}}>
                      {win.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
