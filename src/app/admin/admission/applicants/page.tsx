'use client';

import { useState, useEffect } from 'react';
import CandidateDetailModal, { CandidateApplicant } from '@/components/CandidateDetailModal';

interface DocumentInfo {
  id: string;
  title: string;
  filename: string;
  file_url: string;
  uploaded_by: string;
  uploaded_at: string;
}

interface Applicant {
  id: string;
  student_id: string;
  name: string;
  email: string;
  contact_number: string;
  address: string;
  priority_1: string;
  priority_2: string;
  priority_3: string;
  status: string;
  paid: boolean;
  created_at: string;
  document_status: string;
  applicant_status: string;
  remarks?: string;
  verified_documents?: string;
  documents?: DocumentInfo[];
  reg_number?: string;
  sent_to_hod?: boolean;
  adm_council_count?: number;
  hod_count?: number;
  selected_date?: string;
}

export default function ApplicantsListPage() {
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<Applicant | null>(null);

  
  // State variables from requirements
  const [search, setSearch] = useState('');
  const [activeStatuses, setActiveStatuses] = useState<string[]>([]);
  const [filterProbable, setFilterProbable] = useState(false);
  const [stepFilter, setStepFilter] = useState('All');
  const [remarkFilter, setRemarkFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [viewMode, setViewMode] = useState<'name' | 'program'>('name');

  // Sorting State
  const [sortField, setSortField] = useState<'created_at' | 'adm_council_count' | 'hod_count' | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    fetchApplicants();
  }, []);

  async function fetchApplicants() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admission/applicants');
      const data = await res.json();
      if (data.success) {
        setApplicants(data.applicants || []);
      } else {
        setError(data.error || 'Failed to retrieve applicants list.');
      }
    } catch (err) {
      setError('An error occurred while loading applicants.');
    } finally {
      setLoading(false);
    }
  }

  // PATCH dispatcher to dynamically update counters or Hod states
  async function handleUpdateApplicant(id: string, updates: Partial<Applicant>) {
    try {
      const res = await fetch('/api/admission/applicants', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...updates }),
      });
      const data = await res.json();
      if (data.success) {
        setApplicants(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
      }
    } catch (err) {
      console.error('Failed to update applicant:', err);
    }
  }

  // Toggle status filters
  const handleToggleStatus = (statusName: string) => {
    setActiveStatuses(prev => {
      if (prev.includes(statusName)) {
        return prev.filter(s => s !== statusName);
      } else {
        return [...prev, statusName];
      }
    });
  };

  // CSV Export handler
  const handleExportCSV = () => {
    const headers = ['S.No', 'Name', 'Email', 'Phone', 'Reg Number', 'Registration Date', 'Intake Step', 'Admissions Status', 'Selected Program', 'Sent To HOD', 'Adm Council Count', 'HOD Count'];
    const rows = sortedApplicants.map((a, idx) => [
      idx + 1,
      a.name,
      a.email,
      a.contact_number,
      a.reg_number || '',
      a.created_at ? new Date(a.created_at).toLocaleDateString() : '',
      a.applicant_status,
      a.status,
      a.priority_1,
      a.sent_to_hod ? 'Yes' : 'No',
      a.adm_council_count || 0,
      a.hod_count || 0
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Applicants_List_Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Sorting handler
  const handleSort = (field: 'created_at' | 'adm_council_count' | 'hod_count') => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const safeLower = (value: string | null | undefined) => (value ?? '').toLowerCase();

  // Filter applicant records
  const filteredApplicants = applicants.filter(a => {
    const searchLower = search.toLowerCase();
    const matchesSearch =
      safeLower(a.name).includes(searchLower) ||
      safeLower(a.email).includes(searchLower) ||
      safeLower(a.contact_number).includes(searchLower) ||
      safeLower(a.reg_number).includes(searchLower);

    // Map database status (Pending, Approved, Rejected) to status pills
    // (New, Contacted, Sent To HOD, Not Interested, Submitted, PA Allowed, Admitted)
    const matchesStatus = activeStatuses.length === 0 || activeStatuses.some(selected => {
      if (selected === 'New') return a.status === 'Pending';
      if (selected === 'Admitted') return a.status === 'Approved';
      if (selected === 'Not Interested') return a.status === 'Rejected';
      if (selected === 'Sent To Hod') return a.sent_to_hod === true;
      // Fallback matching status string directly
      return safeLower(a.status) === safeLower(selected);
    });

    const matchesStep = stepFilter === 'All' || safeLower(a.applicant_status) === safeLower(stepFilter);

    const matchesRemark = !remarkFilter || (a.remarks && a.remarks.toLowerCase().includes(remarkFilter.toLowerCase()));

    // Filter probable candidates logic (intake step complete or admitted)
    const matchesProbable = !filterProbable || (
      a.applicant_status === 'Ready for Admission' ||
      a.applicant_status === 'Documents Uploaded' ||
      a.status === 'Approved'
    );

    // Registration dates ranges checks
    let matchesDate = true;
    const regTime = a.created_at ? new Date(a.created_at).getTime() : 0;
    if (fromDate) {
      const fromTime = new Date(fromDate).setHours(0,0,0,0);
      if (regTime < fromTime) matchesDate = false;
    }
    if (toDate) {
      const toTime = new Date(toDate).setHours(23,59,59,999);
      if (regTime > toTime) matchesDate = false;
    }

    return matchesSearch && matchesStatus && matchesStep && matchesRemark && matchesProbable && matchesDate;
  });

  // Sort logic
  const sortedApplicants = [...filteredApplicants].sort((a, b) => {
    if (!sortField) return 0;
    
    let valA = a[sortField];
    let valB = b[sortField];

    if (sortField === 'created_at') {
      valA = a.created_at ? new Date(a.created_at).getTime() : 0;
      valB = b.created_at ? new Date(b.created_at).getTime() : 0;
    } else {
      valA = Number(valA || 0);
      valB = Number(valB || 0);
    }

    if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  // Reset page when filter metrics edit
  useEffect(() => {
    setCurrentPage(1);
  }, [search, activeStatuses, filterProbable, stepFilter, remarkFilter, fromDate, toDate, viewMode, sortField, sortDirection]);

  // Paginated display records list
  const totalItems = sortedApplicants.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedApplicants = sortedApplicants.slice(startIndex, startIndex + itemsPerPage);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      const day = d.getDate().toString().padStart(2, '0');
      const month = (d.getMonth() + 1).toString().padStart(2, '0');
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    } catch (e) {
      return 'N/A';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header section matching exact reference style */}
      <header className="dashboard-header" style={{ borderBottom: 'none', paddingBottom: 0, marginBottom: 0 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 600 }}>Applicants List</h1>
          <p className="subtitle" style={{ fontSize: '0.85rem' }}>Manage and track applicant registrations</p>
        </div>
      </header>

      {/* Main Glass Panel Wrapper matching ERP design */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* TOP ACTION BAR */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          {/* Left Action Buttons Toggle */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button 
              className={`btn btn-sm ${viewMode === 'name' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '8px 16px', borderRadius: '6px', fontWeight: 600, background: viewMode === 'name' ? '#2563eb' : 'transparent', color: viewMode === 'name' ? 'white' : 'var(--text-main)', border: viewMode === 'name' ? '1px solid #2563eb' : '1px solid var(--card-border)' }}
              onClick={() => setViewMode('name')}
            >
              By Name
            </button>
            <button 
              className={`btn btn-sm ${viewMode === 'program' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '8px 16px', borderRadius: '6px', fontWeight: 600, background: viewMode === 'program' ? '#2563eb' : 'transparent', color: viewMode === 'program' ? 'white' : 'var(--text-main)', border: viewMode === 'program' ? '1px solid #2563eb' : '1px solid var(--card-border)' }}
              onClick={() => setViewMode('program')}
            >
              By Program
            </button>
            <button 
              className="btn btn-secondary btn-sm"
              style={{ padding: '8px 16px', borderRadius: '6px', fontWeight: 600, background: 'transparent', color: 'var(--text-main)', border: '1px solid var(--card-border)', display: 'flex', alignItems: 'center', gap: '6px' }}
              onClick={handleExportCSV}
            >
              📥 Export CSV
            </button>
            <button 
              className="btn btn-sm"
              style={{ padding: '8px 16px', borderRadius: '6px', fontWeight: 600, background: '#7c3aed', color: 'white', border: '1px solid #7c3aed', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              📊 Reports
            </button>
            <button 
              className="btn btn-sm"
              style={{ padding: '8px 16px', borderRadius: '6px', fontWeight: 600, background: '#4f46e5', color: 'white', border: '1px solid #4f46e5', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              📄 PhD admit cards
            </button>
          </div>

          {/* Bulk Reminder Button with 616 sent Badge */}
          <button 
            className="btn btn-sm"
            style={{ padding: '8px 16px', borderRadius: '6px', fontWeight: 600, background: '#f97316', color: 'white', border: '1px solid #f97316', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            ✉️ Reminder mail (bulk)
            <span style={{ background: '#1e293b', color: '#ffedd5', padding: '2px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 700 }}>616 sent</span>
          </button>
        </div>

        {/* FILTER SECTION */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', borderTop: '1px solid var(--card-border)', paddingTop: '16px' }}>
          
          {/* Filter Probable Candidates Checkbox */}
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--text-main)' }}>
            <input 
              type="checkbox" 
              checked={filterProbable} 
              onChange={e => setFilterProbable(e.target.checked)}
              style={{ width: '16px', height: '16px', cursor: 'pointer' }}
            />
            Filter Probable Candidates
          </label>

          {/* Status filter pills row, Step and Remark inputs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
            {/* Status pills list */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Status:</span>
              {['New', 'Contacted', 'Sent To Hod', 'Not Interested', 'Submitted', 'Pa Allowed', 'Admitted'].map(st => {
                const isActive = activeStatuses.includes(st);
                return (
                  <label 
                    key={st}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '5px 12px',
                      borderRadius: '20px',
                      border: `1px solid ${isActive ? '#2563eb' : 'var(--card-border)'}`,
                      background: isActive ? 'rgba(37, 99, 235, 0.15)' : 'transparent',
                      color: isActive ? 'white' : 'var(--text-muted)',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      userSelect: 'none',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <input 
                      type="checkbox"
                      checked={isActive}
                      onChange={() => handleToggleStatus(st)}
                      style={{ width: '13px', height: '13px', cursor: 'pointer' }}
                    />
                    {st}
                  </label>
                );
              })}
            </div>

            {/* Step Dropdown Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Step</span>
              <select 
                className="input-control"
                style={{ padding: '6px 12px', fontSize: '0.85rem', background: 'var(--card-bg)', color: 'var(--text-main)', minWidth: '100px' }}
                value={stepFilter}
                onChange={e => setStepFilter(e.target.value)}
              >
                <option value="All">Step ▾</option>
                <option value="Logged In">Logged In</option>
                <option value="Profile Completed">Profile Completed</option>
                <option value="Application Fee Paid">Application Fee Paid</option>
                <option value="Documents Uploaded">Documents Uploaded</option>
                <option value="Ready for Admission">Ready for Admission</option>
              </select>
            </div>

            {/* Remark Filter Input */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1', minWidth: '220px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Remark:</span>
              <input 
                type="text" 
                placeholder="Filter by contact remark"
                className="input-control"
                value={remarkFilter}
                onChange={e => setRemarkFilter(e.target.value)}
                style={{ padding: '6px 12px', fontSize: '0.85rem', flex: 1 }}
              />
            </div>
          </div>

          {/* DATE FILTER */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Date filter</span>
              <select 
                className="input-control"
                style={{ padding: '6px 12px', fontSize: '0.85rem', background: 'var(--card-bg)', color: 'var(--text-main)', minWidth: '160px' }}
              >
                <option>Registration date ▾</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>From</span>
              <input 
                type="date"
                className="input-control"
                style={{ padding: '5px 12px', fontSize: '0.85rem', color: 'var(--text-main)' }}
                value={fromDate}
                onChange={e => setFromDate(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>To</span>
              <input 
                type="date"
                className="input-control"
                style={{ padding: '5px 12px', fontSize: '0.85rem', color: 'var(--text-main)' }}
                value={toDate}
                onChange={e => setToDate(e.target.value)}
              />
            </div>
          </div>

        </div>

        {/* SEARCH BAR (Full Width) */}
        <div style={{ position: 'relative', width: '100%' }}>
          <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '1rem' }}>🔍</span>
          <input 
            type="text"
            placeholder="Search by name, email, phone, or registration number..."
            className="input-control"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: '44px', width: '100%', fontSize: '0.9rem' }}
          />
        </div>

        {/* Error notifications */}
        {error && (
          <div className="error-message" style={{ margin: 0, padding: '10px 14px' }}>
            ❌ {error}
          </div>
        )}

        {/* NESTED DOUBLE-HEADER DATA TABLE */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '60px 0', flexDirection: 'column', gap: '12px' }}>
            <div className="spinner" style={{ width: '28px', height: '28px' }} />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Fetching registrations data...</span>
          </div>
        ) : paginatedApplicants.length === 0 ? (
          <div style={{ padding: '50px', textAlign: 'center', border: '1px dashed var(--card-border)', borderRadius: '8px' }}>
            <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '12px' }}>👥</span>
            <h3 style={{ margin: '0 0 6px 0', fontSize: '1.1rem', color: 'white' }}>No Applications Found</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
              Adjust search metrics or status pills filters to find candidate records.
            </p>
          </div>
        ) : (
          <>
            <div className="table-responsive" style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid var(--card-border)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '1200px' }} className="data-table">
                <thead>
                  {/* First Header Row */}
                  <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--card-border)' }}>
                    <th rowSpan={2} style={{ padding: '12px 16px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>S.NO</th>
                    <th rowSpan={2} style={{ padding: '12px 16px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>APPLICANT DETAILS</th>
                    <th rowSpan={2} style={{ padding: '12px 16px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>REG #</th>
                    <th rowSpan={2} onClick={() => handleSort('created_at')} style={{ padding: '12px 16px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', cursor: 'pointer', userSelect: 'none' }}>
                      Dates {sortField === 'created_at' ? (sortDirection === 'asc' ? '▲' : '▼') : '⇅'}
                    </th>
                    <th rowSpan={2} style={{ padding: '12px 16px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>STATUS</th>
                    <th rowSpan={2} style={{ padding: '12px 16px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>CURRENT STEP</th>
                    <th colSpan={4} style={{ padding: '10px 16px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textAlign: 'center', borderLeft: '1px solid var(--card-border)' }}>
                      PROGRAMS
                    </th>
                  </tr>
                  
                  {/* Nested Sub-headers Row */}
                  <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--card-border)' }}>
                    <th style={{ padding: '10px 16px', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', borderLeft: '1px solid var(--card-border)' }}>PROGRAM</th>
                    <th style={{ padding: '10px 16px', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>SENT TO HOD</th>
                    <th onClick={() => handleSort('adm_council_count')} style={{ padding: '10px 16px', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', cursor: 'pointer', userSelect: 'none' }}>
                      Adm Council {sortField === 'adm_council_count' ? (sortDirection === 'asc' ? '▲' : '▼') : '⇅'}
                    </th>
                    <th onClick={() => handleSort('hod_count')} style={{ padding: '10px 16px', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', cursor: 'pointer', userSelect: 'none' }}>
                      HOD {sortField === 'hod_count' ? (sortDirection === 'asc' ? '▲' : '▼') : '⇅'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedApplicants.map((a, idx) => {
                    const rowNum = startIndex + idx + 1;
                    const isNew = a.status === 'Pending';
                    const isAdmitted = a.status === 'Approved';
                    const isRejected = a.status === 'Rejected';
                    const displayStatus = isNew ? 'New' : isAdmitted ? 'Admitted' : isRejected ? 'Not Interested' : (a.status || 'Unknown');

                    return (
                      <tr key={a.id} style={{ borderBottom: '1px solid var(--card-border)' }} className="table-row-hover">
                        {/* Serial Number */}
                        <td style={{ padding: '16px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>{rowNum}</td>
                        
                        {/* Details */}
                        <td style={{ padding: '16px', cursor: 'pointer' }} onClick={() => setSelectedCandidate(a)} title="Click to view candidate details & documents">
                          <div style={{ fontWeight: 700, color: 'var(--primary, #3b82f6)', marginBottom: '4px', textDecoration: 'underline' }}>{a.name} ↗</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                            <span>✉</span> <span>{a.email}</span>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span>📞</span> <span>{a.contact_number}</span>
                          </div>
                        </td>

                        {/* Registration Number */}
                        <td style={{ padding: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          {a.reg_number}
                        </td>

                        {/* Reg & Selected dates */}
                        <td style={{ padding: '16px', fontSize: '0.85rem' }}>
                          <div style={{ color: 'var(--text-muted)' }}>Reg:</div>
                          <div style={{ fontWeight: 500, color: 'var(--text-main)', marginBottom: '4px' }}>{formatDate(a.created_at)}</div>
                          <div style={{ color: 'var(--text-muted)' }}>Selected:</div>
                          <div style={{ fontWeight: 500, color: 'var(--text-main)' }}>{formatDate(a.selected_date || a.created_at)}</div>
                        </td>

                        {/* Status Badge */}
                        <td style={{ padding: '16px' }}>
                          {isNew && <span className="badge" style={{ background: 'rgba(156,163,175,0.12)', color: '#9ca3af', border: '1px solid rgba(156,163,175,0.25)', fontSize: '0.75rem', textTransform: 'capitalize' }}>new</span>}
                          {isAdmitted && <span className="badge badge-success" style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981', border: '1px solid rgba(16,185,129,0.25)', fontSize: '0.75rem' }}>admitted</span>}
                          {isRejected && <span className="badge badge-danger" style={{ background: 'rgba(239,68,68,0.12)', color: '#f87171', border: '1px solid rgba(239,68,68,0.25)', fontSize: '0.75rem' }}>rejected</span>}
                          {!isNew && !isAdmitted && !isRejected && (
                            <span className="badge" style={{ background: 'rgba(59,130,246,0.12)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.25)', fontSize: '0.75rem' }}>
                              {displayStatus.toLowerCase()}
                            </span>
                          )}
                        </td>

                        {/* Current Step */}
                        <td style={{ padding: '16px', fontSize: '0.85rem', color: 'var(--text-main)', fontWeight: 500 }}>
                          {a.applicant_status || 'New Registration'}
                        </td>

                        {/* Nested sub-column: Selected Course program */}
                        <td style={{ padding: '16px', fontSize: '0.85rem', borderLeft: '1px solid var(--card-border)', color: 'var(--text-main)', fontWeight: 500 }}>
                          {a.priority_1}
                        </td>

                        {/* Sent to HOD string (Yes/No) */}
                        <td style={{ padding: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          {a.sent_to_hod ? 'Yes' : 'No'}
                        </td>

                        {/* Admission Council action block */}
                        <td style={{ padding: '16px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                            <span className="badge badge-success" style={{ 
                              background: 'rgba(16, 185, 129, 0.1)', 
                              color: '#10b981', 
                              border: '1px solid rgba(16, 185, 129, 0.25)', 
                              fontWeight: 700, 
                              fontSize: '0.85rem',
                              padding: '2px 10px',
                              borderRadius: '4px'
                            }}>
                              {a.adm_council_count || 0}
                            </span>
                            <button 
                              className="btn btn-secondary btn-sm"
                              style={{ width: '100%', padding: '4px 8px', fontSize: '0.75rem', border: '1px solid var(--card-border)', background: 'transparent' }}
                              onClick={() => handleUpdateApplicant(a.id, { adm_council_count: (a.adm_council_count || 0) + 1 })}
                            >
                              + Add
                            </button>
                            <button 
                              className="btn btn-secondary btn-sm"
                              style={{ width: '100%', padding: '4px 8px', fontSize: '0.72rem', background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                              onClick={() => handleUpdateApplicant(a.id, { sent_to_hod: true })}
                            >
                              ✉ Send to HOD
                            </button>
                          </div>
                        </td>

                        {/* HOD column action block */}
                        <td style={{ padding: '16px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                            <span className="badge badge-success" style={{ 
                              background: 'rgba(16, 185, 129, 0.1)', 
                              color: '#10b981', 
                              border: '1px solid rgba(16, 185, 129, 0.25)', 
                              fontWeight: 700, 
                              fontSize: '0.85rem',
                              padding: '2px 10px',
                              borderRadius: '4px'
                            }}>
                              {a.hod_count || 0}
                            </span>
                            <button 
                              className="btn btn-secondary btn-sm"
                              style={{ width: '100%', padding: '4px 8px', fontSize: '0.75rem', border: '1px solid var(--card-border)', background: 'transparent' }}
                              onClick={() => handleUpdateApplicant(a.id, { hod_count: (a.hod_count || 0) + 1 })}
                            >
                              + Add
                            </button>
                            <button 
                              className="btn btn-secondary btn-sm"
                              style={{ width: '100%', padding: '4px 8px', fontSize: '0.72rem', background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                              onClick={() => handleUpdateApplicant(a.id, { sent_to_hod: false })}
                            >
                              👤 Send to Admission Council
                            </button>
                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination controls matches ERP */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', flexWrap: 'wrap', gap: '16px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, totalItems)} of {totalItems} applicants
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  ◀ Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    className={`btn btn-sm ${currentPage === page ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ minWidth: '32px', padding: '6px' }}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  Next ▶
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Pop-out Candidate Detail & Documents Modal */}
      {selectedCandidate && (
        <CandidateDetailModal
          candidate={selectedCandidate}
          onClose={() => setSelectedCandidate(null)}
          onUpdateStatus={handleUpdateApplicant}
        />
      )}
    </div>
  );
}
