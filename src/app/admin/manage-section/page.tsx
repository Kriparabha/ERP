'use client';

import { useEffect, useState } from 'react';

interface Section {
  id: string;
  name: string;
  batchId: string;
  courseId: string;
  roomNo?: string;
  facultyName?: string;
  studentCount: number;
}

export default function ManageSectionPage() {
  const [sections, setSections] = useState<Section[]>([
    { id: 'sec-a', name: 'Section A', batchId: '2025', courseId: 'cse', roomNo: 'Block B - 302', facultyName: 'Dr. H. Barua', studentCount: 30 },
    { id: 'sec-b', name: 'Section B', batchId: '2025', courseId: 'cse', roomNo: 'Block B - 303', facultyName: 'Dr. M. Saikia', studentCount: 28 },
    { id: 'sec-c', name: 'Section A', batchId: '2026', courseId: 'civil', roomNo: 'Block C - 105', facultyName: 'Prof. J. Bora', studentCount: 22 },
  ]);

  const [batches, setBatches] = useState<{ id: string; name: string }[]>([]);
  const [courses, setCourses] = useState<{ id: string; name: string }[]>([]);

  // Search & Form
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: 'Section A', batchId: '2025', courseId: 'cse', roomNo: '', facultyName: '', studentCount: 30 });

  useEffect(() => {
    // Fetch batches & courses for dropdown selections
    fetch('/api/batches')
      .then(res => res.json())
      .then(data => {
        if (data.success) setBatches(data.batches || []);
      });

    fetch('/api/courses')
      .then(res => res.json())
      .then(data => {
        if (data.success) setCourses(data.courses || []);
      });
  }, []);

  const handleOpenCreateModal = () => {
    setIsEditing(false);
    setForm({ name: 'Section A', batchId: batches[0]?.id || '2025', courseId: courses[0]?.id || 'cse', roomNo: '', facultyName: '', studentCount: 30 });
    setModalOpen(true);
  };

  const handleOpenEditModal = (sec: Section) => {
    setIsEditing(true);
    setEditingId(sec.id);
    setForm({
      name: sec.name,
      batchId: sec.batchId,
      courseId: sec.courseId,
      roomNo: sec.roomNo || '',
      facultyName: sec.facultyName || '',
      studentCount: sec.studentCount,
    });
    setModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this section?')) {
      setSections(prev => prev.filter(s => s.id !== id));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing && editingId) {
      setSections(prev => prev.map(s => s.id === editingId ? { ...s, ...form } : s));
    } else {
      const newSec: Section = {
        id: `sec-${Date.now()}`,
        ...form,
      };
      setSections(prev => [...prev, newSec]);
    }
    setModalOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '4px' }}>Section Management</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Create and organize class divisions or sections for active student batches.</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenCreateModal}>
          + Create Section
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <input
            type="text"
            className="input-control"
            placeholder="Search section name or faculty..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '32px' }}
          />
          <span style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-muted)' }}>🔍</span>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="table-container" style={{ margin: 0 }}>
          <table className="glass-table">
            <thead>
              <tr>
                <th>Section Name</th>
                <th>Program/Course</th>
                <th>Academic Batch</th>
                <th>Room Number</th>
                <th>Faculty In-Charge</th>
                <th>Students Count</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sections
                .filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()) || (s.facultyName && s.facultyName.toLowerCase().includes(searchTerm.toLowerCase())))
                .map(s => {
                  const courseName = courses.find(c => c.id === s.courseId)?.name || s.courseId.toUpperCase();
                  const batchName = batches.find(b => b.id === s.batchId)?.name || s.batchId;
                  return (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 600 }}>{s.name}</td>
                      <td>{courseName}</td>
                      <td>{batchName}</td>
                      <td>{s.roomNo || 'N/A'}</td>
                      <td>{s.facultyName || 'N/A'}</td>
                      <td>{s.studentCount} Students</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => handleOpenEditModal(s)}>✏️</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(4px)',
            animation: 'fadeIn 0.2s ease-out',
          }}
        >
          <div
            className="glass-panel"
            style={{
              width: '100%',
              maxWidth: '460px',
              padding: '24px',
              boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.3)',
              position: 'relative',
              animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <button
              onClick={() => setModalOpen(false)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                border: 'none',
                background: 'transparent',
                color: 'var(--text-muted)',
                fontSize: '1.25rem',
                cursor: 'pointer',
              }}
            >
              ✕
            </button>

            <h3 style={{ marginBottom: '16px', fontSize: '1.1rem', fontWeight: 600 }}>
              {isEditing ? '✏️ Edit Section' : '➕ Create New Section'}
            </h3>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Section Name *</label>
                <input
                  type="text"
                  className="input-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Program/Course *</label>
                <select
                  className="input-control select-control"
                  value={form.courseId}
                  onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                  required
                >
                  {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Batch *</label>
                <select
                  className="input-control select-control"
                  value={form.batchId}
                  onChange={(e) => setForm({ ...form, batchId: e.target.value })}
                  required
                >
                  {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Room Number</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="e.g. Block B - 302"
                  value={form.roomNo}
                  onChange={(e) => setForm({ ...form, roomNo: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Faculty In-Charge</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="e.g. Dr. H. Barua"
                  value={form.facultyName}
                  onChange={(e) => setForm({ ...form, facultyName: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Student Capacity</label>
                <input
                  type="number"
                  className="input-control"
                  value={form.studentCount}
                  onChange={(e) => setForm({ ...form, studentCount: parseInt(e.target.value, 10) || 0 })}
                  min="0"
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Save Changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
