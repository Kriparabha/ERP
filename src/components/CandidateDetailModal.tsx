'use client';

import React, { useState, useEffect } from 'react';
import ApplicationFormPDFModal from '@/components/ApplicationFormPDFModal';

export interface DocumentInfo {
  id: string;
  title: string;
  filename: string;
  file_url: string;
  uploaded_by: string;
  uploaded_at: string;
  file_size?: number;
  student_id?: string | null;
}

export interface CandidateApplicant {
  id: string;
  student_id: string;
  name: string;
  email: string;
  contact_number: string;
  address: string;
  priority_1: string;
  priority_2?: string;
  priority_3?: string;
  status: string;
  paid: boolean;
  created_at: string;
  document_status?: string;
  applicant_status?: string;
  remarks?: string;
  reg_number?: string;
  sent_to_hod?: boolean;
  adm_council_count?: number;
  hod_count?: number;
  selected_date?: string;
  fee_admission?: boolean;
  fee_sem1?: boolean;
  documents?: DocumentInfo[];
  dob?: string;
  gender?: string;
  city?: string;
  state?: string;
  pincode?: string;
  father_name?: string;
  father_phone?: string;
  mother_name?: string;
  mother_phone?: string;
}

interface Props {
  candidate: CandidateApplicant | null;
  onClose: () => void;
  onUpdateStatus?: (id: string, updates: Partial<CandidateApplicant>) => void;
}

export default function CandidateDetailModal({ candidate, onClose, onUpdateStatus }: Props) {
  const [activeTab, setActiveTab] = useState<'Overview' | 'Time Line' | 'Personal Details' | 'Education' | 'Documents' | 'Activity Log' | 'Email History'>('Overview');
  const [candidateDocs, setCandidateDocs] = useState<DocumentInfo[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [showApplicationFormPDF, setShowApplicationFormPDF] = useState(false);


  useEffect(() => {
    if (candidate) {
      fetchStudentDocuments(candidate.student_id || candidate.id);
    }
  }, [candidate]);

  const fetchStudentDocuments = async (sid: string) => {
    try {
      setLoadingDocs(true);
      const res = await fetch(`/api/documents?studentId=${sid}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.documents)) {
        setCandidateDocs(data.documents);
      } else {
        setCandidateDocs(candidate?.documents || []);
      }
    } catch (err) {
      console.error('Error fetching student documents:', err);
      setCandidateDocs(candidate?.documents || []);
    } finally {
      setLoadingDocs(false);
    }
  };

  if (!candidate) return null;

  const showToast = (text: string) => {
    setActionMsg(text);
    setTimeout(() => setActionMsg(null), 3000);
  };

  const isFeePaid = candidate.paid || candidate.applicant_status === 'Application Fee Paid' || candidate.applicant_status === 'Ready for Admission';
  const isDocsUploaded = candidateDocs.length > 0 || candidate.applicant_status === 'Documents Uploaded' || candidate.applicant_status === 'Ready for Admission';
  const isPAAllowed = candidate.status === 'Approved' || candidate.status === 'PA Allowed';

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(6px)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <div style={{
        background: '#ffffff',
        borderRadius: '20px',
        width: '100%',
        maxWidth: '1100px',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
        overflow: 'hidden',
        border: '1px solid #cbd5e1',
      }}>
        
        {/* Header */}
        <div style={{ padding: '24px 28px 16px 28px', borderBottom: '1px solid #e2e8f0', background: '#ffffff', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.02em' }}>
              {candidate.name}
            </h2>
            <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px', display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span>{candidate.email}</span>
              <span>•</span>
              <span style={{ fontWeight: 600, color: '#2563eb' }}>{candidate.reg_number || `REG-${candidate.student_id}`}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: '#f1f5f9',
              border: 'none',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              fontSize: '1.2rem',
              color: '#64748b',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ✕
          </button>
        </div>

        {/* Tab Navigation */}
        <div style={{ background: '#f8fafc', padding: '0 28px', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '24px', overflowX: 'auto' }}>
          {(['Overview', 'Time Line', 'Personal Details', 'Education', 'Documents', 'Activity Log', 'Email History'] as const).map(tab => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '14px 4px',
                  border: 'none',
                  borderBottom: isActive ? '3px solid #2563eb' : '3px solid transparent',
                  background: 'transparent',
                  color: isActive ? '#2563eb' : '#64748b',
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {tab} {tab === 'Documents' && candidateDocs.length > 0 && `(${candidateDocs.length})`}
              </button>
            );
          })}
        </div>

        {/* Modal Scrollable Body */}
        <div style={{ padding: '28px', overflowY: 'auto', flex: 1, background: '#f8fafc' }}>
          
          {actionMsg && (
            <div style={{ marginBottom: '16px', padding: '10px 16px', background: '#dcfce7', color: '#16a34a', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600 }}>
              ✅ {actionMsg}
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'Overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Quick Actions Row */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
                <button onClick={() => showToast('Reminder email preview loaded')} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #d97706', background: '#fffbe3', color: '#b45309', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                  👁 View Reminder Mail
                </button>
                <button onClick={() => showToast('Reminder mail sent!')} style={{ padding: '8px 14px', borderRadius: '8px', background: '#d97706', border: 'none', color: '#ffffff', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                  ✉️ Send Reminder Mail <span style={{ background: 'rgba(0,0,0,0.2)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem' }}>0 sent</span>
                </button>
                <button onClick={() => showToast('Mail content displayed')} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#334155', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                  👁 View Mail
                </button>
                <button onClick={() => showToast('Credentials sent to candidate!')} style={{ padding: '8px 14px', borderRadius: '8px', background: '#2563eb', border: 'none', color: '#ffffff', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                  ✉️ Send Credentials
                </button>
              </div>

              {/* Registered Programs */}
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>Registered Programs</h4>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', border: '1px solid #e2e8f0', padding: '12px 16px', borderRadius: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.2rem' }}>🎓</span>
                    <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem' }}>{candidate.priority_1}</span>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Priority: 1</span>
                  </div>
                  <span style={{ background: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 700 }}>new</span>
                </div>
              </div>

              {/* Application Progress */}
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
                <h4 style={{ margin: '0 0 16px 0', fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>Application Progress</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[
                    { label: 'Basic Details Completed', done: true },
                    { label: 'Education Details Completed', done: true },
                    { label: 'Documents Uploaded', done: isDocsUploaded },
                    { label: 'Payment Completed', done: isFeePaid },
                    { label: 'Application Submitted', done: isFeePaid && isDocsUploaded },
                  ].map((st, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem' }}>
                      <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: st.done ? '#dcfce7' : '#f1f5f9', color: st.done ? '#16a34a' : '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.75rem' }}>
                        {st.done ? '✓' : '○'}
                      </span>
                      <span style={{ color: st.done ? '#0f172a' : '#64748b', fontWeight: st.done ? 600 : 400 }}>
                        {st.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Portal Steps & Post Submit Edit */}
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>Portal steps (final admission)</h4>
                
                <div style={{ background: '#fffbe3', border: '1px solid #fef08a', borderRadius: '10px', padding: '14px 18px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#b45309' }}>⚠️ Pending (1)</div>
                    <div style={{ fontSize: '0.8rem', color: '#b45309', marginTop: '2px' }}>• Admission profile</div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>👁 View</button>
                    <button style={{ padding: '6px 12px', borderRadius: '6px', background: '#7c3aed', color: '#ffffff', border: 'none', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>✉️ Remind 0 sent</button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', color: '#16a34a', fontWeight: 600 }}>
                  <span>✓</span> Document upload
                </div>
              </div>

              {/* Application Fee */}
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '0.85rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>APPLICATION FEE</h4>
                <div style={{ fontSize: '0.9rem' }}>
                  Status: <strong style={{ color: isFeePaid ? '#16a34a' : '#dc2626' }}>{isFeePaid ? 'Paid' : 'Unpaid'}</strong> {isFeePaid && `(${new Date(candidate.created_at || Date.now()).toLocaleString()})`}
                </div>
              </div>

              {/* Provisional Admission Fees */}
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>PROVISIONAL ADMISSION FEES</h4>
                  <button onClick={() => showToast('Scholarship module opened')} style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid #2563eb', background: '#eff6ff', color: '#2563eb', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>
                    Apply scholarship
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Admission Fee Box */}
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', background: '#f8fafc' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>Admission Fee</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>Fee amount: 10000 | Discounted: No</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>Payable: 10000</div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: candidate.fee_admission ? '#16a34a' : '#dc2626' }}>
                          Payment: {candidate.fee_admission ? 'Paid' : 'Unpaid'}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                      <button style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #d97706', background: '#fffbe3', color: '#b45309', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>👁 View Reminder Mail</button>
                      <button style={{ padding: '6px 12px', borderRadius: '6px', background: '#d97706', color: '#ffffff', border: 'none', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>✉️ Send Reminder Mail 0 sent</button>
                    </div>
                  </div>

                  {/* 1st Semester Fee Box */}
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', background: '#f8fafc' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>1st Semester Fee</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>Fee amount: 58000 | Discounted: No</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>Payable: 58000</div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: candidate.fee_sem1 ? '#16a34a' : '#dc2626' }}>
                          Payment: {candidate.fee_sem1 ? 'Paid' : 'Unpaid'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DOCUMENTS */}
          {activeTab === 'Documents' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Uploaded by Candidate Section */}
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 6px 0', fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  UPLOADED BY CANDIDATE
                </h3>
                <p style={{ margin: '0 0 16px 0', fontSize: '0.825rem', color: '#64748b' }}>
                  Documents required in program requirements and uploaded in the student portal (unique per document name).
                </p>

                {loadingDocs ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>Loading candidate documents...</div>
                ) : candidateDocs.length === 0 ? (
                  <div style={{ padding: '20px', textAlign: 'center', background: '#f8fafc', border: '1px dashed #cbd5e1', borderRadius: '10px', color: '#64748b', fontSize: '0.85rem' }}>
                    No uploaded candidate documents found.
                  </div>
                ) : (
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                          <th style={{ padding: '12px 16px' }}>Document</th>
                          <th style={{ padding: '12px 16px' }}>Verification</th>
                          <th style={{ padding: '12px 16px' }}>File</th>
                          <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {candidateDocs.map(doc => (
                          <tr key={doc.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '14px 16px', fontWeight: 700, color: '#0f172a' }}>{doc.title}</td>
                            <td style={{ padding: '14px 16px' }}>
                              <span style={{ padding: '3px 8px', borderRadius: '12px', background: '#fef9c3', color: '#854d0e', fontWeight: 700, fontSize: '0.75rem' }}>pending</span>
                            </td>
                            <td style={{ padding: '14px 16px' }}>
                              <span style={{ padding: '3px 8px', borderRadius: '12px', background: '#dcfce7', color: '#16a34a', fontWeight: 700, fontSize: '0.75rem' }}>Available</span>
                            </td>
                            <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                <a href={doc.file_url} target="_blank" rel="noopener noreferrer" style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', textDecoration: 'none', fontWeight: 600, fontSize: '0.775rem' }}>👁 View</a>
                                <a href={doc.file_url} download={doc.filename} style={{ padding: '6px 12px', borderRadius: '6px', background: '#2563eb', color: '#ffffff', textDecoration: 'none', fontWeight: 600, fontSize: '0.775rem' }}>📥 Download</a>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* System Generated Section */}
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 6px 0', fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  SYSTEM GENERATED
                </h3>
                <p style={{ margin: '0 0 16px 0', fontSize: '0.825rem', color: '#64748b' }}>
                  Application form and payment receipts generated by the system after submission or fee payment.
                </p>

                <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                        <th style={{ padding: '12px 16px' }}>Document</th>
                        <th style={{ padding: '12px 16px' }}>Status</th>
                        <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { title: 'Application Form', file: 'application_form.pdf', available: true },
                        { title: 'Application Fees Receipt', file: 'application_fees_receipt.pdf', available: isFeePaid },
                        { title: 'GCURET 2026 Admit Card', file: 'phd_admit_card.pdf', available: false },
                        { title: 'Admission Fees Receipt', file: 'admissionFees.pdf', available: !!candidate.fee_admission },
                        { title: '1st Semester Fees Receipt', file: '1stSemesterFees.pdf', available: !!candidate.fee_sem1 },
                        { title: '1st Year Fees Receipt', file: '1stYearFees.pdf', available: false },
                      ].map((doc, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 16px' }}>
                            <div style={{ fontWeight: 700, color: '#0f172a' }}>{doc.title}</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{doc.file}</div>
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <span style={{ padding: '3px 10px', borderRadius: '12px', background: doc.available ? '#dcfce7' : '#f1f5f9', color: doc.available ? '#16a34a' : '#64748b', fontWeight: 700, fontSize: '0.75rem' }}>
                              {doc.available ? 'Available' : 'Not found'}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                              <button
                                disabled={!doc.available}
                                onClick={() => {
                                  if (doc.title === 'Application Form') setShowApplicationFormPDF(true);
                                }}
                                style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: doc.available ? '#ffffff' : '#f1f5f9', color: doc.available ? '#0f172a' : '#94a3b8', fontSize: '0.775rem', fontWeight: 600, cursor: doc.available ? 'pointer' : 'not-allowed' }}
                              >
                                👁 View
                              </button>
                              <button
                                disabled={!doc.available}
                                onClick={() => {
                                  if (doc.title === 'Application Form') setShowApplicationFormPDF(true);
                                }}
                                style={{ padding: '6px 12px', borderRadius: '6px', background: doc.available ? '#2563eb' : '#cbd5e1', color: '#ffffff', border: 'none', fontSize: '0.775rem', fontWeight: 600, cursor: doc.available ? 'pointer' : 'not-allowed' }}
                              >
                                📥 Download
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PERSONAL DETAILS */}
          {activeTab === 'Personal Details' && (
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px' }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>Personal Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', fontSize: '0.875rem' }}>
                <div><span style={{ color: '#64748b' }}>Full Name:</span> <strong style={{ color: '#0f172a', display: 'block' }}>{candidate.name}</strong></div>
                <div><span style={{ color: '#64748b' }}>Email:</span> <strong style={{ color: '#0f172a', display: 'block' }}>{candidate.email}</strong></div>
                <div><span style={{ color: '#64748b' }}>Phone:</span> <strong style={{ color: '#0f172a', display: 'block' }}>{candidate.contact_number}</strong></div>
                <div><span style={{ color: '#64748b' }}>Address:</span> <strong style={{ color: '#0f172a', display: 'block' }}>{candidate.address || 'N/A'}</strong></div>
              </div>
            </div>
          )}

          {/* TAB 4: EDUCATION */}
          {activeTab === 'Education' && (
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px' }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>Education Details</h3>
              <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', background: '#f8fafc' }}>
                <div style={{ fontWeight: 700, color: '#0f172a' }}>Class 12 / Higher Secondary</div>
                <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>Council of Higher Secondary Education</div>
                <div style={{ fontSize: '0.85rem', color: '#0f172a', marginTop: '8px' }}>Year: 2021 | Percentage/CGPA: 81%</div>
              </div>
            </div>
          )}

          {/* OTHER TABS FALLBACK */}
          {(activeTab === 'Time Line' || activeTab === 'Activity Log' || activeTab === 'Email History') && (
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px', textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>
              ℹ️ No historical log entries recorded for {activeTab}.
            </div>
          )}

        </div>
      </div>

      {/* Official Generated Application Form PDF Modal */}
      {showApplicationFormPDF && (
        <ApplicationFormPDFModal
          student={{
            id: candidate.student_id || candidate.id,
            name: candidate.name,
            email: candidate.email,
            contact_number: candidate.contact_number,
            address: candidate.address,
            priority_1: candidate.priority_1,
            priority_2: candidate.priority_2 || '',
            priority_3: candidate.priority_3 || '',
            program: candidate.priority_1,
            fee_application: true,
            fee_admission: !!candidate.fee_admission,
          } as any}
          onClose={() => setShowApplicationFormPDF(false)}
        />
      )}
    </div>
  );
}
