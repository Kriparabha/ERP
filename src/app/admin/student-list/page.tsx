'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import FeeProgress from '@/components/FeeProgress';
import AdminFeesTabs from '@/components/AdminFeesTabs';

interface Student {
  id: string;
  name: string;
  email: string;
  contact_number: string;
  address: string;
  program: string;
  photo_url: string | null;
  fee_application?: boolean;
  fee_admission?: boolean;
  fee_sem1?: boolean;
  fee_sem2?: boolean;
  fee_sem3?: boolean;
  fee_sem4?: boolean;
  fee_sem5?: boolean;
  fee_sem6?: boolean;
  fee_sem7?: boolean;
  fee_sem8?: boolean;
  is_blocked?: boolean;
  extra_data?: Record<string, any> | string | null;
}

export default function StudentList() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState('All Programs');
  const [error, setError] = useState<string | null>(null);
  
  // Modals state
  const [activeFeeStudent, setActiveFeeStudent] = useState<Student | null>(null);
  const [activeDetailsStudent, setActiveDetailsStudent] = useState<Student | null>(null);

  const [programs, setPrograms] = useState<string[]>([
    'All Programs',
    'Computer Science & Engineering',
    'Business Administration',
    'Mechanical Engineering',
    'Electrical & Electronics Engineering',
    'Information Technology',
    'Biomedical Science',
    'Fine Arts',
    'Data Science & Analytics',
  ]);

  const [courses, setCourses] = useState<any[]>([]);
  const [semesters, setSemesters] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/courses').then(res => res.json()),
      fetch('/api/semesters').then(res => res.json())
    ]).then(([coursesData, semestersData]) => {
      if (coursesData.success && Array.isArray(coursesData.courses)) {
        setCourses(coursesData.courses);
        const list = coursesData.courses.map((c: any) => c.name);
        setPrograms(['All Programs', ...list]);
      }
      if (semestersData.success && Array.isArray(semestersData.semesters)) {
        setSemesters(semestersData.semesters);
      }
    }).catch(err => console.error('Failed to load courses/semesters dynamically:', err));
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const progQuery = programFilter !== 'All Programs' ? `&program=${encodeURIComponent(programFilter)}` : '';
      const searchQuery = search ? `&search=${encodeURIComponent(search)}` : '';
      const res = await fetch(`/api/students?${searchQuery}${progQuery}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch students');
      setStudents(data.students || []);
    } catch (err: any) {
      setError(err.message || 'Error fetching student list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchStudents();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [search, programFilter]);

  const handleToggleBlock = async (studentId: string, currentBlocked: boolean) => {
    // Optimistic UI update
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, is_blocked: !currentBlocked } : s))
    );
    try {
      const res = await fetch(`/api/students/${studentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fees: {
            is_blocked: !currentBlocked,
          },
        }),
      });
      if (!res.ok) throw new Error('Toggle failed');
    } catch (err) {
      alert('Failed to update student block status.');
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, is_blocked: currentBlocked } : s))
      );
    }
  };

  const getFeesPaidStats = (st: Student) => {
    const course = courses.find(c => c.name.toLowerCase() === st.program.toLowerCase());
    
    let feeKeys = [
      'fee_application', 'fee_admission', 'fee_sem1', 'fee_sem2',
      'fee_sem3', 'fee_sem4', 'fee_sem5', 'fee_sem6', 'fee_sem7', 'fee_sem8'
    ];

    if (course) {
      const courseSemesters = semesters.filter(s => s.course_id === course.id);
      feeKeys = ['fee_application', 'fee_admission'];
      courseSemesters.forEach(sem => {
        const match = sem.name.match(/\d+/) || sem.id.match(/\d+/);
        if (match) {
          const num = parseInt(match[0], 10);
          if (num >= 1 && num <= 8) {
            feeKeys.push(`fee_sem${num}`);
          }
        }
      });
      feeKeys.sort((a, b) => {
        const order = ['fee_application', 'fee_admission', 'fee_sem1', 'fee_sem2', 'fee_sem3', 'fee_sem4', 'fee_sem5', 'fee_sem6', 'fee_sem7', 'fee_sem8'];
        return order.indexOf(a) - order.indexOf(b);
      });
    }

    const paidCount = feeKeys.reduce((count, key) => count + (st[key as keyof Student] ? 1 : 0), 0);
    const percentage = feeKeys.length > 0 ? Math.round((paidCount / feeKeys.length) * 100) : 0;
    return { paidCount, total: feeKeys.length, percentage };
  };

  const getCleanExtraData = (st: Student): Record<string, any> => {
    if (!st.extra_data) return {};
    if (typeof st.extra_data === 'string') {
      try {
        return JSON.parse(st.extra_data);
      } catch (_) {
        return {};
      }
    }
    return st.extra_data;
  };

  return (
    <div className="directory-container">
      <AdminFeesTabs />
      <header className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h1>Student Fees Collection List</h1>
          <p className="subtitle">Track registrations, manage payments, and collect fees from imported records.</p>
        </div>
      </header>

      {/* Search & Filters */}
      <div className="directory-filters glass-panel" style={{ display: 'flex', gap: '16px', padding: '16px', marginBottom: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="search-box" style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <input
            type="text"
            className="input-control"
            placeholder="Search by ID, Name, or Email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', paddingLeft: '40px' }}
          />
          <div style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5, pointerEvents: 'none' }}>🔍</div>
        </div>

        <div className="filter-box" style={{ minWidth: '200px' }}>
          <select
            className="input-control"
            value={programFilter}
            onChange={(e) => setProgramFilter(e.target.value)}
            style={{ width: '100%' }}
          >
            {programs.map((prog) => (
              <option key={prog} value={prog}>
                {prog}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="error-message" style={{ marginBottom: '20px' }}>{error}</div>}

      {/* Main Student Table */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        {loading && students.length === 0 ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '60px', flexDirection: 'column', gap: '16px' }}>
            <div className="spinner" style={{ width: '32px', height: '32px', color: 'var(--primary)' }} />
            <span style={{ color: 'var(--text-muted)' }}>Loading student profiles...</span>
          </div>
        ) : students.length === 0 ? (
          <div className="empty-state" style={{ padding: '60px', textAlign: 'center' }}>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>No students registered or imported yet.</p>
            <Link href="/admin/data-entry" className="btn btn-primary" style={{ marginTop: '16px' }}>
              Import Students CSV
            </Link>
          </div>
        ) : (
          <div className="table-container">
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Program</th>
                  <th>Contact Info</th>
                  <th>Portal Access</th>
                  <th>Fee Progress</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((st) => {
                  const stats = getFeesPaidStats(st);
                  return (
                    <tr key={st.id}>
                      <td style={{ fontWeight: '700', color: 'var(--primary)' }}>{st.id}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {st.photo_url ? (
                            <img src={st.photo_url} alt={st.name} className="table-avatar" />
                          ) : (
                            <div className="table-avatar-fallback">{st.name.charAt(0).toUpperCase()}</div>
                          )}
                          <div>
                            <div style={{ fontWeight: '500' }}>{st.name}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{st.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-info">{st.program}</span>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.9rem' }}>📞 {st.contact_number}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          PW: <code>{st.contact_number}@Lol</code>
                        </div>
                      </td>
                      <td>
                        <button
                          onClick={() => handleToggleBlock(st.id, !!st.is_blocked)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: '20px',
                            border: '1px solid',
                            fontSize: '0.78rem',
                            fontWeight: '600',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            transition: 'all 0.2s',
                            borderColor: st.is_blocked ? 'rgba(239, 68, 68, 0.3)' : 'rgba(52, 211, 153, 0.3)',
                            background: st.is_blocked ? 'rgba(239, 68, 68, 0.15)' : 'rgba(52, 211, 153, 0.15)',
                            color: st.is_blocked ? '#ef4444' : '#10b981'
                          }}
                          title={st.is_blocked ? "Click to allow student portal access" : "Click to block student portal access"}
                        >
                          {st.is_blocked ? '🚫 Blocked' : '🟢 Active'}
                        </button>
                      </td>
                      <td>
                        <div style={{ minWidth: '130px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                            <span>{stats.percentage}%</span>
                            <span style={{ color: 'var(--text-muted)' }}>{stats.paidCount}/{stats.total} Paid</span>
                          </div>
                          <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ width: `${stats.percentage}%`, height: '100%', background: 'var(--primary)', borderRadius: '3px' }} />
                          </div>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => setActiveFeeStudent(st)}
                            className="btn btn-primary btn-sm"
                            style={{ padding: '6px 12px' }}
                          >
                            Collect Fee
                          </button>
                          
                          <button
                            onClick={() => setActiveDetailsStudent(st)}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '6px 12px' }}
                          >
                            Details
                          </button>

                          <Link
                            href={`/student?id=${st.id}`}
                            className="btn btn-secondary btn-sm"
                            style={{
                              padding: '6px 12px',
                              background: 'rgba(37, 99, 235, 0.15)',
                              color: '#60a5fa',
                              border: '1px solid rgba(37, 99, 235, 0.2)',
                            }}
                          >
                            Portal
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Fee Progress Modal */}
      {activeFeeStudent && (
        <div className="modal-overlay" style={{ zIndex: 1000 }} onClick={() => {
          setActiveFeeStudent(null);
          fetchStudents(); // Refresh table progress on close
        }}>
          <div className="modal-card glass-panel" style={{ width: '90%', maxWidth: '900px', padding: '24px', cursor: 'default' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h2 style={{ margin: 0 }}>Collect Fees - {activeFeeStudent.name}</h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Student ID: {activeFeeStudent.id} • Phone: {activeFeeStudent.contact_number}
                </p>
              </div>
              <button 
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setActiveFeeStudent(null);
                  fetchStudents();
                }}
              >
                Close
              </button>
            </div>
            
            <div style={{ maxHeight: '70vh', overflowY: 'auto', paddingRight: '4px' }}>
              <FeeProgress
                studentId={activeFeeStudent.id}
                studentProgram={activeFeeStudent.program}
                initialFees={{
                  fee_application: activeFeeStudent.fee_application ?? false,
                  fee_admission: activeFeeStudent.fee_admission ?? false,
                  fee_sem1: activeFeeStudent.fee_sem1 ?? false,
                  fee_sem2: activeFeeStudent.fee_sem2 ?? false,
                  fee_sem3: activeFeeStudent.fee_sem3 ?? false,
                  fee_sem4: activeFeeStudent.fee_sem4 ?? false,
                  fee_sem5: activeFeeStudent.fee_sem5 ?? false,
                  fee_sem6: activeFeeStudent.fee_sem6 ?? false,
                  fee_sem7: activeFeeStudent.fee_sem7 ?? false,
                  fee_sem8: activeFeeStudent.fee_sem8 ?? false,
                }}
                isAdmin={true}
              />
            </div>
          </div>
        </div>
      )}

      {/* Extra Profile Details Modal */}
      {activeDetailsStudent && (
        <div className="modal-overlay" style={{ zIndex: 1000 }} onClick={() => setActiveDetailsStudent(null)}>
          <div className="modal-card glass-panel" style={{ width: '90%', maxWidth: '800px', padding: '24px', cursor: 'default' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h2 style={{ margin: 0 }}>Full Imported Profile Details</h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Metadata captured from system import for {activeDetailsStudent.name}
                </p>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setActiveDetailsStudent(null)}>Close</button>
            </div>

            <div style={{ maxHeight: '60vh', overflowY: 'auto', border: '1px solid var(--card-border)', borderRadius: '8px', padding: '16px', background: 'rgba(0,0,0,0.1)' }}>
              {Object.keys(getCleanExtraData(activeDetailsStudent)).length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>
                  No extra import metadata available. This student was registered manually.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                  {Object.entries(getCleanExtraData(activeDetailsStudent)).map(([key, value]) => (
                    <div key={key} style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {key.replace(/_/g, ' ')}
                      </span>
                      <span style={{ display: 'block', fontSize: '0.9rem', marginTop: '4px', fontWeight: '500', wordBreak: 'break-all' }}>
                        {value?.toString() || '—'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
