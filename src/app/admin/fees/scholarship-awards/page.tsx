'use client';

import AdminFeesTabs from '@/components/AdminFeesTabs';

export default function ScholarshipAwardsPage() {
  const awards = [
    { id: '1', name: 'Merit-Based Scholarship', discount: '50% Tuition Waiver', count: 12 },
    { id: '2', name: 'Need-Based Financial Assistance', discount: '30% Total Waiver', count: 8 },
    { id: '3', name: 'Sports Distinction Scholarship', discount: '40% Tuition Waiver', count: 5 },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <AdminFeesTabs />
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '8px' }}>Scholarship Awards</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Assign academic waivers, percentage discounts, and scholarship grants to student ledgers.</p>
      </div>

      <div className="glass-panel" style={{ padding: '20px' }}>
        <div className="table-container">
          <table className="glass-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Scholarship Name</th>
                <th>Discount / Waiver Detail</th>
                <th>Active Awarded Students</th>
              </tr>
            </thead>
            <tbody>
              {awards.map((award) => (
                <tr key={award.id}>
                  <td>{award.id}</td>
                  <td style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{award.name}</td>
                  <td>{award.discount}</td>
                  <td>
                    <span className="badge badge-info">{award.count} Students</span>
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
