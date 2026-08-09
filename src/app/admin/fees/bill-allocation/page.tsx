'use client';

import AdminFeesTabs from '@/components/AdminFeesTabs';

export default function BillAllocationPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <AdminFeesTabs />
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '8px' }}>Bill Allocation</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Assign semester and customized fee schedules to active student batches.</p>
      </div>

      <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Program (Course)</label>
            <select className="input-control select-control" defaultValue="cse">
              <option value="cse">Computer Science & Engineering</option>
              <option value="civil">Civil Engineering</option>
              <option value="ba-english">BA in English</option>
            </select>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Target Batch</label>
            <select className="input-control select-control" defaultValue="2025">
              <option value="2024">Batch 2024 (Monsoon)</option>
              <option value="2025">Batch 2025 (Monsoon)</option>
              <option value="2026">Batch 2026 (Monsoon)</option>
            </select>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Bill Category Name</label>
            <input type="text" className="input-control" defaultValue="Tuition & Lab Services" />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Allocated Term</label>
            <select className="input-control select-control" defaultValue="3rd Semester">
              <option value="1st Semester">1st Semester</option>
              <option value="2nd Semester">2nd Semester</option>
              <option value="3rd Semester">3rd Semester</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
          <button className="btn btn-primary">Allocate Bills to Batch</button>
        </div>
      </div>
    </div>
  );
}
