'use client';

import { useState, useEffect } from 'react';
import MentoringModuleTabs from '@/components/MentoringModuleTabs';

export default function ParentInteractionPage() {
  const [interactions, setInteractions] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/mentoring')
      .then((res) => res.json())
      .then((d) => {
        if (d.success) setInteractions(d.parentInteractions || []);
      })
      .catch(console.error);
  }, []);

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

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Parent Interaction & Communication Log
          </h1>
          <div style={{ fontSize: '0.825rem', color: '#64748b' }}>
            Meeting notes, phone call logs, email/SMS dispatches & guardian feedback records
          </div>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          style={{ background: '#2563eb', color: '#ffffff', border: 'none', padding: '8px 16px', borderRadius: '8px', fontSize: '0.825rem', fontWeight: 700, cursor: 'pointer' }}
        >
          📞 Log Parent Interaction
        </button>
      </div>

      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.825rem', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', textTransform: 'uppercase' }}>
              <th style={{ padding: '12px 16px' }}>Log ID</th>
              <th style={{ padding: '12px 16px' }}>Student</th>
              <th style={{ padding: '12px 16px' }}>Parent / Guardian</th>
              <th style={{ padding: '12px 16px' }}>Phone Contact</th>
              <th style={{ padding: '12px 16px' }}>Meeting Date</th>
              <th style={{ padding: '12px 16px' }}>Meeting Notes & Remarks</th>
              <th style={{ padding: '12px 16px' }}>Notifications Status</th>
            </tr>
          </thead>
          <tbody>
            {interactions.map((p) => (
              <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '12px 16px', fontWeight: 800, color: '#2563eb' }}>{p.id}</td>
                <td style={{ padding: '12px 16px', fontWeight: 700, color: '#0f172a' }}>{p.studentName} ({p.studentId})</td>
                <td style={{ padding: '12px 16px', color: '#0f172a', fontWeight: 600 }}>{p.parentName}</td>
                <td style={{ padding: '12px 16px', color: '#64748b' }}>{p.phone}</td>
                <td style={{ padding: '12px 16px', color: '#0f172a' }}>{p.date}</td>
                <td style={{ padding: '12px 16px', color: '#475569', maxWidth: '280px' }}>{p.meetingNotes}</td>
                <td style={{ padding: '12px 16px', color: '#16a34a', fontWeight: 700 }}>{p.notificationsSent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '480px', borderRadius: '16px', padding: '24px' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', fontWeight: 800 }}>📞 Log Parent Interaction</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              setModalOpen(false);
              triggerToast('Parent interaction logged!');
            }} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Student</label>
                <input type="text" placeholder="e.g. Priya Sharma (REG02)" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} required />
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Parent / Guardian Name</label>
                <input type="text" placeholder="e.g. Ramesh Sharma" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} required />
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Meeting Notes</label>
                <textarea placeholder="Write summary of discussion with parent..." rows={3} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} required />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setModalOpen(false)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc' }}>Cancel</button>
                <button type="submit" style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontWeight: 700 }}>Save Log</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
