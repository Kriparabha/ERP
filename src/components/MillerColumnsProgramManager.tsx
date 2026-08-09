'use client';

import { useState } from 'react';

interface Program {
  id: string;
  name: string;
  code: string;
  department: string;
  status: 'ACTIVE' | 'INACTIVE';
  duration?: string;
  quota?: string;
}

interface Batch {
  id: string;
  name: string;
  intake: string;
  session: string;
}

interface Term {
  id: string;
  name: string;
  code: string;
  status: 'ACTIVE' | 'INACTIVE';
  sessionName: string;
  sequenceNo: number;
}

interface CourseItem {
  id: string;
  code: string;
  name: string;
  credits: number;
  type: string;
}

export default function MillerColumnsProgramManager() {
  // Level 1 Programs state
  const [programs, setPrograms] = useState<Program[]>([
    {
      id: 'p1',
      name: 'B. Tech in Computer Science and Engineering (Working Professionals)',
      code: '3918',
      department: 'Department of Computer Science and Engineering',
      status: 'ACTIVE',
      duration: '4 Years',
      quota: 'Disabled',
    },
    {
      id: 'p2',
      name: 'B. Tech in Electrical Engineering (Working Professionals)',
      code: '3908',
      department: 'Department of Electrical Engineering',
      status: 'ACTIVE',
      duration: '4 Years',
      quota: 'Disabled',
    },
    {
      id: 'p3',
      name: 'B.Pharm (Practice)',
      code: '3022',
      department: 'School of Pharmaceutical Science - G',
      status: 'INACTIVE',
      duration: '2 Years',
      quota: 'Enabled',
    },
    {
      id: 'p4',
      name: 'B.Pharm - Guwahati',
      code: '3021',
      department: 'School of Pharmaceutical Science - G',
      status: 'ACTIVE',
      duration: '4 Years',
      quota: 'Enabled',
    },
    {
      id: 'p5',
      name: 'B.Pharm - Guwahati (Lateral)',
      code: '3321',
      department: 'School of Pharmaceutical Science - G',
      status: 'ACTIVE',
      duration: '3 Years',
      quota: 'Enabled',
    },
    {
      id: 'p6',
      name: 'B.Pharm - Tezpur',
      code: '3033',
      department: 'School of Pharmaceutical Science - T',
      status: 'ACTIVE',
      duration: '4 Years',
      quota: 'Enabled',
    },
    {
      id: 'p7',
      name: 'B.Pharm - Tezpur (Lateral)',
      code: '3333',
      department: 'School of Pharmaceutical Science - T',
      status: 'ACTIVE',
      duration: '3 Years',
      quota: 'Enabled',
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(programs[0]);

  // Level 2 Batches state
  const [batches, setBatches] = useState<Batch[]>([
    { id: 'b1', name: '2026 (Monsoon)', intake: '2026-2027', session: 'Session Monsoon' },
    { id: 'b2', name: '2025 (Monsoon)', intake: '2025-2028', session: 'Session Monsoon' },
    { id: 'b3', name: '2024 (Winter)', intake: '2024-2025', session: 'Session Winter' },
    { id: 'b4', name: '2024 (Monsoon)', intake: '2024-2025', session: 'Session Monsoon' },
    { id: 'b5', name: '2023 (Monsoon)', intake: '2023-2024', session: 'Session Monsoon' },
  ]);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(batches[0]);

  // Level 3 Terms state
  const [terms, setTerms] = useState<Term[]>([
    {
      id: 't1',
      name: '3rd Semester',
      code: '#3',
      status: 'ACTIVE',
      sessionName: '2026-2027 · Monsoon (#1)',
      sequenceNo: 3,
    },
  ]);
  const [selectedTerm, setSelectedTerm] = useState<Term | null>(null);
  const [editingTermId, setEditingTermId] = useState<string | null>(null);
  const [editingSessionValue, setEditingSessionValue] = useState('2026-2027 · Monsoon (#1)');

  // Level 4 Courses state
  const [courses, setCourses] = useState<CourseItem[]>([
    { id: 'c1', code: 'CS301', name: 'Data Structures & Algorithms', credits: 4, type: 'Core Theory' },
    { id: 'c2', code: 'CS302', name: 'Computer Organization & Architecture', credits: 4, type: 'Core Theory' },
    { id: 'c3', code: 'CS303P', name: 'Data Structures Lab', credits: 2, type: 'Practical Lab' },
    { id: 'c4', code: 'MA301', name: 'Discrete Mathematics', credits: 3, type: 'Elective' },
  ]);

  // Session options for dropdown selector
  const sessionOptions = [
    '2026-2027 · Monsoon (#1)',
    '2025-2026 · Winter (#1)',
    '2025-2026 · Monsoon (#1)',
    '2024-2025 · Monsoon (#1)',
    '2024-2025 · Winter (#1)',
    '2023-2024 · Winter (#1)',
    '2023-2024 · Monsoon (#1)',
  ];

  // Filtered Programs list
  const filteredPrograms = programs.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.code.includes(searchTerm) ||
      p.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectProgram = (program: Program) => {
    setSelectedProgram(program);
    setSelectedBatch(batches[0] || null);
    setSelectedTerm(null);
  };

  const handleSelectBatch = (batch: Batch) => {
    setSelectedBatch(batch);
    setSelectedTerm(null);
  };

  const handleSelectTerm = (term: Term) => {
    setSelectedTerm(term);
  };

  const handleAddBatch = () => {
    const newYear = new Date().getFullYear() + 1;
    const newBatch: Batch = {
      id: `b${Date.now()}`,
      name: `${newYear} (Monsoon)`,
      intake: `${newYear}-${newYear + 1}`,
      session: 'Session Monsoon',
    };
    setBatches([newBatch, ...batches]);
  };

  const handleDeleteBatch = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setBatches(batches.filter((b) => b.id !== id));
    if (selectedBatch?.id === id) {
      setSelectedBatch(null);
      setSelectedTerm(null);
    }
  };

  const handleAddTerm = () => {
    const nextSemNo = terms.length + 1;
    const newTerm: Term = {
      id: `t${Date.now()}`,
      name: `${nextSemNo}th Semester`,
      code: `#${nextSemNo}`,
      status: 'ACTIVE',
      sessionName: '2026-2027 · Monsoon (#1)',
      sequenceNo: nextSemNo,
    };
    setTerms([...terms, newTerm]);
  };

  const handleDeleteTerm = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTerms(terms.filter((t) => t.id !== id));
    if (selectedTerm?.id === id) {
      setSelectedTerm(null);
    }
  };

  const handleToggleTermStatus = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTerms(
      terms.map((t) => (t.id === id ? { ...t, status: t.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' } : t))
    );
  };

  const handleSaveSessionEdit = (termId: string) => {
    setTerms(
      terms.map((t) => (t.id === termId ? { ...t, sessionName: editingSessionValue } : t))
    );
    setEditingTermId(null);
  };

  return (
    <div style={{ fontFamily: "'Inter', -apple-system, sans-serif", color: '#0f172a', width: '100%' }}>
      
      {/* Top Header & Breadcrumb Bar */}
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 4px 0', color: '#0f172a' }}>
          Programs
        </h1>
        <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '16px' }}>
          Navigate left to right — Program → Batch → Term → Courses & sections
        </div>

        {/* Selected Breadcrumb Pills */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          {selectedProgram && (
            <div style={{ padding: '4px 12px', borderRadius: '16px', background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1d4ed8', fontSize: '0.775rem', fontWeight: 700 }}>
              {selectedProgram.name.length > 35 ? selectedProgram.name.substring(0, 35) + '...' : selectedProgram.name}
            </div>
          )}
          {selectedBatch && (
            <>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>›</span>
              <div style={{ padding: '4px 12px', borderRadius: '16px', background: '#f3e8ff', border: '1px solid #e9d5ff', color: '#7e22ce', fontSize: '0.775rem', fontWeight: 700 }}>
                {selectedBatch.name}
              </div>
            </>
          )}
          {selectedTerm && (
            <>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>›</span>
              <div style={{ padding: '4px 12px', borderRadius: '16px', background: '#fef3c7', border: '1px solid #fde68a', color: '#b45309', fontSize: '0.775rem', fontWeight: 700 }}>
                {selectedTerm.name}
              </div>
            </>
          )}
        </div>
      </div>

      {/* 4-Column Equal-Height Grid Container with Chevrons */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(280px, 310px) 16px minmax(220px, 250px) 16px minmax(240px, 270px) 16px minmax(320px, 1fr)',
        alignItems: 'stretch',
      }}>
        
        {/* ================= COLUMN 1: LEVEL 1 PROGRAM ================= */}
        <div style={{
          background: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          display: 'flex',
          flexDirection: 'column',
          height: '630px',
          overflow: 'hidden',
        }}>
          {/* Column Header */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', borderLeft: '4px solid #2563eb', flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#2563eb', background: '#dbeafe', padding: '2px 8px', borderRadius: '10px' }}>
                  LEVEL 1
                </span>
                <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>{filteredPrograms.length}</span>
              </div>
              <button
                onClick={() => setSearchTerm('')}
                title="Refresh Programs"
                style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '0.9rem' }}
              >
                🔄
              </button>
            </div>
            <h3 style={{ margin: '6px 0 2px 0', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
              Program
            </h3>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Search & select</div>
          </div>

          {/* Search Bar */}
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9', flexShrink: 0 }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>Find program</div>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '10px', top: '9px', fontSize: '0.85rem', color: '#94a3b8' }}>🔍</span>
              <input
                type="text"
                placeholder="Name, code, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 10px 8px 30px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.8rem',
                  outline: 'none',
                }}
              />
            </div>
            <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '6px' }}>
              {filteredPrograms.length} programs
            </div>
          </div>

          {/* Programs Scrollable List */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '6px 0' }}>
            {filteredPrograms.map((p) => {
              const isSelected = selectedProgram?.id === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => handleSelectProgram(p)}
                  style={{
                    padding: '12px 16px',
                    borderLeft: isSelected ? '4px solid #2563eb' : '4px solid transparent',
                    background: isSelected ? '#eff6ff' : 'transparent',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    borderBottom: '1px solid #f8fafc',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                  onMouseOver={(e) => {
                    if (!isSelected) e.currentTarget.style.background = '#f8fafc';
                  }}
                  onMouseOut={(e) => {
                    if (!isSelected) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <div style={{ flex: 1, paddingRight: '8px' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: isSelected ? '#1d4ed8' : '#0f172a', lineHeight: '1.3' }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: '0.725rem', color: '#64748b', marginTop: '4px' }}>
                      {p.code} · {p.department}
                    </div>
                    <div style={{ marginTop: '6px' }}>
                      <span
                        style={{
                          fontSize: '0.65rem',
                          fontWeight: 800,
                          padding: '2px 6px',
                          borderRadius: '4px',
                          background: p.status === 'ACTIVE' ? '#dcfce7' : '#f1f5f9',
                          color: p.status === 'ACTIVE' ? '#15803d' : '#64748b',
                        }}
                      >
                        {p.status}
                      </span>
                    </div>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: isSelected ? '#2563eb' : '#cbd5e1' }}>›</span>
                </div>
              );
            })}
          </div>

          {/* Selected Program Details Card at Bottom of Column 1 */}
          {selectedProgram && (
            <div style={{ padding: '16px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span style={{ fontSize: '1.2rem' }}>🎓</span>
                <div>
                  <div style={{ fontSize: '0.825rem', fontWeight: 800, color: '#0f172a' }}>{selectedProgram.name}</div>
                  <span
                    style={{
                      fontSize: '0.65rem',
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: '4px',
                      background: selectedProgram.status === 'ACTIVE' ? '#dcfce7' : '#f1f5f9',
                      color: selectedProgram.status === 'ACTIVE' ? '#15803d' : '#64748b',
                    }}
                  >
                    {selectedProgram.status}
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '0.725rem', color: '#475569' }}>
                <div>Code: <strong style={{ color: '#0f172a' }}>{selectedProgram.code}</strong></div>
                <div>Duration: <strong style={{ color: '#0f172a' }}>{selectedProgram.duration || '—'}</strong></div>
                <div style={{ gridColumn: 'span 2' }}>
                  Dept: <strong style={{ color: '#0f172a' }}>{selectedProgram.department}</strong>
                </div>
                <div>Quota: <strong style={{ color: '#0f172a' }}>{selectedProgram.quota || 'Disabled'}</strong></div>
              </div>
            </div>
          )}
        </div>

        {/* Separator 1 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cbd5e1', fontSize: '1rem', fontWeight: 700 }}>
          ›
        </div>

        {/* ================= COLUMN 2: LEVEL 2 BATCH ================= */}
        <div style={{
          background: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          display: 'flex',
          flexDirection: 'column',
          height: '630px',
          overflow: 'hidden',
        }}>
          {/* Column Header */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', borderLeft: '4px solid #9333ea', flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#9333ea', background: '#f3e8ff', padding: '2px 8px', borderRadius: '10px' }}>
                  LEVEL 2
                </span>
                <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>{selectedProgram ? batches.length : 0}</span>
              </div>
              {selectedProgram && (
                <button
                  onClick={handleAddBatch}
                  title="Add New Batch"
                  style={{ background: '#f3e8ff', border: '1px solid #e9d5ff', color: '#7e22ce', borderRadius: '6px', padding: '2px 8px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  + Add
                </button>
              )}
            </div>
            <h3 style={{ margin: '6px 0 2px 0', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
              Batch
            </h3>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Intake cohort</div>
          </div>

          {/* Batches Scrollable Content List */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
            {!selectedProgram ? (
              <div style={{ padding: '60px 20px', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
                Select a program first.
              </div>
            ) : (
              batches.map((b) => {
                const isSelected = selectedBatch?.id === b.id;
                return (
                  <div
                    key={b.id}
                    onClick={() => handleSelectBatch(b)}
                    style={{
                      padding: '12px 16px',
                      borderLeft: isSelected ? '4px solid #9333ea' : '4px solid transparent',
                      background: isSelected ? '#f3e8ff' : 'transparent',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      borderBottom: '1px solid #f8fafc',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                    onMouseOver={(e) => {
                      if (!isSelected) e.currentTarget.style.background = '#f8fafc';
                    }}
                    onMouseOut={(e) => {
                      if (!isSelected) e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 800, color: isSelected ? '#7e22ce' : '#0f172a' }}>
                        {b.name}
                      </div>
                      <div style={{ fontSize: '0.725rem', color: '#64748b', marginTop: '3px' }}>
                        Intake {b.intake} · {b.session}
                      </div>
                    </div>

                    <button
                      onClick={(e) => handleDeleteBatch(b.id, e)}
                      title="Delete Batch"
                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.9rem', opacity: 0.7 }}
                      onMouseOver={(e) => (e.currentTarget.style.opacity = '1')}
                      onMouseOut={(e) => (e.currentTarget.style.opacity = '0.7')}
                    >
                      🗑️
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Separator 2 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cbd5e1', fontSize: '1rem', fontWeight: 700 }}>
          ›
        </div>

        {/* ================= COLUMN 3: LEVEL 3 TERM ================= */}
        <div style={{
          background: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          display: 'flex',
          flexDirection: 'column',
          height: '630px',
          overflow: 'hidden',
        }}>
          {/* Column Header */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', borderLeft: '4px solid #ea580c', flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#ea580c', background: '#ffedd5', padding: '2px 8px', borderRadius: '10px' }}>
                  LEVEL 3
                </span>
                <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>{selectedBatch ? terms.length : 0}</span>
              </div>
              {selectedBatch && (
                <button
                  onClick={handleAddTerm}
                  style={{
                    background: '#2563eb',
                    border: 'none',
                    color: '#ffffff',
                    borderRadius: '6px',
                    padding: '4px 10px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  + Add
                </button>
              )}
            </div>
            <h3 style={{ margin: '6px 0 2px 0', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
              Term
            </h3>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Semester / year slot</div>
          </div>

          {/* Terms Scrollable Content List */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
            {!selectedBatch ? (
              <div style={{ padding: '60px 20px', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>
                Select a batch first.
              </div>
            ) : (
              terms.map((t) => {
                const isSelected = selectedTerm?.id === t.id;
                const isEditing = editingTermId === t.id;

                return (
                  <div
                    key={t.id}
                    onClick={() => handleSelectTerm(t)}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      border: isSelected ? '1px solid #ea580c' : '1px solid #e2e8f0',
                      background: isSelected ? '#fff7ed' : '#ffffff',
                      marginBottom: '10px',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0f172a' }}>{t.name}</span>
                        <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>{t.code}</span>
                        <span
                          style={{
                            fontSize: '0.625rem',
                            fontWeight: 800,
                            padding: '2px 6px',
                            borderRadius: '4px',
                            background: t.status === 'ACTIVE' ? '#dcfce7' : '#f1f5f9',
                            color: t.status === 'ACTIVE' ? '#15803d' : '#64748b',
                          }}
                        >
                          {t.status}
                        </span>
                      </div>

                      {/* Term Action Icons */}
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingTermId(isEditing ? null : t.id);
                            setEditingSessionValue(t.sessionName);
                          }}
                          title="Edit Session Dropdown"
                          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem' }}
                        >
                          ✏️
                        </button>
                        <button
                          onClick={(e) => handleToggleTermStatus(t.id, e)}
                          title="Toggle Active/Inactive Status"
                          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem' }}
                        >
                          👁️
                        </button>
                        <button
                          onClick={(e) => handleDeleteTerm(t.id, e)}
                          title="Delete Term"
                          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', color: '#ef4444' }}
                        >
                          🗑️
                        </button>
                      </div>
                    </div>

                    <div style={{ fontSize: '0.75rem', color: '#4338ca', fontWeight: 600, marginTop: '4px' }}>
                      {t.sessionName}
                    </div>

                    {/* Inline Session Dropdown Selector when Editing */}
                    {isEditing && (
                      <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed #cbd5e1' }} onClick={(e) => e.stopPropagation()}>
                        <select
                          value={editingSessionValue}
                          onChange={(e) => setEditingSessionValue(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '7px 10px',
                            borderRadius: '6px',
                            border: '1px solid #2563eb',
                            fontSize: '0.775rem',
                            outline: 'none',
                            marginBottom: '8px',
                          }}
                        >
                          {sessionOptions.map((opt, idx) => (
                            <option key={idx} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => handleSaveSessionEdit(t.id)}
                          style={{
                            padding: '4px 12px',
                            borderRadius: '6px',
                            background: '#2563eb',
                            border: 'none',
                            color: '#ffffff',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          Done
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Separator 3 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cbd5e1', fontSize: '1rem', fontWeight: 700 }}>
          ›
        </div>

        {/* ================= COLUMN 4: LEVEL 4 COURSES & SECTIONS ================= */}
        <div style={{
          background: '#ffffff',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          display: 'flex',
          flexDirection: 'column',
          height: '630px',
          overflow: 'hidden',
        }}>
          {/* Column Header */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', borderLeft: '4px solid #16a34a', flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#16a34a', background: '#dcfce7', padding: '2px 8px', borderRadius: '10px' }}>
                LEVEL 4
              </span>
              {selectedTerm && (
                <button
                  onClick={() => {
                    const newCourse: CourseItem = {
                      id: `c${Date.now()}`,
                      code: `CS${300 + courses.length + 1}`,
                      name: 'New Academic Course Subject',
                      credits: 3,
                      type: 'Theory',
                    };
                    setCourses([...courses, newCourse]);
                  }}
                  style={{ background: '#16a34a', border: 'none', color: '#ffffff', borderRadius: '6px', padding: '4px 10px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  + Add Course
                </button>
              )}
            </div>
            <h3 style={{ margin: '6px 0 2px 0', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
              Courses & sections
            </h3>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Catalog courses & sections</div>
          </div>

          {/* Courses & Sections Content Area */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
            {!selectedTerm ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '320px', textAlign: 'center' }}>
                <div style={{ display: 'flex', gap: '6px', fontSize: '0.75rem', color: '#64748b', marginBottom: '12px' }}>
                  <span style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: '6px' }}>Program</span>
                  <span>→</span>
                  <span style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: '6px' }}>Batch</span>
                  <span>→</span>
                  <span style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: '6px' }}>Term</span>
                  <span>→</span>
                  <span style={{ background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>Courses</span>
                </div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', marginBottom: '6px' }}>
                  Select a term to manage curriculum
                </div>
                <div style={{ fontSize: '0.775rem', color: '#94a3b8', maxWidth: '320px', lineHeight: '1.4' }}>
                  Work left to right — each panel unlocks the next level in the hierarchy.
                </div>
              </div>
            ) : (
              <div>
                <h4 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>
                  {selectedTerm.name} Curriculum Courses ({courses.length})
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {courses.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        padding: '14px 16px',
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        background: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#2563eb', background: '#eff6ff', padding: '2px 6px', borderRadius: '4px' }}>
                            {c.code}
                          </span>
                          <span style={{ fontSize: '0.875rem', fontWeight: 800, color: '#0f172a' }}>{c.name}</span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
                          Credits: {c.credits} · Type: {c.type}
                        </div>
                      </div>

                      <button
                        onClick={() => setCourses(courses.filter((item) => item.id !== c.id))}
                        title="Remove Course"
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.9rem' }}
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
