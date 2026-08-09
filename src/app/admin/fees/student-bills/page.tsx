'use client';

import AdminFeesTabs from '@/components/AdminFeesTabs';

export default function StudentBillsPage() {
  const bills = [
    { id: 'INV-2026-001', student: 'Amit Sharma', program: 'CSE', term: '3rd Semester', amount: 57500, status: 'paid', date: '15/06/2026' },
    { id: 'INV-2026-002', student: 'Rohan Verma', program: 'CSE', term: '3rd Semester', amount: 57500, status: 'unpaid', date: '20/06/2026' },
    { id: 'INV-2026-003', student: 'Sneha Rao', program: 'Civil', term: '3rd Semester', amount: 57500, status: 'paid', date: '18/06/2026' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <AdminFeesTabs />
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '8px' }}>Student Bills</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Track, audit, and issue student transaction invoices and payment schedules.</p>
      </div>

      <div className="glass-panel" style={{ padding: '20px' }}>
        <div className="table-container">
          <table className="glass-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Student</th>
                <th>Program</th>
                <th>Term</th>
                <th>Amount</th>
                <th>Billing Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((bill) => (
                <tr key={bill.id}>
                  <td style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{bill.id}</td>
                  <td>{bill.student}</td>
                  <td>{bill.program}</td>
                  <td>{bill.term}</td>
                  <td>₹ {bill.amount.toLocaleString()}</td>
                  <td>{bill.date}</td>
                  <td>
                    <span className={`badge ${bill.status === 'paid' ? 'badge-success' : 'badge-warning'}`}>
                      {bill.status}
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
