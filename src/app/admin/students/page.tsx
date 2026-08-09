'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Student {
  id: string;
  name: string;
  email: string;
  contact_number: string;
  address: string;
  program: string;
  photo_url: string | null;
}

export default function StudentDirectory() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [programFilter, setProgramFilter] = useState('All Programs');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  useEffect(() => {
    fetch('/api/courses')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.courses) && data.courses.length > 0) {
          const list = data.courses.map((c: any) => c.name);
          setPrograms(['All Programs', ...list]);
        }
      })
      .catch(err => console.error('Failed to load courses dynamically:', err));
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const progQuery = programFilter !== 'All Programs' ? `&program=${encodeURIComponent(programFilter)}` : '';
      const searchQuery = search ? `&search=${encodeURIComponent(search)}` : '';
      const res = await fetch(`/api/students?${searchQuery}${progQuery}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch students');
      }
      setStudents(data.students || []);
    } catch (err: any) {
      setError(err.message || 'Error fetching student directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce the search/filter queries slightly
    const delayDebounceFn = setTimeout(() => {
      fetchStudents();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, programFilter]);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete student "${name}" (${id})? This action cannot be undone.`)) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`/api/students/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete student');
      }
      // Remove from UI list instantly
      setStudents((prev) => prev.filter((st) => st.id !== id));
    } catch (err: any) {
      alert(err.message || 'Error occurred while deleting student.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="directory-container">
      <header
        className="page-header"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        <div>
          <h1>Student Directory</h1>
          <p className="subtitle">Search, filter, view details, and manage student enrollments.</p>
        </div>
        <Link href="/admin/add-student" className="btn btn-primary">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            style={{ width: '18px', height: '18px', marginRight: '6px' }}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 019.374 21c-2.331 0-4.512-.645-6.374-1.766z"
            />
          </svg>
          <span>Add Student</span>
        </Link>
      </header>

      {/* Directory Search & Filters Row */}
      <div
        className="directory-filters glass-panel"
        style={{
          display: 'flex',
          gap: '16px',
          padding: '16px',
          marginBottom: '24px',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <div className="search-box" style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <input
            type="text"
            className="input-control"
            placeholder="Search by ID, Name, or Email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', paddingLeft: '40px' }}
          />
          <div
            style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              opacity: 0.5,
              pointerEvents: 'none',
            }}
          >
            🔍
          </div>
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

      {error && <div className="error-message">{error}</div>}

      {/* Directory Table Grid */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        {loading && students.length === 0 ? (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '60px',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div className="spinner" style={{ width: '32px', height: '32px', color: 'var(--primary)' }} />
            <span style={{ color: 'var(--text-muted)' }}>Loading student directory...</span>
          </div>
        ) : students.length === 0 ? (
          <div className="empty-state" style={{ padding: '60px' }}>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>No students found matching the filters.</p>
            <button
              className="btn btn-secondary btn-sm"
              style={{ marginTop: '16px' }}
              onClick={() => {
                setSearch('');
                setProgramFilter('All Programs');
              }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="table-container">
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Program</th>
                  <th>Contact</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((st) => (
                  <tr key={st.id}>
                    <td>
                      {st.photo_url ? (
                        <img src={st.photo_url} alt={st.name} className="table-avatar" />
                      ) : (
                        <div className="table-avatar-fallback">{st.name.charAt(0).toUpperCase()}</div>
                      )}
                    </td>
                    <td style={{ fontWeight: '700', color: 'var(--primary)' }}>{st.id}</td>
                    <td style={{ fontWeight: '500' }}>{st.name}</td>
                    <td>
                      <span className="badge badge-info">{st.program}</span>
                    </td>
                    <td>{st.contact_number}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px', justifyContent: 'flex-end' }}>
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
                        <Link
                          href={`/admin/students/${st.id}`}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '6px 12px' }}
                        >
                          View
                        </Link>
                        <button
                          onClick={() => handleDelete(st.id, st.name)}
                          className="btn btn-danger btn-sm"
                          style={{
                            padding: '6px 12px',
                            background: 'rgba(239, 68, 68, 0.15)',
                            color: '#fca5a5',
                            border: '1px solid rgba(239, 68, 68, 0.2)',
                          }}
                          disabled={deletingId === st.id}
                        >
                          {deletingId === st.id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
