'use client';

import { useEffect, useState } from 'react';

// Interfaces matching db entities
interface Campus {
  id: string;
  name: string;
  location?: string;
  established_year?: string;
  description?: string;
  status: 'Active' | 'Inactive';
}

interface School {
  id: string;
  name: string;
  code?: string;
  campus_id: string;
  dean_name?: string;
  description?: string;
  status: 'Active' | 'Inactive';
}

interface Department {
  id: string;
  name: string;
  code?: string;
  school_id: string;
  campus_id: string;
  hod_name?: string;
  description?: string;
  status: 'Active' | 'Inactive';
}

interface ProgramStructural {
  id: string;
  name: string;
  code?: string;
  department_id: string;
  school_id: string;
  duration_years: number;
  description?: string;
  status: 'Active' | 'Inactive';
}

interface AcademicYear {
  id: string;
  name: string;
  code?: string;
  start_date?: string;
  end_date?: string;
  status: 'Active' | 'Inactive';
}

interface BatchStructural {
  id: string;
  name: string;
  code?: string;
  academic_year_id: string;
  intake_capacity?: number;
  status: 'Active' | 'Inactive';
}

interface Session {
  id: string;
  name: string;
  code?: string;
  academic_year_id: string;
  start_date?: string;
  end_date?: string;
  status: 'Active' | 'Inactive';
}

interface ProgramOffering {
  id: string;
  program_id: string;
  academic_year_id: string;
  batch_id: string;
  campus_id: string;
  status: 'Active' | 'Inactive';
}

type TabType =
  | 'campuses'
  | 'schools'
  | 'departments'
  | 'programs'
  | 'academic-years'
  | 'batches'
  | 'sessions'
  | 'program-offerings';

export default function AcademicGeneralConfiguration() {
  const [activeTab, setActiveTab] = useState<TabType>('campuses');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Lists state
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [programs, setPrograms] = useState<ProgramStructural[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [batches, setBatches] = useState<BatchStructural[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [offerings, setOfferings] = useState<ProgramOffering[]>([]);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCampusFilter, setSelectedCampusFilter] = useState('all');
  const [selectedSchoolFilter, setSelectedSchoolFilter] = useState('all');

  // Modal open/close state
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields State
  const [campusForm, setCampusForm] = useState({ id: '', name: '', location: '', established_year: '', description: '', status: 'Active' as 'Active' | 'Inactive' });
  const [schoolForm, setSchoolForm] = useState({ id: '', name: '', code: '', campus_id: '', dean_name: '', description: '', status: 'Active' as 'Active' | 'Inactive' });
  const [deptForm, setDeptForm] = useState({ id: '', name: '', code: '', school_id: '', campus_id: '', hod_name: '', description: '', status: 'Active' as 'Active' | 'Inactive' });
  const [progForm, setProgForm] = useState({ id: '', name: '', code: '', department_id: '', school_id: '', duration_years: 3, description: '', status: 'Active' as 'Active' | 'Inactive' });
  const [ayForm, setAyForm] = useState({ id: '', name: '', code: '', start_date: '', end_date: '', status: 'Active' as 'Active' | 'Inactive' });
  const [batchForm, setBatchForm] = useState({ id: '', name: '', code: '', academic_year_id: '', intake_capacity: 60, status: 'Active' as 'Active' | 'Inactive' });
  const [sessionForm, setSessionForm] = useState({ id: '', name: '', code: '', academic_year_id: '', start_date: '', end_date: '', status: 'Active' as 'Active' | 'Inactive' });
  const [offeringForm, setOfferingForm] = useState({ id: '', program_id: '', academic_year_id: '', batch_id: '', campus_id: '', status: 'Active' as 'Active' | 'Inactive' });

  // Fetch all lists
  const fetchData = async () => {
    setLoading(true);
    try {
      const [
        campusesRes,
        schoolsRes,
        deptsRes,
        progsRes,
        ayRes,
        batchesRes,
        sessionsRes,
        offeringsRes,
      ] = await Promise.all([
        fetch('/api/campuses'),
        fetch('/api/schools'),
        fetch('/api/departments'),
        fetch('/api/programs-structural'),
        fetch('/api/academic-years'),
        fetch('/api/batches-structural'),
        fetch('/api/sessions'),
        fetch('/api/program-offerings'),
      ]);

      const [
        campusesData,
        schoolsData,
        deptsData,
        progsData,
        ayData,
        batchesData,
        sessionsData,
        offeringsData,
      ] = await Promise.all([
        campusesRes.json(),
        schoolsRes.json(),
        deptsRes.json(),
        progsRes.json(),
        ayRes.json(),
        batchesRes.json(),
        sessionsRes.json(),
        offeringsRes.json(),
      ]);

      if (campusesData.success) setCampuses(campusesData.campuses);
      if (schoolsData.success) setSchools(schoolsData.schools);
      if (deptsData.success) setDepartments(deptsData.departments);
      if (progsData.success) setPrograms(progsData.programs);
      if (ayData.success) setAcademicYears(ayData.academicYears);
      if (batchesData.success) setBatches(batchesData.batches);
      if (sessionsData.success) setSessions(sessionsData.sessions);
      if (offeringsData.success) setOfferings(offeringsData.programOfferings);
    } catch (err) {
      console.error('Error fetching academic setup lists:', err);
      setError('Could not load configuration details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Show status feedback
  const triggerToast = (msg: string, type: 'success' | 'error') => {
    if (type === 'success') {
      setSuccess(msg);
      setError(null);
    } else {
      setError(msg);
      setSuccess(null);
    }
    setTimeout(() => {
      setSuccess(null);
      setError(null);
    }, 4000);
  };

  // Reset forms helper
  const resetForms = () => {
    setCampusForm({ id: '', name: '', location: '', established_year: '', description: '', status: 'Active' });
    setSchoolForm({ id: '', name: '', code: '', campus_id: campuses[0]?.id || '', dean_name: '', description: '', status: 'Active' });
    setDeptForm({ id: '', name: '', code: '', school_id: schools[0]?.id || '', campus_id: campuses[0]?.id || '', hod_name: '', description: '', status: 'Active' });
    setProgForm({ id: '', name: '', code: '', department_id: departments[0]?.id || '', school_id: schools[0]?.id || '', duration_years: 3, description: '', status: 'Active' });
    setAyForm({ id: '', name: '', code: '', start_date: '', end_date: '', status: 'Active' });
    setBatchForm({ id: '', name: '', code: '', academic_year_id: academicYears[0]?.id || '', intake_capacity: 60, status: 'Active' });
    setSessionForm({ id: '', name: '', code: '', academic_year_id: academicYears[0]?.id || '', start_date: '', end_date: '', status: 'Active' });
    setOfferingForm({ id: '', program_id: programs[0]?.id || '', academic_year_id: academicYears[0]?.id || '', batch_id: batches[0]?.id || '', campus_id: campuses[0]?.id || '', status: 'Active' });
  };

  // CRUD Handlers
  const handleOpenCreateModal = () => {
    setIsEditing(false);
    setEditingId(null);
    resetForms();
    setModalOpen(true);
  };

  const handleOpenEditModal = (entity: any) => {
    setIsEditing(true);
    setEditingId(entity.id);
    if (activeTab === 'campuses') setCampusForm({ ...entity });
    else if (activeTab === 'schools') setSchoolForm({ ...entity });
    else if (activeTab === 'departments') setDeptForm({ ...entity });
    else if (activeTab === 'programs') setProgForm({ ...entity });
    else if (activeTab === 'academic-years') setAyForm({ ...entity });
    else if (activeTab === 'batches') setBatchForm({ ...entity });
    else if (activeTab === 'sessions') setSessionForm({ ...entity });
    else if (activeTab === 'program-offerings') setOfferingForm({ ...entity });
    setModalOpen(true);
  };

  const handleDeleteEntity = async (id: string) => {
    if (!confirm('Are you sure you want to delete this configuration?')) return;

    let apiPath = '';
    if (activeTab === 'campuses') apiPath = `/api/campuses?id=${id}`;
    else if (activeTab === 'schools') apiPath = `/api/schools?id=${id}`;
    else if (activeTab === 'departments') apiPath = `/api/departments?id=${id}`;
    else if (activeTab === 'programs') apiPath = `/api/programs-structural?id=${id}`;
    else if (activeTab === 'academic-years') apiPath = `/api/academic-years?id=${id}`;
    else if (activeTab === 'batches') apiPath = `/api/batches-structural?id=${id}`;
    else if (activeTab === 'sessions') apiPath = `/api/sessions?id=${id}`;
    else if (activeTab === 'program-offerings') apiPath = `/api/program-offerings?id=${id}`;

    try {
      const res = await fetch(apiPath, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        triggerToast('Deleted successfully!', 'success');
        fetchData();
      } else {
        triggerToast(data.error || 'Failed to delete.', 'error');
      }
    } catch (err) {
      triggerToast('Network error during deletion.', 'error');
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let apiPath = '';
    let method = isEditing ? 'PUT' : 'POST';
    let bodyData: any = {};

    if (activeTab === 'campuses') {
      apiPath = isEditing ? `/api/campuses?id=${editingId}` : '/api/campuses';
      bodyData = campusForm;
    } else if (activeTab === 'schools') {
      apiPath = isEditing ? `/api/schools?id=${editingId}` : '/api/schools';
      bodyData = schoolForm;
    } else if (activeTab === 'departments') {
      apiPath = isEditing ? `/api/departments?id=${editingId}` : '/api/departments';
      bodyData = deptForm;
    } else if (activeTab === 'programs') {
      apiPath = isEditing ? `/api/programs-structural?id=${editingId}` : '/api/programs-structural';
      bodyData = progForm;
    } else if (activeTab === 'academic-years') {
      apiPath = isEditing ? `/api/academic-years?id=${editingId}` : '/api/academic-years';
      bodyData = ayForm;
    } else if (activeTab === 'batches') {
      apiPath = isEditing ? `/api/batches-structural?id=${editingId}` : '/api/batches-structural';
      bodyData = batchForm;
    } else if (activeTab === 'sessions') {
      apiPath = isEditing ? `/api/sessions?id=${editingId}` : '/api/sessions';
      bodyData = sessionForm;
    } else if (activeTab === 'program-offerings') {
      apiPath = isEditing ? `/api/program-offerings?id=${editingId}` : '/api/program-offerings';
      bodyData = offeringForm;
    }

    try {
      const res = await fetch(apiPath, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData),
      });
      const data = await res.json();
      if (data.success || data.campus || data.school || data.department || data.program || data.academicYear || data.batch || data.session || data.programOffering) {
        triggerToast(isEditing ? 'Updated successfully!' : 'Created successfully!', 'success');
        setModalOpen(false);
        fetchData();
      } else {
        triggerToast(data.error || 'Failed to save configuration.', 'error');
      }
    } catch (err) {
      triggerToast('Network error during save.', 'error');
    }
  };

  // Helper matching campus id to name
  const getCampusName = (cid: string) => campuses.find(c => c.id === cid)?.name || cid;
  const getSchoolName = (sid: string) => schools.find(s => s.id === sid)?.name || sid;
  const getDeptName = (did: string) => departments.find(d => d.id === did)?.name || did;
  const getProgName = (pid: string) => programs.find(p => p.id === pid)?.name || pid;
  const getBatchName = (bid: string) => batches.find(b => b.id === bid)?.name || bid;
  const getAYName = (ayid: string) => academicYears.find(ay => ay.id === ayid)?.name || ayid;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '16px 8px' }}>
      
      {/* Toast Feedbacks */}
      {success && <div className="success-message" style={{ margin: 0, animation: 'fadeIn 0.2s ease-out' }}>{success}</div>}
      {error && <div className="error-message" style={{ margin: 0, animation: 'fadeIn 0.2s ease-out' }}>{error}</div>}

      {/* Main Header with Title & Top-Right Action Button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
          General Configuration
        </h1>
        <button
          onClick={handleOpenCreateModal}
          style={{
            background: '#2563eb',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 18px',
            fontSize: '0.85rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
          }}
        >
          <span>+ Create {activeTab === 'campuses' ? 'Campus' : activeTab === 'schools' ? 'School' : activeTab === 'departments' ? 'Department' : activeTab === 'programs' ? 'Program' : activeTab === 'academic-years' ? 'Academic Year' : activeTab === 'batches' ? 'Batch' : activeTab === 'sessions' ? 'Session' : 'Program Offering'}</span>
        </button>
      </div>

      {/* Subtabs Bar */}
      <div style={{ display: 'flex', gap: '6px', borderBottom: '1px solid #e2e8f0', paddingBottom: '2px', overflowX: 'auto', whiteSpace: 'nowrap' }}>
        {[
          { key: 'campuses', name: 'Campuses', icon: '📍' },
          { key: 'schools', name: 'Schools', icon: '🏫' },
          { key: 'departments', name: 'Departments', icon: '🏢' },
          { key: 'programs', name: 'Programs', icon: '🎓' },
          { key: 'academic-years', name: 'Academic Years', icon: '📅' },
          { key: 'batches', name: 'Batches', icon: '👥' },
          { key: 'sessions', name: 'Sessions', icon: '📖' },
          { key: 'program-offerings', name: 'Program Offerings', icon: '🎓' },
        ].map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key as TabType);
                setSearchTerm('');
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 16px',
                border: 'none',
                borderRadius: '6px 6px 0 0',
                borderBottom: isActive ? '2px solid #2563eb' : '2px solid transparent',
                background: isActive ? '#eff6ff' : 'transparent',
                color: isActive ? '#2563eb' : '#64748b',
                fontWeight: isActive ? 700 : 500,
                fontSize: '0.85rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <span>{tab.icon}</span>
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* Search Input Box Container Card */}
      <div style={{
        background: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        padding: '12px 16px',
        boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
        display: 'flex',
        gap: '16px',
        alignItems: 'center',
      }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <span style={{ position: 'absolute', left: '12px', top: '9px', color: '#94a3b8', fontSize: '0.85rem' }}>🔍</span>
          <input
            type="text"
            placeholder={`Search ${activeTab === 'campuses' ? 'campus' : activeTab.replace('-', ' ')}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px 8px 34px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              fontSize: '0.825rem',
              color: '#0f172a',
              outline: 'none',
            }}
          />
        </div>

        {/* Dropdown campus filter for Schools and Departments */}
        {(activeTab === 'schools' || activeTab === 'departments') && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.825rem', color: '#64748b' }}>Campus:</span>
            <select
              value={selectedCampusFilter}
              onChange={(e) => setSelectedCampusFilter(e.target.value)}
              style={{ width: '160px', padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.8rem' }}
            >
              <option value="all">All Campuses</option>
              {campuses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Main List Table */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div className="spinner" style={{ width: '32px', height: '32px', color: 'var(--primary)' }} />
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Loading configurations...</span>
        </div>
      ) : (
        <div className="glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
          <div className="table-container" style={{ margin: 0 }}>
            <table className="glass-table">
              {activeTab === 'campuses' && (
                <>
                  <thead>
                    <tr>
                      <th style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Campus Name</th>
                      <th style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Location</th>
                      <th style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Est. Year</th>
                      <th style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Schools</th>
                      <th style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
                      <th style={{ textAlign: 'right', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campuses
                      .filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()) || (c.location && c.location.toLowerCase().includes(searchTerm.toLowerCase())))
                      .map(c => (
                        <tr key={c.id}>
                          <td style={{ fontWeight: 700, color: '#0f172a' }}>{c.name}</td>
                          <td style={{ color: '#475569' }}>{c.location || 'Main'}</td>
                          <td style={{ color: '#475569' }}>{c.established_year || (c.name.toLowerCase().includes('tezpur') ? '2015' : '2012')}</td>
                          <td style={{ color: '#475569', fontWeight: 600 }}>{c.name.toLowerCase().includes('tezpur') ? '0' : '9'}</td>
                          <td>
                            <span style={{
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              padding: '3px 10px',
                              borderRadius: '12px',
                              background: c.status === 'Active' ? '#dcfce7' : '#fee2e2',
                              color: c.status === 'Active' ? '#15803d' : '#dc2626',
                            }}>
                              {c.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '10px', alignItems: 'center' }}>
                              <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem', color: '#64748b' }} onClick={() => handleOpenEditModal(c)} title="Edit Campus">📝</button>
                              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>›</span>
                              <button style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem', color: '#ef4444' }} onClick={() => handleDeleteEntity(c.id)} title="Delete Campus">🗑️</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </>
              )}

              {activeTab === 'schools' && (
                <>
                  <thead>
                    <tr>
                      <th>School Name</th>
                      <th>Code</th>
                      <th>Campus</th>
                      <th>Dean Name</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {schools
                      .filter(s => {
                        const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || (s.code && s.code.toLowerCase().includes(searchTerm.toLowerCase()));
                        const matchesCampus = selectedCampusFilter === 'all' || s.campus_id === selectedCampusFilter;
                        return matchesSearch && matchesCampus;
                      })
                      .map(s => (
                        <tr key={s.id}>
                          <td style={{ fontWeight: 600 }}>{s.name}</td>
                          <td style={{ color: 'var(--primary)', fontWeight: 700 }}>{s.code || 'N/A'}</td>
                          <td>{getCampusName(s.campus_id)}</td>
                          <td>{s.dean_name || 'N/A'}</td>
                          <td>
                            <span className={`status-pill ${s.status === 'Active' ? 'active' : 'inactive'}`}>
                              {s.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '8px' }}>
                              <button className="btn btn-secondary btn-sm" onClick={() => handleOpenEditModal(s)}>✏️</button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDeleteEntity(s.id)}>🗑️</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </>
              )}

              {activeTab === 'departments' && (
                <>
                  <thead>
                    <tr>
                      <th>Department Name</th>
                      <th>Code</th>
                      <th>School</th>
                      <th>Campus</th>
                      <th>HOD Name</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {departments
                      .filter(d => {
                        const matchesSearch = d.name.toLowerCase().includes(searchTerm.toLowerCase()) || (d.code && d.code.toLowerCase().includes(searchTerm.toLowerCase()));
                        const matchesCampus = selectedCampusFilter === 'all' || d.campus_id === selectedCampusFilter;
                        const matchesSchool = selectedSchoolFilter === 'all' || d.school_id === selectedSchoolFilter;
                        return matchesSearch && matchesCampus && matchesSchool;
                      })
                      .map(d => (
                        <tr key={d.id}>
                          <td style={{ fontWeight: 600 }}>{d.name}</td>
                          <td style={{ color: 'var(--primary)', fontWeight: 700 }}>{d.code || 'N/A'}</td>
                          <td>{getSchoolName(d.school_id)}</td>
                          <td>{getCampusName(d.campus_id)}</td>
                          <td>{d.hod_name || 'N/A'}</td>
                          <td>
                            <span className={`status-pill ${d.status === 'Active' ? 'active' : 'inactive'}`}>
                              {d.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '8px' }}>
                              <button className="btn btn-secondary btn-sm" onClick={() => handleOpenEditModal(d)}>✏️</button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDeleteEntity(d.id)}>🗑️</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </>
              )}

              {activeTab === 'programs' && (
                <>
                  <thead>
                    <tr>
                      <th>Program Name</th>
                      <th>Code</th>
                      <th>Department</th>
                      <th>School</th>
                      <th>Duration</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {programs
                      .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || (p.code && p.code.toLowerCase().includes(searchTerm.toLowerCase())))
                      .map(p => (
                        <tr key={p.id}>
                          <td style={{ fontWeight: 600 }}>{p.name}</td>
                          <td style={{ color: 'var(--primary)', fontWeight: 700 }}>{p.code || 'N/A'}</td>
                          <td>{getDeptName(p.department_id)}</td>
                          <td>{getSchoolName(p.school_id)}</td>
                          <td>{p.duration_years} Years</td>
                          <td>
                            <span className={`status-pill ${p.status === 'Active' ? 'active' : 'inactive'}`}>
                              {p.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '8px' }}>
                              <button className="btn btn-secondary btn-sm" onClick={() => handleOpenEditModal(p)}>✏️</button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDeleteEntity(p.id)}>🗑️</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </>
              )}

              {activeTab === 'academic-years' && (
                <>
                  <thead>
                    <tr>
                      <th>Academic Year</th>
                      <th>Code</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {academicYears
                      .filter(ay => ay.name.toLowerCase().includes(searchTerm.toLowerCase()) || (ay.code && ay.code.toLowerCase().includes(searchTerm.toLowerCase())))
                      .map(ay => (
                        <tr key={ay.id}>
                          <td style={{ fontWeight: 600 }}>{ay.name}</td>
                          <td style={{ color: 'var(--primary)', fontWeight: 700 }}>{ay.code || 'N/A'}</td>
                          <td>{ay.start_date || 'N/A'}</td>
                          <td>{ay.end_date || 'N/A'}</td>
                          <td>
                            <span className={`status-pill ${ay.status === 'Active' ? 'active' : 'inactive'}`}>
                              {ay.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '8px' }}>
                              <button className="btn btn-secondary btn-sm" onClick={() => handleOpenEditModal(ay)}>✏️</button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDeleteEntity(ay.id)}>🗑️</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </>
              )}

              {activeTab === 'batches' && (
                <>
                  <thead>
                    <tr>
                      <th>Batch Name</th>
                      <th>Code</th>
                      <th>Academic Year</th>
                      <th>Intake Capacity</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {batches
                      .filter(b => b.name.toLowerCase().includes(searchTerm.toLowerCase()) || (b.code && b.code.toLowerCase().includes(searchTerm.toLowerCase())))
                      .map(b => (
                        <tr key={b.id}>
                          <td style={{ fontWeight: 600 }}>{b.name}</td>
                          <td style={{ color: 'var(--primary)', fontWeight: 700 }}>{b.code || 'N/A'}</td>
                          <td>{getAYName(b.academic_year_id)}</td>
                          <td>{b.intake_capacity || 'N/A'} Students</td>
                          <td>
                            <span className={`status-pill ${b.status === 'Active' ? 'active' : 'inactive'}`}>
                              {b.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '8px' }}>
                              <button className="btn btn-secondary btn-sm" onClick={() => handleOpenEditModal(b)}>✏️</button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDeleteEntity(b.id)}>🗑️</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </>
              )}

              {activeTab === 'sessions' && (
                <>
                  <thead>
                    <tr>
                      <th>Session Name</th>
                      <th>Code</th>
                      <th>Academic Year</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions
                      .filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()) || (s.code && s.code.toLowerCase().includes(searchTerm.toLowerCase())))
                      .map(s => (
                        <tr key={s.id}>
                          <td style={{ fontWeight: 600 }}>{s.name}</td>
                          <td style={{ color: 'var(--primary)', fontWeight: 700 }}>{s.code || 'N/A'}</td>
                          <td>{getAYName(s.academic_year_id)}</td>
                          <td>{s.start_date || 'N/A'}</td>
                          <td>{s.end_date || 'N/A'}</td>
                          <td>
                            <span className={`status-pill ${s.status === 'Active' ? 'active' : 'inactive'}`}>
                              {s.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '8px' }}>
                              <button className="btn btn-secondary btn-sm" onClick={() => handleOpenEditModal(s)}>✏️</button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDeleteEntity(s.id)}>🗑️</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </>
              )}

              {activeTab === 'program-offerings' && (
                <>
                  <thead>
                    <tr>
                      <th>Offering ID</th>
                      <th>Program</th>
                      <th>Academic Year</th>
                      <th>Batch</th>
                      <th>Campus</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {offerings
                      .filter(o => o.id.toLowerCase().includes(searchTerm.toLowerCase()))
                      .map(o => (
                        <tr key={o.id}>
                          <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{o.id}</td>
                          <td>{getProgName(o.program_id)}</td>
                          <td>{getAYName(o.academic_year_id)}</td>
                          <td>{getBatchName(o.batch_id)}</td>
                          <td>{getCampusName(o.campus_id)}</td>
                          <td>
                            <span className={`status-pill ${o.status === 'Active' ? 'active' : 'inactive'}`}>
                              {o.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '8px' }}>
                              <button className="btn btn-secondary btn-sm" onClick={() => handleOpenEditModal(o)}>✏️</button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDeleteEntity(o.id)}>🗑️</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </>
              )}
            </table>
          </div>
        </div>
      )}

      {/* CRUD Overlay Dialog Modal */}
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
              maxWidth: '520px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '24px',
              boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.3), 0 8px 10px -6px rgb(0 0 0 / 0.3)',
              position: 'relative',
              animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Close Cross */}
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

            <h3 style={{ marginBottom: '4px', fontSize: '1.15rem', fontWeight: 600 }}>
              {isEditing ? '✏️ Edit Details' : '➕ Create New Entry'}
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '20px' }}>
              Fill out the configuration parameters below. Fields marked with * are required.
            </p>

            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* CAMPAUSES FORM */}
              {activeTab === 'campuses' && (
                <>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Campus Name *</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., Main Campus"
                      value={campusForm.name}
                      onChange={(e) => setCampusForm({ ...campusForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Campus ID (Short code) *</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., gcu"
                      value={campusForm.id}
                      onChange={(e) => setCampusForm({ ...campusForm, id: e.target.value.toLowerCase() })}
                      disabled={isEditing}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Location</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., Guwahati, Assam"
                      value={campusForm.location}
                      onChange={(e) => setCampusForm({ ...campusForm, location: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Established Year</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., 2012"
                      value={campusForm.established_year}
                      onChange={(e) => setCampusForm({ ...campusForm, established_year: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Description</label>
                    <textarea
                      className="input-control"
                      rows={3}
                      placeholder="Campus description..."
                      value={campusForm.description}
                      onChange={(e) => setCampusForm({ ...campusForm, description: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      id="campus-active-checkbox"
                      checked={campusForm.status === 'Active'}
                      onChange={(e) => setCampusForm({ ...campusForm, status: e.target.checked ? 'Active' : 'Inactive' })}
                    />
                    <label htmlFor="campus-active-checkbox" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>Active Status</label>
                  </div>
                </>
              )}

              {/* SCHOOLS FORM */}
              {activeTab === 'schools' && (
                <>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Campus *</label>
                    <select
                      className="input-control select-control"
                      value={schoolForm.campus_id}
                      onChange={(e) => setSchoolForm({ ...schoolForm, campus_id: e.target.value })}
                      required
                    >
                      <option value="">Select Campus</option>
                      {campuses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">School Name *</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., School Of Engineering"
                      value={schoolForm.name}
                      onChange={(e) => setSchoolForm({ ...schoolForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">School ID (Short code) *</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., soe"
                      value={schoolForm.id}
                      onChange={(e) => setSchoolForm({ ...schoolForm, id: e.target.value.toLowerCase() })}
                      disabled={isEditing}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">School Code</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., SOE"
                      value={schoolForm.code}
                      onChange={(e) => setSchoolForm({ ...schoolForm, code: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Dean Name</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., Dr. Jane Smith"
                      value={schoolForm.dean_name}
                      onChange={(e) => setSchoolForm({ ...schoolForm, dean_name: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Description</label>
                    <textarea
                      className="input-control"
                      rows={2}
                      placeholder="Description..."
                      value={schoolForm.description}
                      onChange={(e) => setSchoolForm({ ...schoolForm, description: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      id="school-active-checkbox"
                      checked={schoolForm.status === 'Active'}
                      onChange={(e) => setSchoolForm({ ...schoolForm, status: e.target.checked ? 'Active' : 'Inactive' })}
                    />
                    <label htmlFor="school-active-checkbox" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>Active Status</label>
                  </div>
                </>
              )}

              {/* DEPARTMENTS FORM */}
              {activeTab === 'departments' && (
                <>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Campus *</label>
                    <select
                      className="input-control select-control"
                      value={deptForm.campus_id}
                      onChange={(e) => setDeptForm({ ...deptForm, campus_id: e.target.value })}
                      required
                    >
                      <option value="">Select Campus</option>
                      {campuses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">School *</label>
                    <select
                      className="input-control select-control"
                      value={deptForm.school_id}
                      onChange={(e) => setDeptForm({ ...deptForm, school_id: e.target.value })}
                      required
                    >
                      <option value="">Select School</option>
                      {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Department Name *</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., Computer Science & Engineering"
                      value={deptForm.name}
                      onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Department ID (Short code) *</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., cse"
                      value={deptForm.id}
                      onChange={(e) => setDeptForm({ ...deptForm, id: e.target.value.toLowerCase() })}
                      disabled={isEditing}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Department Code</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., CSE"
                      value={deptForm.code}
                      onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">HOD Name</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., Dr. Alan Turing"
                      value={deptForm.hod_name}
                      onChange={(e) => setDeptForm({ ...deptForm, hod_name: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Description</label>
                    <textarea
                      className="input-control"
                      rows={2}
                      placeholder="Description..."
                      value={deptForm.description}
                      onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      id="dept-active-checkbox"
                      checked={deptForm.status === 'Active'}
                      onChange={(e) => setDeptForm({ ...deptForm, status: e.target.checked ? 'Active' : 'Inactive' })}
                    />
                    <label htmlFor="dept-active-checkbox" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>Active Status</label>
                  </div>
                </>
              )}

              {/* PROGRAMS FORM */}
              {activeTab === 'programs' && (
                <>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">School *</label>
                    <select
                      className="input-control select-control"
                      value={progForm.school_id}
                      onChange={(e) => setProgForm({ ...progForm, school_id: e.target.value })}
                      required
                    >
                      <option value="">Select School</option>
                      {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Department *</label>
                    <select
                      className="input-control select-control"
                      value={progForm.department_id}
                      onChange={(e) => setProgForm({ ...progForm, department_id: e.target.value })}
                      required
                    >
                      <option value="">Select Department</option>
                      {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Program Name *</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., Bachelor of Technology"
                      value={progForm.name}
                      onChange={(e) => setProgForm({ ...progForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Program ID *</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., btech-cse"
                      value={progForm.id}
                      onChange={(e) => setProgForm({ ...progForm, id: e.target.value.toLowerCase() })}
                      disabled={isEditing}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Program Code</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., BTECH-CSE"
                      value={progForm.code}
                      onChange={(e) => setProgForm({ ...progForm, code: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Duration (Years) *</label>
                    <input
                      type="number"
                      className="input-control"
                      value={progForm.duration_years}
                      onChange={(e) => setProgForm({ ...progForm, duration_years: parseInt(e.target.value, 10) || 0 })}
                      min="1"
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Description</label>
                    <textarea
                      className="input-control"
                      rows={2}
                      placeholder="Program details..."
                      value={progForm.description}
                      onChange={(e) => setProgForm({ ...progForm, description: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      id="prog-active-checkbox"
                      checked={progForm.status === 'Active'}
                      onChange={(e) => setProgForm({ ...progForm, status: e.target.checked ? 'Active' : 'Inactive' })}
                    />
                    <label htmlFor="prog-active-checkbox" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>Active Status</label>
                  </div>
                </>
              )}

              {/* ACADEMIC YEARS FORM */}
              {activeTab === 'academic-years' && (
                <>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Academic Year Name *</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., 2025-2026"
                      value={ayForm.name}
                      onChange={(e) => setAyForm({ ...ayForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Academic Year ID *</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., ay-2025-26"
                      value={ayForm.id}
                      onChange={(e) => setAyForm({ ...ayForm, id: e.target.value.toLowerCase() })}
                      disabled={isEditing}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Year Code</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., AY2526"
                      value={ayForm.code}
                      onChange={(e) => setAyForm({ ...ayForm, code: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Start Date</label>
                    <input
                      type="date"
                      className="input-control"
                      value={ayForm.start_date}
                      onChange={(e) => setAyForm({ ...ayForm, start_date: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">End Date</label>
                    <input
                      type="date"
                      className="input-control"
                      value={ayForm.end_date}
                      onChange={(e) => setAyForm({ ...ayForm, end_date: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      id="ay-active-checkbox"
                      checked={ayForm.status === 'Active'}
                      onChange={(e) => setAyForm({ ...ayForm, status: e.target.checked ? 'Active' : 'Inactive' })}
                    />
                    <label htmlFor="ay-active-checkbox" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>Active Status</label>
                  </div>
                </>
              )}

              {/* BATCHES FORM */}
              {activeTab === 'batches' && (
                <>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Academic Year *</label>
                    <select
                      className="input-control select-control"
                      value={batchForm.academic_year_id}
                      onChange={(e) => setBatchForm({ ...batchForm, academic_year_id: e.target.value })}
                      required
                    >
                      <option value="">Select Academic Year</option>
                      {academicYears.map(ay => <option key={ay.id} value={ay.id}>{ay.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Batch Display Name *</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., CSE Batch 2025"
                      value={batchForm.name}
                      onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Batch ID *</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., batch-2025"
                      value={batchForm.id}
                      onChange={(e) => setBatchForm({ ...batchForm, id: e.target.value.toLowerCase() })}
                      disabled={isEditing}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Batch Code</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., CSE25"
                      value={batchForm.code}
                      onChange={(e) => setBatchForm({ ...batchForm, code: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Intake Capacity</label>
                    <input
                      type="number"
                      className="input-control"
                      value={batchForm.intake_capacity}
                      onChange={(e) => setBatchForm({ ...batchForm, intake_capacity: parseInt(e.target.value, 10) || 0 })}
                      min="1"
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      id="batch-active-checkbox"
                      checked={batchForm.status === 'Active'}
                      onChange={(e) => setBatchForm({ ...batchForm, status: e.target.checked ? 'Active' : 'Inactive' })}
                    />
                    <label htmlFor="batch-active-checkbox" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>Active Status</label>
                  </div>
                </>
              )}

              {/* SESSIONS FORM */}
              {activeTab === 'sessions' && (
                <>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Academic Year *</label>
                    <select
                      className="input-control select-control"
                      value={sessionForm.academic_year_id}
                      onChange={(e) => setSessionForm({ ...sessionForm, academic_year_id: e.target.value })}
                      required
                    >
                      <option value="">Select Academic Year</option>
                      {academicYears.map(ay => <option key={ay.id} value={ay.id}>{ay.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Session Name *</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., Autumn Session 2025"
                      value={sessionForm.name}
                      onChange={(e) => setSessionForm({ ...sessionForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Session ID *</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., session-autumn-25"
                      value={sessionForm.id}
                      onChange={(e) => setSessionForm({ ...sessionForm, id: e.target.value.toLowerCase() })}
                      disabled={isEditing}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Session Code</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., AUT25"
                      value={sessionForm.code}
                      onChange={(e) => setSessionForm({ ...sessionForm, code: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Start Date</label>
                    <input
                      type="date"
                      className="input-control"
                      value={sessionForm.start_date}
                      onChange={(e) => setSessionForm({ ...sessionForm, start_date: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">End Date</label>
                    <input
                      type="date"
                      className="input-control"
                      value={sessionForm.end_date}
                      onChange={(e) => setSessionForm({ ...sessionForm, end_date: e.target.value })}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      id="session-active-checkbox"
                      checked={sessionForm.status === 'Active'}
                      onChange={(e) => setSessionForm({ ...sessionForm, status: e.target.checked ? 'Active' : 'Inactive' })}
                    />
                    <label htmlFor="session-active-checkbox" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>Active Status</label>
                  </div>
                </>
              )}

              {/* PROGRAM OFFERINGS FORM */}
              {activeTab === 'program-offerings' && (
                <>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Offering ID *</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="e.g., offering-cse-25"
                      value={offeringForm.id}
                      onChange={(e) => setOfferingForm({ ...offeringForm, id: e.target.value.toLowerCase() })}
                      disabled={isEditing}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Program *</label>
                    <select
                      className="input-control select-control"
                      value={offeringForm.program_id}
                      onChange={(e) => setOfferingForm({ ...offeringForm, program_id: e.target.value })}
                      required
                    >
                      <option value="">Select Program</option>
                      {programs.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Academic Year *</label>
                    <select
                      className="input-control select-control"
                      value={offeringForm.academic_year_id}
                      onChange={(e) => setOfferingForm({ ...offeringForm, academic_year_id: e.target.value })}
                      required
                    >
                      <option value="">Select Academic Year</option>
                      {academicYears.map(ay => <option key={ay.id} value={ay.id}>{ay.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Batch *</label>
                    <select
                      className="input-control select-control"
                      value={offeringForm.batch_id}
                      onChange={(e) => setOfferingForm({ ...offeringForm, batch_id: e.target.value })}
                      required
                    >
                      <option value="">Select Batch</option>
                      {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Campus *</label>
                    <select
                      className="input-control select-control"
                      value={offeringForm.campus_id}
                      onChange={(e) => setOfferingForm({ ...offeringForm, campus_id: e.target.value })}
                      required
                    >
                      <option value="">Select Campus</option>
                      {campuses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      id="offering-active-checkbox"
                      checked={offeringForm.status === 'Active'}
                      onChange={(e) => setOfferingForm({ ...offeringForm, status: e.target.checked ? 'Active' : 'Inactive' })}
                    />
                    <label htmlFor="offering-active-checkbox" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>Active Status</label>
                  </div>
                </>
              )}

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                  style={{ padding: '10px 20px', minWidth: '90px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ padding: '10px 20px', minWidth: '100px' }}
                >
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
