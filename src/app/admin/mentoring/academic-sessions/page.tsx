'use client';

import { useState, useEffect } from 'react';
import MentoringModuleTabs from '@/components/MentoringModuleTabs';

export interface AcademicSessionItem {
  id: string;
  name: string; // e.g. 2026 - 2027
  status: 'ACTIVE' | 'CLOSED' | 'ARCHIVED' | 'UPCOMING';
  startDate: string;
  endDate: string;
  totalStudents: number;
  assignedMentees: number;
  remarks?: string;
}

const STORAGE_SESSIONS_KEY = 'mentoring_academic_sessions_v1';

const DEFAULT_SESSIONS: AcademicSessionItem[] = [
  { id: 'AS-2026', name: '2026 - 2027', status: 'ACTIVE', startDate: '2026-07-01', endDate: '2027-06-30', totalStudents: 145, assignedMentees: 145, remarks: 'Current active academic year' },
  { id: 'AS-2025', name: '2025 - 2026', status: 'CLOSED', startDate: '2025-07-01', endDate: '2026-06-30', totalStudents: 138, assignedMentees: 138, remarks: 'Previous academic session' },
  { id: 'AS-2024', name: '2024 - 2025', status: 'ARCHIVED', startDate: '2024-07-01', endDate: '2025-06-30', totalStudents: 120, assignedMentees: 120, remarks: 'Archived session' },
  { id: 'AS-2027', name: '2027 - 2028', status: 'UPCOMING', startDate: '2027-07-01', endDate: '2028-06-30', totalStudents: 0, assignedMentees: 0, remarks: 'Upcoming academic year' },
];

export default function AcademicSessionsPage() {
  const [sessions, setSessions] = useState<AcademicSessionItem[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [actionModalType, setActionModalType] = useState<string | null>(null);

  // Create Form State
  const [sessionForm, setSessionForm] = useState({
    name: '',
    startDate: '2027-07-01',
    endDate: '2028-06-30',
    status: 'ACTIVE' as AcademicSessionItem['status'],
    remarks: '',
  });

  const loadSessions = () => {
    try {
      const savedStr = localStorage.getItem(STORAGE_SESSIONS_KEY);
      let customList: AcademicSessionItem[] = [];
      if (savedStr) {
        try { customList = JSON.parse(savedStr); } catch (e) {}
      }

      const pool = [...customList, ...DEFAULT_SESSIONS];
      const uniqueMap = new Map<string, AcademicSessionItem>();
      pool.forEach((item) => {
        if (!uniqueMap.has(item.name)) {
          uniqueMap.set(item.name, item);
        }
      });

      setSessions(Array.from(uniqueMap.values()));
    } catch (err) {
      console.error('Failed to load academic sessions:', err);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const saveSessionsState = (updatedList: AcademicSessionItem[]) => {
    setSessions(updatedList);
    try {
      localStorage.setItem(STORAGE_SESSIONS_KEY, JSON.stringify(updatedList));
    } catch (e) {}
  };

  // Submit Handler: Create New Academic Session
  const handleCreateSessionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sessionName = sessionForm.name.trim();

    if (!sessionName) {
      alert('Please enter an Academic Session name (e.g. 2027 - 2028)');
      return;
    }

    // Check duplicate
    if (sessions.some((s) => s.name.toLowerCase() === sessionName.toLowerCase())) {
      alert(`Academic session "${sessionName}" already exists!`);
      return;
    }

    const newSessionObj: AcademicSessionItem = {
      id: `AS-${Date.now()}`,
      name: sessionName,
      status: sessionForm.status,
      startDate: sessionForm.startDate,
      endDate: sessionForm.endDate,
      totalStudents: 0,
      assignedMentees: 0,
      remarks: sessionForm.remarks.trim() || 'Created session',
    };

    let updatedList = [newSessionObj, ...sessions];

    // If new session is marked ACTIVE, set all other active sessions to CLOSED
    if (sessionForm.status === 'ACTIVE') {
      updatedList = updatedList.map((s) =>
        s.id === newSessionObj.id ? s : s.status === 'ACTIVE' ? { ...s, status: 'CLOSED' } : s
      );
    }

    saveSessionsState(updatedList);
    setCreateModalOpen(false);
    setSessionForm({ name: '', startDate: '2027-07-01', endDate: '2028-06-30', status: 'ACTIVE', remarks: '' });
    triggerToast(`✓ New Academic Session "${sessionName}" created and synced to Student Management in real time!`);
  };

  // Activate Session
  const handleActivateSession = (id: string, name: string) => {
    const updatedList = sessions.map((s) => ({
      ...s,
      status: s.id === id ? ('ACTIVE' as const) : s.status === 'ACTIVE' ? ('CLOSED' as const) : s.status,
    }));
    saveSessionsState(updatedList);
    triggerToast(`Academic Session "${name}" set as ACTIVE default across ERP!`);
  };

  // Close Session
  const handleCloseSession = (id: string, name: string) => {
    const updatedList = sessions.map((s) => (s.id === id ? { ...s, status: 'CLOSED' as const } : s));
    saveSessionsState(updatedList);
    triggerToast(`Academic Session "${name}" closed.`);
  };

  // Delete Session
  const handleDeleteSession = (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete Academic Session "${name}"?`)) return;

    const updatedList = sessions.filter((s) => s.id !== id && s.name !== name);
    saveSessionsState(updatedList);
    triggerToast(`✓ Academic Session "${name}" deleted successfully!`);
  };

  return (
    <div style={{ padding: '24px 32px', background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      {toastMsg && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', background: '#10b981', color: '#fff', padding: '12px 20px', borderRadius: '8px', fontWeight: 700, zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
          ✓ {toastMsg}
        </div>
      )}

      <MentoringModuleTabs />

      {/* Page Title & Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Academic Session Management ({sessions.length} Sessions)
          </h1>
          <div style={{ fontSize: '0.825rem', color: '#64748b' }}>
            Create academic sessions, set active default year, and auto-sync in real time across Student Management
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setCreateModalOpen(true)}
            style={{ background: '#2563eb', color: '#ffffff', border: 'none', padding: '9px 18px', borderRadius: '8px', fontSize: '0.825rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            ➕ Create New Session
          </button>
        </div>
      </div>



      {/* Academic Sessions List Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
        {sessions.map((s) => (
          <div
            key={s.id}
            style={{
              background: '#ffffff',
              border: s.status === 'ACTIVE' ? '2px solid #2563eb' : '1px solid #e2e8f0',
              borderRadius: '14px',
              padding: '20px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>{s.name}</h2>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  padding: '3px 10px',
                  borderRadius: '12px',
                  background:
                    s.status === 'ACTIVE'
                      ? '#dcfce7'
                      : s.status === 'CLOSED'
                      ? '#f1f5f9'
                      : s.status === 'ARCHIVED'
                      ? '#fef3c7'
                      : '#dbeafe',
                  color:
                    s.status === 'ACTIVE'
                      ? '#16a34a'
                      : s.status === 'CLOSED'
                      ? '#64748b'
                      : s.status === 'ARCHIVED'
                      ? '#b45309'
                      : '#1d4ed8',
                }}
              >
                {s.status === 'ACTIVE' ? 'ACTIVE DEFAULT ✓' : s.status}
              </span>
            </div>

            <div style={{ fontSize: '0.775rem', color: '#64748b', marginBottom: '12px' }}>
              Period: {s.startDate} to {s.endDate}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', padding: '10px', background: '#f8fafc', borderRadius: '8px', marginBottom: '16px', fontSize: '0.775rem' }}>
              <div>Enrolled Mentees: <strong style={{ color: '#0f172a' }}>{s.totalStudents}</strong></div>
              <div>Assigned Mentees: <strong style={{ color: '#0f172a' }}>{s.assignedMentees}</strong></div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              {s.status !== 'ACTIVE' && (
                <button
                  onClick={() => handleActivateSession(s.id, s.name)}
                  style={{ flex: 1, padding: '8px', background: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  Activate Session
                </button>
              )}
              {s.status === 'ACTIVE' && (
                <button
                  onClick={() => handleCloseSession(s.id, s.name)}
                  style={{ flex: 1, padding: '8px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  Close Session
                </button>
              )}
              <button
                onClick={() => handleDeleteSession(s.id, s.name)}
                style={{ flex: 1, padding: '8px', background: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
              >
                🗑️ Delete Session
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* CREATE NEW ACADEMIC SESSION MODAL */}
      {createModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '480px', borderRadius: '16px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                ➕ Create New Academic Session
              </h3>
              <button onClick={() => setCreateModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleCreateSessionSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                  Academic Session Name / Label *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 2027 - 2028 or 2028 - 2029"
                  value={sessionForm.name}
                  onChange={(e) => setSessionForm({ ...sessionForm, name: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Start Date *</label>
                  <input
                    type="date"
                    value={sessionForm.startDate}
                    onChange={(e) => setSessionForm({ ...sessionForm, startDate: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>End Date *</label>
                  <input
                    type="date"
                    value={sessionForm.endDate}
                    onChange={(e) => setSessionForm({ ...sessionForm, endDate: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Initial Status</label>
                <select
                  value={sessionForm.status}
                  onChange={(e) => setSessionForm({ ...sessionForm, status: e.target.value as AcademicSessionItem['status'] })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                >
                  <option value="ACTIVE">ACTIVE (Set as Current Default Year)</option>
                  <option value="UPCOMING">UPCOMING</option>
                  <option value="CLOSED">CLOSED</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Remarks / Description</label>
                <input
                  type="text"
                  placeholder="e.g. Session for newly enrolled 2027 batch"
                  value={sessionForm.remarks}
                  onChange={(e) => setSessionForm({ ...sessionForm, remarks: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setCreateModalOpen(false)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc' }}>
                  Cancel
                </button>
                <button type="submit" style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}>
                  Save & Sync Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TASK MODAL FOR ACTION TOOLS */}
      {actionModalType && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '440px', borderRadius: '16px', padding: '24px' }}>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '1.1rem', fontWeight: 800 }}>⚙️ {actionModalType}</h3>
            <p style={{ fontSize: '0.825rem', color: '#64748b', margin: '0 0 16px 0' }}>
              Confirm task execution for session migration across student records.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setActionModalType(null)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc' }}>Cancel</button>
              <button
                onClick={() => {
                  setActionModalType(null);
                  triggerToast(`✓ Executed "${actionModalType}" task successfully!`);
                }}
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}
              >
                Confirm & Run
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
