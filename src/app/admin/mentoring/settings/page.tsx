'use client';

import { useState } from 'react';
import MentoringModuleTabs from '@/components/MentoringModuleTabs';

export default function MentoringSettingsPage() {
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <div style={{ padding: '24px 32px', background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      {toastMsg && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', background: '#10b981', color: '#fff', padding: '12px 20px', borderRadius: '8px', fontWeight: 700, zIndex: 9999 }}>
          ✓ {toastMsg}
        </div>
      )}

      <MentoringModuleTabs />

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
          Mentoring System Settings & Risk Engine Rules
        </h1>
        <div style={{ fontSize: '0.825rem', color: '#64748b' }}>
          Configure risk analysis threshold rules, role permissions & email/SMS templates
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {/* Risk Analysis Rules Configuration */}
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 800 }}>⚠️ Automated Risk Engine Rules</h3>
          
          <form onSubmit={(e) => {
            e.preventDefault();
            triggerToast('Risk engine threshold rules saved!');
          }} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                Attendance Warning Threshold (%)
              </label>
              <input type="number" defaultValue={75} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                Critical Attendance Threshold (%)
              </label>
              <input type="number" defaultValue={60} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                Backlogs Count for High Risk Trigger
              </label>
              <input type="number" defaultValue={2} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                Minimum Sessions per Semester per Mentee
              </label>
              <input type="number" defaultValue={3} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
            </div>

            <button type="submit" style={{ padding: '10px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', marginTop: '8px' }}>
              Save Risk Thresholds
            </button>
          </form>
        </div>

        {/* Role Permissions Mapping */}
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 800 }}>🛡️ Role-Based Access Mapping</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.825rem' }}>
            <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: 800, color: '#0f172a' }}>Super Admin</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Full access to all mentor assignments, analytics & system settings.</div>
            </div>

            <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: 800, color: '#0f172a' }}>Faculty Mentor</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Manage assigned mentees, schedule sessions & record behavioral logs.</div>
            </div>

            <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: 800, color: '#0f172a' }}>Student Mentee</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>View personal mentorship goals, action plans & session schedules.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
