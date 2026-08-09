'use client';

import AdminFeesTabs from '@/components/AdminFeesTabs';

export default function LateFeeRulesPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <AdminFeesTabs />
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '8px' }}>Late Fee Rules</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Configure fine penalties, grace periods, flat fine metrics, or daily percentage structures.</p>
      </div>

      <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Grace Period (Days)</label>
            <input type="number" className="input-control" defaultValue="7" />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Fine Structure Mode</label>
            <select className="input-control select-control" defaultValue="flat">
              <option value="flat">Flat Fine Amount</option>
              <option value="daily">Daily Percentage Fine</option>
              <option value="combined">Combined Grace Tiers</option>
            </select>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Default Flat Fine (₹)</label>
            <input type="number" className="input-control" defaultValue="1500" />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Daily Increment Rate</label>
            <input type="text" className="input-control" defaultValue="0.5% per day" />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
          <button className="btn btn-primary">Apply Penalty Rules</button>
        </div>
      </div>
    </div>
  );
}
