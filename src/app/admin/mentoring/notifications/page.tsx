'use client';

import { useState } from 'react';
import MentoringModuleTabs from '@/components/MentoringModuleTabs';

export default function NotificationsCenterPage() {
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
          Mentoring Notifications & Alert Dispatcher
        </h1>
        <div style={{ fontSize: '0.825rem', color: '#64748b' }}>
          Send Email, SMS & In-App notifications for meeting reminders, attendance warnings & goal alerts
        </div>
      </div>

      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px', maxWidth: '600px' }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 800 }}>🔔 Compose & Send Mentoring Notification</h3>

        <form onSubmit={(e) => {
          e.preventDefault();
          triggerToast('Notification dispatched to selected recipients!');
        }} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Recipient Cohort</label>
            <select style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
              <option value="selected">Selected Mentees (Low Attendance)</option>
              <option value="batch">Entire CSE Batch 2026</option>
              <option value="parents">High-Risk Students Guardians</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Template</label>
            <select style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
              <option value="meeting">Meeting Reminder</option>
              <option value="attendance">Attendance Alert (&lt;75%)</option>
              <option value="goal">Goal & Action Plan Deadline</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Dispatch Channels</label>
            <div style={{ display: 'flex', gap: '16px', fontSize: '0.8rem' }}>
              <label><input type="checkbox" defaultChecked /> Email</label>
              <label><input type="checkbox" defaultChecked /> SMS</label>
              <label><input type="checkbox" defaultChecked /> In-App Alert</label>
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Message Text</label>
            <textarea placeholder="Write notification message content..." rows={4} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} defaultValue="Reminder: Your monthly mentorship counseling session is scheduled. Please bring your semester marksheets." required />
          </div>

          <button type="submit" style={{ padding: '12px', background: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', marginTop: '8px' }}>
            🚀 Dispatch Notification
          </button>
        </form>
      </div>
    </div>
  );
}
