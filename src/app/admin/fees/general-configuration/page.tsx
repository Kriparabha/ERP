'use client';

import AdminFeesTabs from '@/components/AdminFeesTabs';

export default function GeneralConfigurationPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <AdminFeesTabs />
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '8px' }}>General Configuration</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Configure main academic finance rules, tax rates, standard currencies, and billing integrations.</p>
      </div>

      <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Default Currency</label>
            <select className="input-control select-control" defaultValue="INR">
              <option value="INR">INR (₹) - Indian Rupee</option>
              <option value="USD">USD ($) - US Dollar</option>
              <option value="EUR">EUR (€) - Euro</option>
            </select>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Tax ID Registry</label>
            <input type="text" className="input-control" defaultValue="TAX-SCH-2026-99" />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Service Tax (GST) Rate</label>
            <input type="text" className="input-control" defaultValue="18%" />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Standard Payment Gateway</label>
            <select className="input-control select-control" defaultValue="razorpay">
              <option value="razorpay">Razorpay</option>
              <option value="stripe">Stripe Payments</option>
              <option value="paypal">PayPal Business</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
          <button className="btn btn-primary">Save Configuration</button>
        </div>
      </div>
    </div>
  );
}
