'use client';

import { useState, useEffect } from 'react';
import MentoringModuleTabs from '@/components/MentoringModuleTabs';

const STORAGE_ADDED_KEY = 'mentoring_added_students_v1';
const STORAGE_DELETED_KEY = 'mentoring_deleted_students_v1';
const STORAGE_TRANSFERS_KEY = 'mentoring_transfer_requests_v1';

export interface TransferRequest {
  id: string;
  studentId: string;
  studentName: string;
  fromMentor: string;
  toMentor: string;
  reason: string;
  requestedBy: string;
  requestedDate: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  decisionNotes?: string;
  decisionDate?: string;
}

export default function FacultyMentorsPage() {
  const [mentors, setMentors] = useState<any[]>([]);
  const [activeStudents, setActiveStudents] = useState<any[]>([]);
  const [transferRequests, setTransferRequests] = useState<TransferRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [selectedMentorForTransfer, setSelectedMentorForTransfer] = useState<any | null>(null);
  const [selectedMentorForView, setSelectedMentorForView] = useState<any | null>(null);
  const [showTransferHub, setShowTransferHub] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Transfer Form State
  const [transferStudentId, setTransferStudentId] = useState('');
  const [transferToMentor, setTransferToMentor] = useState('');
  const [transferReason, setTransferReason] = useState('Mentee requested mentor specialization change');

  const loadData = async () => {
    try {
      let savedAdded: any[] = [];
      const addedStr = localStorage.getItem(STORAGE_ADDED_KEY);
      if (addedStr) {
        try { savedAdded = JSON.parse(addedStr); } catch (e) {}
      }

      let deletedMap: Record<string, string> = {};
      const delStr = localStorage.getItem(STORAGE_DELETED_KEY);
      if (delStr) {
        try { deletedMap = JSON.parse(delStr); } catch (e) {}
      }

      let savedTransfers: TransferRequest[] = [];
      const trfStr = localStorage.getItem(STORAGE_TRANSFERS_KEY);
      if (trfStr) {
        try { savedTransfers = JSON.parse(trfStr); } catch (e) {}
      }
      setTransferRequests(savedTransfers);

      const res = await fetch('/api/mentoring');
      const data = await res.json();
      const rawMentors = data.success ? data.mentors || [] : [];
      const apiMentees = data.success ? data.mentees || [] : [];

      const pool = [...savedAdded, ...apiMentees];
      const uniqueStudentMap = new Map<string, any>();

      pool.forEach((item) => {
        if (!deletedMap[item.id] && !uniqueStudentMap.has(item.id)) {
          uniqueStudentMap.set(item.id, {
            ...item,
            mentorName: item.mentorName || item.mentor || 'Dr. Anupam Sharma',
          });
        }
      });

      const allActiveStudents = Array.from(uniqueStudentMap.values());
      setActiveStudents(allActiveStudents);

      let customMentors: any[] = [];
      const customStr = localStorage.getItem('mentoring_custom_mentors_v1');
      if (customStr) {
        try { customMentors = JSON.parse(customStr); } catch (e) {}
      }

      const baseMentors = rawMentors.length > 0 ? rawMentors : [
        { id: 'MTR01', name: 'Dr. Anupam Sharma', department: 'Computer Science & Engineering', email: 'anupam.sharma@gcu.ac.in', rating: 4.9 },
        { id: 'MTR02', name: 'Prof. Sunita Das', department: 'Electrical Engineering', email: 'sunita.das@gcu.ac.in', rating: 4.8 },
        { id: 'MTR03', name: 'Prof. Bhaben Kalita', department: 'Pharmaceutical Science', email: 'bhaben.kalita@gcu.ac.in', rating: 4.7 },
      ];

      const combinedMentorsPool = [...customMentors, ...baseMentors];
      const uniqueMentorMap = new Map<string, any>();
      combinedMentorsPool.forEach((m) => {
        if (!uniqueMentorMap.has(m.id)) {
          uniqueMentorMap.set(m.id, m);
        }
      });

      const updatedMentors = Array.from(uniqueMentorMap.values()).map((m: any) => {
        const assignedList = allActiveStudents.filter(
          (s) =>
            s.mentorName?.toLowerCase().includes(m.name.toLowerCase()) ||
            s.mentor?.toLowerCase().includes(m.name.toLowerCase()) ||
            m.name.toLowerCase().includes(s.mentorName?.toLowerCase() || '')
        );

        return {
          ...m,
          assignedStudentsCount: assignedList.length,
          assignedMenteesList: assignedList,
        };
      });

      setMentors(updatedMentors);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Open Transfer Modal for specific Mentor
  const handleOpenTransferModal = (mentor: any) => {
    setSelectedMentorForTransfer(mentor);
    if (mentor.assignedMenteesList && mentor.assignedMenteesList.length > 0) {
      setTransferStudentId(mentor.assignedMenteesList[0].id);
    } else {
      setTransferStudentId('');
    }

    const availableOtherMentors = mentors.filter((m) => m.id !== mentor.id);
    if (availableOtherMentors.length > 0) {
      setTransferToMentor(availableOtherMentors[0].name);
    }
    setTransferModalOpen(true);
  };

  // Submit Transfer Request
  const handleSubmitTransferRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentorForTransfer || !transferStudentId || !transferToMentor) {
      alert('Please select student and target mentor');
      return;
    }

    const targetStudent = activeStudents.find((s) => s.id === transferStudentId);
    const studentName = targetStudent ? targetStudent.name : transferStudentId;

    const newReq: TransferRequest = {
      id: `TRF-${Date.now()}`,
      studentId: transferStudentId,
      studentName,
      fromMentor: selectedMentorForTransfer.name,
      toMentor: transferToMentor,
      reason: transferReason,
      requestedBy: 'Mentee Request',
      requestedDate: new Date().toLocaleString(),
      status: 'PENDING',
    };

    const updatedReqs = [newReq, ...transferRequests];
    setTransferRequests(updatedReqs);
    localStorage.setItem(STORAGE_TRANSFERS_KEY, JSON.stringify(updatedReqs));

    setTransferModalOpen(false);
    triggerToast(`Transfer request created for ${studentName} -> ${transferToMentor} (Pending Approval).`);
  };

  // Target Mentor Decision: ACCEPT Transfer Request
  const handleAcceptTransfer = (reqId: string) => {
    const req = transferRequests.find((r) => r.id === reqId);
    if (!req) return;

    // 1. Update Student's Mentor in STORAGE_ADDED_KEY
    try {
      const addedSaved = localStorage.getItem(STORAGE_ADDED_KEY);
      const addedList: any[] = addedSaved ? JSON.parse(addedSaved) : [];
      let found = false;

      const updatedAdded = addedList.map((s) => {
        if (s.id === req.studentId) {
          found = true;
          return { ...s, mentorName: req.toMentor, mentor: req.toMentor };
        }
        return s;
      });

      if (!found) {
        // Create new record for added list if it was base API student
        const targetStudent = activeStudents.find((s) => s.id === req.studentId);
        if (targetStudent) {
          updatedAdded.unshift({
            ...targetStudent,
            mentorName: req.toMentor,
            mentor: req.toMentor,
          });
        }
      }

      localStorage.setItem(STORAGE_ADDED_KEY, JSON.stringify(updatedAdded));
    } catch (e) {}

    // 2. Update Transfer Request status to ACCEPTED
    const updatedReqs = transferRequests.map((r) =>
      r.id === reqId
        ? {
            ...r,
            status: 'ACCEPTED' as const,
            decisionDate: new Date().toLocaleString(),
            decisionNotes: `Accepted by Target Mentor ${req.toMentor}. Student transferred.`,
          }
        : r
    );

    setTransferRequests(updatedReqs);
    localStorage.setItem(STORAGE_TRANSFERS_KEY, JSON.stringify(updatedReqs));

    // Reload state counts
    loadData();
    triggerToast(`✓ Transfer ACCEPTED! ${req.studentName} transferred to ${req.toMentor}.`);
  };

  // Target Mentor Decision: REJECT Transfer Request
  const handleRejectTransfer = (reqId: string) => {
    const reasonNotes = prompt('Enter rejection notes for mentee transfer:', 'Target mentor workload full for this semester');
    if (reasonNotes === null) return;

    const updatedReqs = transferRequests.map((r) =>
      r.id === reqId
        ? {
            ...r,
            status: 'REJECTED' as const,
            decisionDate: new Date().toLocaleString(),
            decisionNotes: reasonNotes || 'Transfer request rejected by target mentor.',
          }
        : r
    );

    setTransferRequests(updatedReqs);
    localStorage.setItem(STORAGE_TRANSFERS_KEY, JSON.stringify(updatedReqs));
    triggerToast(`🚫 Transfer REJECTED for request ${reqId}.`);
  };

  const pendingCount = transferRequests.filter((r) => r.status === 'PENDING').length;

  return (
    <div style={{ padding: '24px 32px', background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      {toastMsg && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', background: '#10b981', color: '#fff', padding: '12px 20px', borderRadius: '8px', fontWeight: 700, zIndex: 9999 }}>
          ✓ {toastMsg}
        </div>
      )}

      <MentoringModuleTabs />

      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Faculty Mentors & Live Workload
          </h1>
          <div style={{ fontSize: '0.825rem', color: '#64748b' }}>
            Faculty workload allocation & mentee transfer request approval hub
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setShowTransferHub(true)}
            style={{ background: '#fff7ed', border: '1px solid #ffedd5', color: '#c2410c', padding: '8px 14px', borderRadius: '8px', fontSize: '0.825rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            📩 Transfer Requests Audit Hub ({pendingCount} Pending)
          </button>

          <button
            onClick={() => setBulkModalOpen(true)}
            style={{ background: '#2563eb', color: '#ffffff', border: 'none', padding: '8px 16px', borderRadius: '8px', fontSize: '0.825rem', fontWeight: 700, cursor: 'pointer' }}
          >
            ➕ Bulk Assign Mentees
          </button>
        </div>
      </div>

      {/* Faculty Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        {mentors.map((m) => (
          <div key={m.id} style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div>
                <h3 style={{ margin: '0 0 2px 0', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>{m.name}</h3>
                <div style={{ fontSize: '0.75rem', color: '#2563eb', fontWeight: 700 }}>{m.id} · {m.department}</div>
                <div style={{ fontSize: '0.725rem', color: '#64748b', marginTop: '2px' }}>{m.email}</div>
              </div>
              <span style={{ background: '#fef3c7', color: '#b45309', padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 800 }}>
                ⭐ {m.rating || 4.8}
              </span>
            </div>

            <div style={{ padding: '14px', background: '#f8fafc', borderRadius: '10px', marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>ASSIGNED MENTEES DIRECTORY</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#2563eb', marginTop: '2px' }}>
                  {m.assignedStudentsCount} Students
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ background: '#dbeafe', color: '#1d4ed8', padding: '3px 10px', borderRadius: '12px', fontSize: '0.725rem', fontWeight: 800 }}>
                  2026–2027 Session
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setSelectedMentorForView(m)}
                style={{ flex: 1, padding: '8px', background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1d4ed8', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
              >
                📋 View Mentees ({m.assignedStudentsCount})
              </button>
              <button
                onClick={() => handleOpenTransferModal(m)}
                style={{ flex: 1, padding: '8px', background: '#ffffff', border: '1px solid #cbd5e1', color: '#c2410c', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
              >
                🔄 Transfer Mentees
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* TRANSFER REQUEST AUDIT HUB MODAL (ACCEPT / REJECT FLOW) */}
      {showTransferHub && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '750px', borderRadius: '16px', padding: '24px', maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
                  📩 Mentee Transfer Requests & Approval Hub ({transferRequests.length})
                </h3>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                  Review mentee transfer requests. Target mentors can accept or reject requests.
                </div>
              </div>
              <button onClick={() => setShowTransferHub(false)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            {transferRequests.length === 0 ? (
              <div style={{ padding: '36px 0', textAlign: 'center', color: '#94a3b8' }}>
                No transfer requests initiated yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {transferRequests.map((req) => (
                  <div
                    key={req.id}
                    style={{
                      padding: '16px',
                      borderRadius: '12px',
                      background: req.status === 'PENDING' ? '#fff7ed' : req.status === 'ACCEPTED' ? '#f0fdf4' : '#fef2f2',
                      border: req.status === 'PENDING' ? '1px solid #ffedd5' : req.status === 'ACCEPTED' ? '1px solid #bbf7d0' : '1px solid #fecaca',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.95rem' }}>
                        Student: {req.studentName} ({req.studentId})
                      </div>
                      <span
                        style={{
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: 800,
                          background: req.status === 'PENDING' ? '#fef3c7' : req.status === 'ACCEPTED' ? '#dcfce7' : '#fee2e2',
                          color: req.status === 'PENDING' ? '#b45309' : req.status === 'ACCEPTED' ? '#16a34a' : '#dc2626',
                        }}
                      >
                        {req.status === 'PENDING' ? '⏳ PENDING TARGET MENTOR APPROVAL' : req.status === 'ACCEPTED' ? '✅ ACCEPTED & TRANSFERRED' : '🚫 REJECTED'}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.8rem', color: '#475569', marginBottom: '6px' }}>
                      From: <strong>{req.fromMentor}</strong> ➔ Target Mentor: <strong>{req.toMentor}</strong>
                    </div>

                    <div style={{ fontSize: '0.775rem', color: '#64748b', fontStyle: 'italic', marginBottom: '8px' }}>
                      Reason: "{req.reason}"
                    </div>

                    {req.decisionNotes && (
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: req.status === 'ACCEPTED' ? '#15803d' : '#b91c1c', background: '#ffffff', padding: '6px 10px', borderRadius: '6px', marginBottom: '8px' }}>
                        Notes: {req.decisionNotes} ({req.decisionDate})
                      </div>
                    )}

                    {req.status === 'PENDING' && (
                      <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                        <button
                          onClick={() => handleAcceptTransfer(req.id)}
                          style={{ flex: 1, padding: '8px', background: '#10b981', color: '#ffffff', border: 'none', borderRadius: '6px', fontSize: '0.775rem', fontWeight: 700, cursor: 'pointer' }}
                        >
                          ✓ Accept & Complete Transfer
                        </button>
                        <button
                          onClick={() => handleRejectTransfer(req.id)}
                          style={{ flex: 1, padding: '8px', background: '#ef4444', color: '#ffffff', border: 'none', borderRadius: '6px', fontSize: '0.775rem', fontWeight: 700, cursor: 'pointer' }}
                        >
                          ❌ Reject Transfer
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* INITIATE TRANSFER MODAL */}
      {transferModalOpen && selectedMentorForTransfer && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '500px', borderRadius: '16px', padding: '24px' }}>
            <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', fontWeight: 800 }}>🔄 Initiate Mentee Transfer</h3>
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '16px' }}>
              Current Mentor: <strong>{selectedMentorForTransfer.name}</strong>
            </div>

            <form onSubmit={handleSubmitTransferRequest} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Select Mentee to Transfer *</label>
                {selectedMentorForTransfer.assignedMenteesList.length === 0 ? (
                  <div style={{ fontSize: '0.775rem', color: '#dc2626' }}>No mentees currently assigned to this mentor.</div>
                ) : (
                  <select
                    value={transferStudentId}
                    onChange={(e) => setTransferStudentId(e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    required
                  >
                    {selectedMentorForTransfer.assignedMenteesList.map((s: any) => (
                      <option key={s.id} value={s.id}>{s.name} ({s.id})</option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Target Faculty Mentor *</label>
                <select
                  value={transferToMentor}
                  onChange={(e) => setTransferToMentor(e.target.value)}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  required
                >
                  {mentors
                    .filter((m) => m.id !== selectedMentorForTransfer.id)
                    .map((m) => (
                      <option key={m.id} value={m.name}>{m.name} ({m.department})</option>
                    ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Reason for Transfer *</label>
                <textarea
                  value={transferReason}
                  onChange={(e) => setTransferReason(e.target.value)}
                  rows={3}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setTransferModalOpen(false)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc' }}>Cancel</button>
                <button
                  type="submit"
                  disabled={selectedMentorForTransfer.assignedMenteesList.length === 0}
                  style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}
                >
                  Submit Transfer Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Assigned Students Modal */}
      {selectedMentorForView && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '600px', borderRadius: '16px', padding: '24px', maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                  👨‍🏫 {selectedMentorForView.name} · Assigned Students
                </h3>
              </div>
              <button onClick={() => setSelectedMentorForView(null)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            {selectedMentorForView.assignedMenteesList.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>
                No active students currently assigned to {selectedMentorForView.name}.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {selectedMentorForView.assignedMenteesList.map((s: any) => (
                  <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.85rem' }}>{s.name}</div>
                      <div style={{ fontSize: '0.725rem', color: '#64748b' }}>{s.email} • {s.program || 'B.Tech'}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontWeight: 800, color: '#2563eb', fontSize: '0.8rem' }}>{s.id}</span>
                      <div style={{ fontSize: '0.7rem', color: '#16a34a', fontWeight: 700 }}>2026–2027 Session</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bulk Assignment Dialog */}
      {bulkModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '450px', borderRadius: '16px', padding: '24px' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', fontWeight: 800 }}>👥 Bulk Mentor Assignment</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              setBulkModalOpen(false);
              triggerToast('Bulk mentor assignment successful!');
            }} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Target Department</label>
                <select style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                  <option value="cse">Computer Science & Engineering</option>
                  <option value="ee">Electrical Engineering</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Faculty Mentor</label>
                <select style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                  {mentors.map((m) => (
                    <option key={m.id} value={m.id}>{m.name} ({m.department})</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setBulkModalOpen(false)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc' }}>Cancel</button>
                <button type="submit" style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontWeight: 700 }}>Assign Students</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
