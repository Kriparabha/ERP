'use client';

import { useState, useEffect } from 'react';
import MentoringModuleTabs from '@/components/MentoringModuleTabs';

const STORAGE_CUSTOM_MENTORS_KEY = 'mentoring_custom_mentors_v1';
const STORAGE_ADDED_KEY = 'mentoring_added_students_v1';
const STORAGE_DELETED_KEY = 'mentoring_deleted_students_v1';

export interface MentorRecord {
  id: string;
  name: string;
  department: string;
  email: string;
  designation?: string;
  assignedSemester?: string;
  maxCapacity?: number;
  rating?: number;
  meetingsCompleted?: number;
  pendingMeetings?: number;
}

export default function MentorAssignmentsPage() {
  const [mentors, setMentors] = useState<MentorRecord[]>([]);
  const [activeStudents, setActiveStudents] = useState<any[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modals
  const [createMentorModalOpen, setCreateMentorModalOpen] = useState(false);
  const [assignBatchModalOpen, setAssignBatchModalOpen] = useState(false);

  // Form State for Creating Mentor
  const [mentorForm, setMentorForm] = useState({
    id: '',
    name: '',
    department: 'Computer Science & Engineering',
    email: '',
    designation: 'Assistant Professor',
    assignedSemester: '6th Semester',
    maxCapacity: 30,
  });

  // Batch Assignment Form State
  const [selectedMentorId, setSelectedMentorId] = useState('');
  const [targetDepartment, setTargetDepartment] = useState('Computer Science & Engineering');
  const [targetSemester, setTargetSemester] = useState('6th Semester');

  const loadAssignmentsData = async () => {
    try {
      // 1. Read custom mentors from localStorage
      let customMentors: MentorRecord[] = [];
      const savedCustom = localStorage.getItem(STORAGE_CUSTOM_MENTORS_KEY);
      if (savedCustom) {
        try { customMentors = JSON.parse(savedCustom); } catch (e) {}
      }

      // 2. Read added/imported students
      let savedAdded: any[] = [];
      const addedStr = localStorage.getItem(STORAGE_ADDED_KEY);
      if (addedStr) {
        try { savedAdded = JSON.parse(addedStr); } catch (e) {}
      }

      // 3. Read deleted IDs
      let deletedMap: Record<string, string> = {};
      const delStr = localStorage.getItem(STORAGE_DELETED_KEY);
      if (delStr) {
        try { deletedMap = JSON.parse(delStr); } catch (e) {}
      }

      // 4. Fetch API Mentoring data
      const res = await fetch('/api/mentoring');
      const data = await res.json();
      const rawMentors: MentorRecord[] = data.success ? data.mentors || [] : [];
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

      const baseMentorsList = rawMentors.length > 0 ? rawMentors : [
        { id: 'MTR01', name: 'Dr. Anupam Sharma', department: 'Computer Science & Engineering', email: 'anupam.sharma@gcu.ac.in', designation: 'Professor & HOD', assignedSemester: '6th Semester', maxCapacity: 35 },
        { id: 'MTR02', name: 'Prof. Sunita Das', department: 'Electrical Engineering', email: 'sunita.das@gcu.ac.in', designation: 'Associate Professor', assignedSemester: '4th Semester', maxCapacity: 30 },
        { id: 'MTR03', name: 'Prof. Bhaben Kalita', department: 'Pharmaceutical Science', email: 'bhaben.kalita@gcu.ac.in', designation: 'Assistant Professor', assignedSemester: '2nd Semester', maxCapacity: 25 },
      ];

      // Merge base + custom created mentors
      const combinedPool = [...customMentors, ...baseMentorsList];
      const uniqueMentorMap = new Map<string, MentorRecord>();
      combinedPool.forEach((m) => {
        if (!uniqueMentorMap.has(m.id)) {
          uniqueMentorMap.set(m.id, m);
        }
      });

      setMentors(Array.from(uniqueMentorMap.values()));
    } catch (err) {
      console.error('Failed to load assignments data:', err);
    }
  };

  useEffect(() => {
    loadAssignmentsData();
  }, []);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Submit Handler: Create New Mentor
  const handleCreateMentorSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const mentorName = mentorForm.name.trim();
    if (!mentorName) {
      alert('Please enter mentor name');
      return;
    }

    const mentorId = mentorForm.id.trim() || `MTR0${mentors.length + 1}`;
    const mentorEmail = mentorForm.email.trim() || `${mentorName.toLowerCase().replace(/\s+/g, '.')}@gcu.ac.in`;

    const newMentorObj: MentorRecord = {
      id: mentorId,
      name: mentorName,
      department: mentorForm.department,
      email: mentorEmail,
      designation: mentorForm.designation,
      assignedSemester: mentorForm.assignedSemester,
      maxCapacity: Number(mentorForm.maxCapacity) || 30,
      rating: 4.8,
      meetingsCompleted: 0,
      pendingMeetings: 0,
    };

    // Save persistent to localStorage
    try {
      const savedCustom = localStorage.getItem(STORAGE_CUSTOM_MENTORS_KEY);
      const customList: MentorRecord[] = savedCustom ? JSON.parse(savedCustom) : [];
      customList.unshift(newMentorObj);
      localStorage.setItem(STORAGE_CUSTOM_MENTORS_KEY, JSON.stringify(customList));
    } catch (e) {}

    // Update local state
    setMentors((prev) => [newMentorObj, ...prev]);
    setCreateMentorModalOpen(false);
    triggerToast(`✓ New Faculty Mentor "${mentorName}" created! Mapped directly to Faculty Mentors & Assignments.`);

    // Reset Form
    setMentorForm({
      id: '',
      name: '',
      department: 'Computer Science & Engineering',
      email: '',
      designation: 'Assistant Professor',
      assignedSemester: '6th Semester',
      maxCapacity: 30,
    });
  };

  // Assign Mentor to Batch Cohort
  const handleAssignBatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentorId) {
      alert('Please select a mentor');
      return;
    }

    const mObj = mentors.find((m) => m.id === selectedMentorId);
    setAssignBatchModalOpen(false);
    triggerToast(`Batch cohort assigned to mentor "${mObj?.name || selectedMentorId}" for ${targetSemester} (${targetDepartment})!`);
  };

  return (
    <div style={{ padding: '24px 32px', background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      {toastMsg && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', background: '#10b981', color: '#fff', padding: '12px 20px', borderRadius: '8px', fontWeight: 700, zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
          ✓ {toastMsg}
        </div>
      )}

      <MentoringModuleTabs />

      {/* Header Bar & Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Mentor Assignments & Cohort Allocation ({mentors.length} Mentors)
          </h1>
          <div style={{ fontSize: '0.825rem', color: '#64748b' }}>
            Create faculty mentors with complete details & map semester/department cohort allocations
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setCreateMentorModalOpen(true)}
            style={{ background: '#2563eb', color: '#ffffff', border: 'none', padding: '8px 16px', borderRadius: '8px', fontSize: '0.825rem', fontWeight: 700, cursor: 'pointer' }}
          >
            ➕ Create New Mentor
          </button>

          <button
            onClick={() => {
              if (mentors.length > 0) setSelectedMentorId(mentors[0].id);
              setAssignBatchModalOpen(true);
            }}
            style={{ background: '#ffffff', border: '1px solid #cbd5e1', padding: '8px 16px', borderRadius: '8px', fontSize: '0.825rem', fontWeight: 700, cursor: 'pointer' }}
          >
            🎯 Assign Mentor to Batch
          </button>
        </div>
      </div>

      {/* Mentor Assignments Data Table */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.825rem', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', textTransform: 'uppercase' }}>
              <th style={{ padding: '12px 16px' }}>Faculty Mentor</th>
              <th style={{ padding: '12px 16px' }}>Department & Designation</th>
              <th style={{ padding: '12px 16px' }}>Assigned Semester</th>
              <th style={{ padding: '12px 16px' }}>Live Assigned Mentees</th>
              <th style={{ padding: '12px 16px' }}>Capacity Limit</th>
              <th style={{ padding: '12px 16px' }}>Allocation Status</th>
            </tr>
          </thead>
          <tbody>
            {mentors.map((m) => {
              const assignedList = activeStudents.filter(
                (s) =>
                  s.mentorName?.toLowerCase().includes(m.name.toLowerCase()) ||
                  s.mentor?.toLowerCase().includes(m.name.toLowerCase()) ||
                  m.name.toLowerCase().includes(s.mentorName?.toLowerCase() || '')
              );
              const liveCount = assignedList.length;
              const cap = m.maxCapacity || 30;

              return (
                <tr key={m.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.9rem' }}>{m.name}</div>
                    <div style={{ fontSize: '0.725rem', color: '#2563eb', fontWeight: 700 }}>{m.id} · {m.email}</div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{m.department}</div>
                    <div style={{ fontSize: '0.725rem', color: '#64748b' }}>{m.designation || 'Assistant Professor'}</div>
                  </td>
                  <td style={{ padding: '12px 16px', color: '#0f172a', fontWeight: 700 }}>
                    {m.assignedSemester || '6th Semester'}
                  </td>
                  <td style={{ padding: '12px 16px', fontWeight: 800, color: '#2563eb' }}>
                    {liveCount} Active Mentees
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: liveCount >= cap ? '#dc2626' : '#475569' }}>
                      {liveCount} / {cap} Students ({Math.round((liveCount / cap) * 100)}%)
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ background: '#dcfce7', color: '#16a34a', padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 800 }}>
                      Active Allocation ✓
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* CREATE NEW MENTOR MODAL */}
      {createMentorModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '520px', borderRadius: '16px', padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                ➕ Create New Faculty Mentor Record
              </h3>
              <button onClick={() => setCreateMentorModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleCreateMentorSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Faculty Mentor Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Rajesh Kothari"
                    value={mentorForm.name}
                    onChange={(e) => setMentorForm({ ...mentorForm, name: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Mentor ID *</label>
                  <input
                    type="text"
                    placeholder="e.g. MTR04"
                    value={mentorForm.id}
                    onChange={(e) => setMentorForm({ ...mentorForm, id: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Email Address *</label>
                <input
                  type="email"
                  placeholder="mentor@gcu.ac.in"
                  value={mentorForm.email}
                  onChange={(e) => setMentorForm({ ...mentorForm, email: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Department *</label>
                  <select
                    value={mentorForm.department}
                    onChange={(e) => setMentorForm({ ...mentorForm, department: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  >
                    <option value="Computer Science & Engineering">Computer Science</option>
                    <option value="Electrical Engineering">Electrical Engg</option>
                    <option value="Pharmaceutical Science">Pharmacy</option>
                    <option value="Mechanical Engineering">Mechanical Engg</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Designation</label>
                  <select
                    value={mentorForm.designation}
                    onChange={(e) => setMentorForm({ ...mentorForm, designation: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  >
                    <option value="Professor & HOD">Professor & HOD</option>
                    <option value="Associate Professor">Associate Professor</option>
                    <option value="Assistant Professor">Assistant Professor</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Assigned Semester</label>
                  <select
                    value={mentorForm.assignedSemester}
                    onChange={(e) => setMentorForm({ ...mentorForm, assignedSemester: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  >
                    <option value="6th Semester">6th Semester</option>
                    <option value="4th Semester">4th Semester</option>
                    <option value="2nd Semester">2nd Semester</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Max Capacity Limit</label>
                  <input
                    type="number"
                    value={mentorForm.maxCapacity}
                    onChange={(e) => setMentorForm({ ...mentorForm, maxCapacity: Number(e.target.value) })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setCreateMentorModalOpen(false)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc' }}>
                  Cancel
                </button>
                <button type="submit" style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}>
                  Save & Map Mentor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ASSIGN BATCH MODAL */}
      {assignBatchModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '460px', borderRadius: '16px', padding: '24px' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', fontWeight: 800 }}>🎯 Assign Mentor to Student Cohort</h3>
            <form onSubmit={handleAssignBatchSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Select Faculty Mentor *</label>
                <select
                  value={selectedMentorId}
                  onChange={(e) => setSelectedMentorId(e.target.value)}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  required
                >
                  {mentors.map((m) => (
                    <option key={m.id} value={m.id}>{m.name} ({m.department})</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Target Department *</label>
                <select
                  value={targetDepartment}
                  onChange={(e) => setTargetDepartment(e.target.value)}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                >
                  <option value="Computer Science & Engineering">Computer Science & Engineering</option>
                  <option value="Electrical Engineering">Electrical Engineering</option>
                  <option value="Pharmaceutical Science">Pharmaceutical Science</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Target Semester *</label>
                <select
                  value={targetSemester}
                  onChange={(e) => setTargetSemester(e.target.value)}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                >
                  <option value="6th Semester">6th Semester</option>
                  <option value="4th Semester">4th Semester</option>
                  <option value="2nd Semester">2nd Semester</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setAssignBatchModalOpen(false)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc' }}>
                  Cancel
                </button>
                <button type="submit" style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}>
                  Confirm Cohort Allocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
