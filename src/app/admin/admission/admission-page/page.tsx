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
  fee_admission?: boolean;
  fee_sem1?: boolean;
}

export default function AdmissionPage() {
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<Applicant | null>(null);

  // Filters State
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'All' | 'PA Allowed' | 'PA Cancelled' | 'PA Pending' | 'Admitted'>('All');
  const [admissionFeeFilter, setAdmissionFeeFilter] = useState('All');
  const [semesterFeeFilter, setSemesterFeeFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [programFilter, setProgramFilter] = useState('All');

  // Pagination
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
        setError(data.error || 'Failed to retrieve admission applicants.');
      }
    } catch (err) {
      setError('An error occurred while loading applicants.');
    } finally {
      setLoading(false);
    }
  }

  // Update Status decision handler (Admit / Disable PA)
  async function handleAction(id: string, status: 'Admitted' | 'PA Cancelled' | 'PA Allowed') {
    try {
      const res = await fetch('/api/admission/applicants', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (data.success) {
        setApplicants(prev => prev.map(a => a.id === id ? { ...a, status } : a));
      }
    } catch (err) {
      console.error('Failed to update applicant state:', err);
    }
  }

  // Export CSV handler
  const handleExportCSV = () => {
    const headers = ['S.No', 'Name', 'Email', 'Phone', 'Reg Number', 'Registration Date', 'Intake Step', 'PA Status', 'Allowed Program', 'Admission Fee', '1st Semester Fee'];
    const rows = filteredApplicants.map((a, idx) => [
      idx + 1,
      a.name,
      a.email,
      a.contact_number,
      a.reg_number || '',
      a.created_at ? new Date(a.created_at).toLocaleDateString() : '',
      a.applicant_status,
      getPAStatusText(a.status),
      a.priority_1,
      a.fee_admission ? 'Paid' : 'Unpaid',
      a.fee_sem1 ? 'Paid' : 'Unpaid'
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Provisional_Admission_List.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Get matching count for tabs
  const getTabCount = (tabType: typeof activeTab) => {
    return applicants.filter(a => {
      // Map candidate eligibility business logic rules
      const isEligible = a.applicant_status !== 'New Registration' && a.applicant_status !== 'Logged In';
      if (!isEligible) return false;

      if (tabType === 'All') return true;
      if (tabType === 'PA Pending') return a.status === 'Pending';
      if (tabType === 'PA Allowed') return a.status === 'Approved' || a.status === 'PA Allowed';
      if (tabType === 'PA Cancelled') return a.status === 'Rejected' || a.status === 'PA Cancelled';
      if (tabType === 'Admitted') return a.status === 'Admitted';
      return false;
    }).length;
  };

  const safeLower = (value: string | null | undefined) => (value ?? '').toLowerCase();

  // Filter applicant records list
  const filteredApplicants = applicants.filter(a => {
    // Business Logic: Only applicants who have completed basic profile details,
    // preferences, and cleared application fees can appear.
    const isEligible = a.applicant_status !== 'New Registration' && a.applicant_status !== 'Logged In';
    if (!isEligible) return false;

    // Search query
    const searchLower = search.toLowerCase();
    const matchesSearch =
      safeLower(a.name).includes(searchLower) ||
      safeLower(a.reg_number).includes(searchLower);

    // Tab state filter
    let matchesTab = true;
    if (activeTab === 'PA Pending') matchesTab = a.status === 'Pending';
    else if (activeTab === 'PA Allowed') matchesTab = a.status === 'Approved' || a.status === 'PA Allowed';
    else if (activeTab === 'PA Cancelled') matchesTab = a.status === 'Rejected' || a.status === 'PA Cancelled';
    else if (activeTab === 'Admitted') matchesTab = a.status === 'Admitted';

    // Admission fee filter
    let matchesAdmissionFee = true;
    if (admissionFeeFilter === 'Paid') matchesAdmissionFee = !!a.fee_admission;
    else if (admissionFeeFilter === 'Unpaid') matchesAdmissionFee = !a.fee_admission;

    // Semester fee filter
    let matchesSemesterFee = true;
    if (semesterFeeFilter === 'Paid') matchesSemesterFee = !!a.fee_sem1;
    else if (semesterFeeFilter === 'Unpaid') matchesSemesterFee = !a.fee_sem1;

    // Allowed program filter
    const matchesProgram = programFilter === 'All' || a.priority_1 === programFilter;

    // PA allowed date range filter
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

    return matchesSearch && matchesTab && matchesAdmissionFee && matchesSemesterFee && matchesProgram && matchesDate;
  });

  // Reset page when filter metrics edit
  useEffect(() => {
    setCurrentPage(1);
  }, [search, activeTab, admissionFeeFilter, semesterFeeFilter, fromDate, toDate, programFilter]);

  // Paginated records list
  const totalItems = filteredApplicants.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedApplicants = filteredApplicants.slice(startIndex, startIndex + itemsPerPage);

  function getPAStatusText(status: string | null | undefined) {
    if (status === 'Admitted') return 'Admitted';
    if (status === 'Rejected' || status === 'PA Cancelled') return 'PA Cancelled';
    if (status === 'Pending') return 'PA Pending';
    return 'PA Allowed'; // default/Approved
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
    } catch (e) {
      return 'N/A';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* PAGE HEADER */}
      <header className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', borderBottom: 'none', paddingBottom: 0, marginBottom: 0 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 600 }}>Admission Page</h1>
          <p className="subtitle" style={{ fontSize: '0.85rem' }}>Candidates who have submitted their application. Assign batch to provisionally admit.</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-sm" style={{ background: 'transparent', border: '1px solid var(--card-border)', color: 'var(--text-main)', padding: '6px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            📊 Show Program-wise PA Summary
          </button>
          <button className="btn btn-secondary btn-sm" style={{ background: 'transparent', border: '1px solid var(--card-border)', color: 'var(--text-main)', padding: '6px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            📊 Show Department-wise PA Summary
          </button>
          <button className="btn btn-secondary btn-sm" style={{ background: 'transparent', border: '1px solid var(--card-border)', color: 'var(--text-main)', padding: '6px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            ⏳ Program Change Log
          </button>
          <button className="btn btn-secondary btn-sm" style={{ background: 'transparent', border: '1px solid var(--card-border)', color: 'var(--text-main)', padding: '6px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            💳 Manual Paid Logs
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleExportCSV} style={{ background: 'transparent', border: '1px solid var(--card-border)', color: 'var(--text-main)', padding: '6px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            📥 Export CSV
          </button>
        </div>
      </header>

      {/* FILTER PANEL */}
      <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
          <span>🔍</span> Filters
        </div>

        {/* First Filter Row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
          
          {/* Status Tabs with Counters */}
          <div style={{ display: 'flex', gap: '6px', background: 'rgba(0,0,0,0.02)', padding: '4px', borderRadius: '8px', border: '1px solid var(--card-border)' }}>
            {(['All', 'PA Allowed', 'PA Cancelled', 'PA Pending', 'Admitted'] as const).map(tab => {
              const isActive = activeTab === tab;
              const count = getTabCount(tab);
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '6px',
                    border: 'none',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: isActive ? '#2563eb' : 'transparent',
                    color: isActive ? 'white' : 'var(--text-muted)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {tab}
                  <span style={{
                    background: isActive ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.05)',
                    color: isActive ? 'white' : 'var(--text-muted)',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontSize: '0.7rem'
                  }}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Admission Fee Filter */}
          <select
            className="input-control"
            style={{ padding: '6px 12px', fontSize: '0.85rem', background: 'var(--card-bg)', color: 'var(--text-main)', minWidth: '150px' }}
            value={admissionFeeFilter}
            onChange={e => setAdmissionFeeFilter(e.target.value)}
          >
            <option value="All">Admission fee: All</option>
            <option value="Paid">Paid</option>
            <option value="Unpaid">Unpaid</option>
          </select>

          {/* Semester Fee Filter */}
          <select
            className="input-control"
            style={{ padding: '6px 12px', fontSize: '0.85rem', background: 'var(--card-bg)', color: 'var(--text-main)', minWidth: '170px' }}
            value={semesterFeeFilter}
            onChange={e => setSemesterFeeFilter(e.target.value)}
          >
            <option value="All">1st Semester Fee: All</option>
            <option value="Paid">Paid</option>
            <option value="Unpaid">Unpaid</option>
          </select>

          {/* PA Allowed Date pickers */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>PA allowed date</span>
            <input
              type="date"
              className="input-control"
              style={{ padding: '5px 10px', fontSize: '0.8rem', color: 'var(--text-main)' }}
              value={fromDate}
              onChange={e => setFromDate(e.target.value)}
            />
            <input
              type="date"
              className="input-control"
              style={{ padding: '5px 10px', fontSize: '0.8rem', color: 'var(--text-main)' }}
              value={toDate}
              onChange={e => setToDate(e.target.value)}
            />
          </div>

        </div>

        {/* Second Filter Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', borderTop: '1px solid var(--card-border)', paddingTop: '14px' }}>
          {/* Allowed Program Selector */}
          <div>
            <label className="form-label" style={{ fontSize: '0.75rem', marginBottom: '4px' }}>Allowed program</label>
            <select
              className="input-control"
              style={{ padding: '8px 12px', fontSize: '0.85rem', background: 'var(--card-bg)', color: 'var(--text-main)', width: '100%' }}
              value={programFilter}
              onChange={e => setProgramFilter(e.target.value)}
            >
              <option value="All">All programs</option>
              {Array.from(new Set(applicants.map(a => a.priority_1).filter(Boolean))).map(prog => (
                <option key={prog} value={prog}>{prog}</option>
              ))}
            </select>
          </div>

          {/* Search bar */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%' }}>
            <label className="form-label" style={{ fontSize: '0.75rem', marginBottom: '4px', visibility: 'hidden' }}>Search</label>
            <div style={{ position: 'relative', width: '100%' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>🔍</span>
              <input
                type="text"
                placeholder="Search by name or registration no."
                className="input-control"
                style={{ paddingLeft: '36px', width: '100%', fontSize: '0.85rem' }}
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

      </div>

      {error && (
        <div className="error-message" style={{ margin: 0, padding: '10px 14px' }}>
          ❌ {error}
        </div>
      )}

      {/* APPLICANTS TABLE */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '60px 0', flexDirection: 'column', gap: '12px' }}>
          <div className="spinner" style={{ width: '28px', height: '28px' }} />
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Fetching admissions list...</span>
        </div>
      ) : paginatedApplicants.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px', textAlign: 'center' }}>
          <span style={{ fontSize: '3.5rem', display: 'block', marginBottom: '16px' }}>🎓</span>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '8px' }}>No Candidates Found</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto' }}>
            Adjust filter selectors or keyword search to review applicant files.
          </p>
        </div>
      ) : (
        <>
          <div className="table-responsive glass-panel" style={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
            <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '1300px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--card-border)', background: 'rgba(255,255,255,0.02)' }}>
                  <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>S.NO</th>
                  <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>APPLICANT DETAILS</th>
                  <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>REG #</th>
                  <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>REGISTRATION DATE</th>
                  <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>CURRENT STEP</th>
                  <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>PROGRAMS</th>
                  <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>PA STATUS</th>
                  <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>ALLOWED PROGRAM</th>
                  <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>ADMISSION FEE</th>
                  <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>1ST SEMESTER FEE</th>
                  <th style={{ padding: '16px 20px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {paginatedApplicants.map((a, idx) => {
                  const sNo = startIndex + idx + 1;
                  const paStatus = getPAStatusText(a.status);
                  
                  return (
                    <tr key={a.id} style={{ borderBottom: '1px solid var(--card-border)' }} className="table-row-hover">
                      {/* S.No */}
                      <td style={{ padding: '16px 20px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{sNo}</td>

                      {/* Applicant Details */}
                      <td style={{ padding: '16px 20px', cursor: 'pointer' }} onClick={() => setSelectedCandidate(a)} title="Click to view candidate details & documents">
                        <div style={{ fontWeight: 700, color: 'var(--primary, #3b82f6)', fontSize: '0.92rem', marginBottom: '4px', textDecoration: 'underline' }}>{a.name} ↗</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                          <span>✉</span> <span>{a.email}</span>
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                          <span>📞</span> <span>{a.contact_number}</span>
                        </div>
                      </td>

                      {/* Reg Number */}
                      <td style={{ padding: '16px 20px' }}>
                        <code style={{ color: 'white', fontWeight: 600, fontSize: '0.85rem' }}>{a.reg_number}</code>
                      </td>

                      {/* Reg Date */}
                      <td style={{ padding: '16px 20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {formatDate(a.created_at)}
                      </td>

                      {/* Current Step */}
                      <td style={{ padding: '16px 20px', fontSize: '0.85rem', color: 'white', fontWeight: 500 }}>
                        {safeLower(a.applicant_status) || 'unknown'}
                      </td>

                      {/* Priority Programs */}
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.15)', borderRadius: '4px', padding: '4px 8px', fontSize: '0.78rem', color: 'white', gap: '8px' }}>
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '170px' }}>{a.priority_1}</span>
                            <span style={{ background: '#10b981', color: 'white', padding: '1px 4px', borderRadius: '3px', fontSize: '0.62rem', fontWeight: 700 }}>P1</span>
                          </div>
                          {a.priority_2 && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--card-border)', borderRadius: '4px', padding: '4px 8px', fontSize: '0.78rem', color: 'var(--text-muted)', gap: '8px' }}>
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '170px' }}>{a.priority_2}</span>
                              <span style={{ background: 'rgba(255,255,255,0.1)', color: 'var(--text-muted)', padding: '1px 4px', borderRadius: '3px', fontSize: '0.62rem', fontWeight: 700 }}>P2</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* PA Status */}
                      <td style={{ padding: '16px 20px' }}>
                        {paStatus === 'PA Allowed' && (
                          <span className="badge badge-success" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.25)', fontSize: '0.75rem', fontWeight: 600 }}>PA Allowed</span>
                        )}
                        {paStatus === 'PA Cancelled' && (
                          <span className="badge badge-danger" style={{ background: 'rgba(239, 68, 68, 0.12)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.25)', fontSize: '0.75rem', fontWeight: 600 }}>PA Cancelled</span>
                        )}
                        {paStatus === 'PA Pending' && (
                          <span className="badge badge-warning" style={{ background: 'rgba(245, 158, 11, 0.12)', color: '#f59e0b', border: '1px solid rgba(245, 158, 11, 0.25)', fontSize: '0.75rem', fontWeight: 600 }}>PA Pending</span>
                        )}
                        {paStatus === 'Admitted' && (
                          <span className="badge badge-info" style={{ background: 'rgba(59, 130, 246, 0.12)', color: '#60a5fa', border: '1px solid rgba(59, 130, 246, 0.25)', fontSize: '0.75rem', fontWeight: 600 }}>Admitted</span>
                        )}
                      </td>

                      {/* Allowed Program Card */}
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--card-border)', borderRadius: '8px', padding: '10px', minWidth: '190px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'white', lineHeight: '1.2' }}>{a.priority_1}</span>
                            <span style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', padding: '2px 6px', borderRadius: '4px', fontSize: '0.62rem', fontWeight: 700, border: '1px solid rgba(16, 185, 129, 0.2)' }}>HOD</span>
                          </div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            Allowed: {a.selected_date ? new Date(a.selected_date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : '29 Jul 2026'}, 12:22 pm
                          </div>
                        </div>
                      </td>

                      {/* Admission Fee Status */}
                      <td style={{ padding: '16px 20px', fontSize: '0.85rem' }}>
                        <div>
                          Status: {a.fee_admission ? (
                            <strong style={{ color: '#10b981' }}>Paid</strong>
                          ) : (
                            <strong style={{ color: '#ef4444' }}>Unpaid</strong>
                          )}
                        </div>
                        <div style={{ color: 'var(--text-muted)', marginTop: '2px' }}>10000</div>
                      </td>

                      {/* 1st Semester Fee Status */}
                      <td style={{ padding: '16px 20px', fontSize: '0.85rem' }}>
                        <div>
                          Status: {a.fee_sem1 ? (
                            <strong style={{ color: '#10b981' }}>Paid</strong>
                          ) : (
                            <strong style={{ color: '#ef4444' }}>Unpaid</strong>
                          )}
                        </div>
                        <div style={{ color: 'var(--text-muted)', marginTop: '2px' }}>58000</div>
                      </td>

                      {/* Action buttons */}
                      <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'stretch', width: '110px', float: 'right' }}>
                          <button
                            className="btn btn-sm"
                            style={{ background: '#55f0b5', color: '#111', fontWeight: 700, borderRadius: '6px', border: '1px solid #55f0b5', padding: '6px 12px', fontSize: '0.8rem', cursor: a.status === 'Admitted' ? 'not-allowed' : 'pointer' }}
                            disabled={a.status === 'Admitted'}
                            onClick={() => handleAction(a.id, 'Admitted')}
                          >
                            Admit
                          </button>
                          <button
                            className="btn btn-sm btn-secondary"
                            style={{ background: 'transparent', border: '1px solid #f59e0b', color: '#f59e0b', borderRadius: '6px', padding: '6px 12px', fontSize: '0.8rem', cursor: a.status === 'PA Cancelled' || a.status === 'Rejected' ? 'not-allowed' : 'pointer' }}
                            disabled={a.status === 'PA Cancelled' || a.status === 'Rejected'}
                            onClick={() => handleAction(a.id, 'PA Cancelled')}
                          >
                            Disable PA
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', flexWrap: 'wrap', gap: '16px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, totalItems)} of {totalItems} candidates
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

      {/* Pop-out Candidate Detail & Documents Modal */}
      {selectedCandidate && (
        <CandidateDetailModal
          candidate={selectedCandidate}
          onClose={() => setSelectedCandidate(null)}
        />
      )}
    </div>
  );
}
