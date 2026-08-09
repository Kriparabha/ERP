'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ApplicationFormPDFModal from '@/components/ApplicationFormPDFModal';

interface FeeProgressProps {
  studentId: string;
  studentProgram: string;
  initialFees: {
    fee_application: boolean;
    fee_admission: boolean;
    fee_sem1: boolean;
    fee_sem2: boolean;
    fee_sem3: boolean;
    fee_sem4: boolean;
    fee_sem5: boolean;
    fee_sem6: boolean;
    fee_sem7: boolean;
    fee_sem8: boolean;
  };
  isAdmin: boolean;
  hasUploadedDocs?: boolean;
}

export default function FeeProgress({ studentId, studentProgram, initialFees, isAdmin, hasUploadedDocs }: FeeProgressProps) {
  const router = useRouter();
  const [fees, setFees] = useState(initialFees);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Dynamic Course/Semester Config State
  const [courses, setCourses] = useState<any[]>([]);
  const [semesters, setSemesters] = useState<any[]>([]);
  const [loadingConfig, setLoadingConfig] = useState(true);

  // Simulated Payment Modal State
  const [activeModalItem, setActiveModalItem] = useState<{ key: string; name: string; amount: number } | null>(null);
  const [paymentForm, setPaymentForm] = useState({
    cardName: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
  });

  // Receipt Modal State
  const [receiptModal, setReceiptModal] = useState<{ item: { key: string; name: string; amount: number }; autoPrint?: boolean } | null>(null);

  // Application Form PDF Modal State
  const [showApplicationFormPDF, setShowApplicationFormPDF] = useState(false);
  const [studentRecord, setStudentRecord] = useState<any>(null);

  useEffect(() => {
    fetch('/api/student/profile')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.student) {
          setStudentRecord(data.student);
        }
      })
      .catch(err => console.error('Failed to fetch student record in FeeProgress:', err));
  }, []);

  // Fetch course and semester fee structure dynamically
  useEffect(() => {
    setLoadingConfig(true);
    Promise.all([
      fetch('/api/courses').then(res => res.json()),
      fetch('/api/semesters').then(res => res.json())
    ]).then(([coursesData, semestersData]) => {
      if (coursesData.success && Array.isArray(coursesData.courses)) {
        setCourses(coursesData.courses);
      }
      if (semestersData.success && Array.isArray(semestersData.semesters)) {
        setSemesters(semestersData.semesters);
      }
    }).catch(err => {
      console.error('Failed to load courses/semesters in FeeProgress:', err);
    }).finally(() => {
      setLoadingConfig(false);
    });
  }, []);

  // Compute dynamic fee items for student portal (Keep Application Fee only as of now)
  const getDynamicFeeItems = () => {
    return [
      { key: 'fee_application', name: 'Application Fee', amount: 500 }
    ];
  };


  const feeItems = getDynamicFeeItems();

  // Calculate percentage of fees paid
  const paidCount = feeItems.reduce((count, item) => count + (fees[item.key as keyof typeof initialFees] ? 1 : 0), 0);
  const percentage = feeItems.length > 0 ? Math.round((paidCount / feeItems.length) * 100) : 0;

  // Admin Toggle Handler (Manual Override)
  const handleAdminToggle = async (key: keyof typeof initialFees) => {
    if (!isAdmin || saving) return;

    setError(null);
    setSaving(true);
    const updatedValue = !fees[key];
    const originalFees = { ...fees };

    // Optimistically update UI
    setFees((prev) => ({ ...prev, [key]: updatedValue }));

    try {
      const res = await fetch(`/api/students/${studentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fees: {
            [key]: updatedValue,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update fee record');
      }
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Error occurred while saving payment status.');
      setFees(originalFees);
    } finally {
      setSaving(false);
    }
  };

  // Student Payment Gateway Submission
  const handleProcessPayment = async (e: React.FormEvent) => {
    if (!activeModalItem || saving) return;
    e.preventDefault();

    setError(null);
    setSaving(true);

    try {
      const res = await fetch('/api/student/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feeKey: activeModalItem.key, studentId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Payment gateway failed.');
      }

      setFees((prev) => ({ ...prev, [activeModalItem.key as keyof typeof initialFees]: true }));
      const paidItem = activeModalItem;
      setActiveModalItem(null);
      setPaymentForm({ cardName: '', cardNumber: '', cardExpiry: '', cardCvv: '' });
      setReceiptModal({ item: paidItem, autoPrint: false });
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Payment processing failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fee-status-section glass-panel">
      <div className="fee-progress-header">
        <div>
          <h2>💳 Fee Payment & Semester Progress</h2>
          {error && (
            <div className="error-message" style={{ margin: '10px 0 0 0', padding: '8px 12px' }}>
              {error}
            </div>
          )}
        </div>
        <div className="fee-progress-percentage">
          {percentage}% Complete ({paidCount} of {feeItems.length} Paid)
        </div>
      </div>

      {/* Progress Bar Track */}
      <div className="fee-progress-track">
        <div className="fee-progress-fill" style={{ width: `${percentage}%` }} />
      </div>

      {/* Fee Progress List */}
      {loadingConfig ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '40px 0', flexDirection: 'column', gap: '12px', width: '100%' }}>
          <div className="spinner" style={{ width: '24px', height: '24px', borderWidth: '2px', borderColor: 'var(--primary)' }} />
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Loading course fee structure...</span>
        </div>
      ) : (
        <div className="fee-grid">
          {feeItems.map((item, index) => {
            const isPaid = fees[item.key as keyof typeof initialFees];

            // For students: Determine if this checkpoint is active or locked
            const isPrecedingPaid = index === 0 || fees[feeItems[index - 1].key as keyof typeof initialFees];
            const isActiveDue = !isPaid && isPrecedingPaid;
            const isLocked = !isPaid && !isPrecedingPaid;

            let cardClass = '';
            if (isPaid) cardClass = 'paid';
            else if (isActiveDue) cardClass = 'active-due';
            else if (isLocked) cardClass = 'locked';

            return (
              <div key={item.key} className={`fee-item-card ${cardClass}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                  <span className="fee-item-name">{item.name}</span>
                  {isLocked && (
                    <span className="lock-badge">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: '12px', height: '12px' }}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                      </svg>
                    </span>
                  )}
                </div>

                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Amount: Rs. {item.amount.toLocaleString()}</div>

                {isAdmin ? (
                  /* Admin View */
                  <label className="fee-checkbox-label" style={{ marginTop: 'auto' }}>
                    <input
                      type="checkbox"
                      className="fee-checkbox"
                      checked={isPaid}
                      onChange={() => handleAdminToggle(item.key as keyof typeof initialFees)}
                      disabled={saving}
                    />
                    <span>{isPaid ? 'Paid' : 'Mark Paid'}</span>
                  </label>
                ) : (
                  /* Student View */
                  <div style={{ width: '100%', marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {isPaid ? (
                      <>
                        <span className="badge badge-success" style={{ textAlign: 'center' }}>✓ Paid</span>
                        <div style={{ display: 'flex', gap: '6px', width: '100%', flexWrap: 'wrap' }}>
                          <button
                            onClick={() => setReceiptModal({ item, autoPrint: false })}
                            style={{
                              flex: 1,
                              padding: '5px 8px',
                              borderRadius: '6px',
                              border: '1px solid #cbd5e1',
                              background: '#ffffff',
                              color: '#334155',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                            }}
                          >
                            👁 Receipt
                          </button>
                          <button
                            onClick={() => setReceiptModal({ item, autoPrint: true })}
                            style={{
                              flex: 1,
                              padding: '5px 8px',
                              borderRadius: '6px',
                              background: '#2563eb',
                              border: 'none',
                              color: '#ffffff',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                            }}
                          >
                            📥 Download
                          </button>
                        </div>
                        <button
                          onClick={() => setShowApplicationFormPDF(true)}
                          style={{
                            width: '100%',
                            padding: '6px 10px',
                            borderRadius: '6px',
                            border: '1px solid #16a34a',
                            background: '#f0fdf4',
                            color: '#15803d',
                            fontSize: '0.775rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px',
                          }}
                        >
                          📄 View Application Form (PDF)
                        </button>
                      </>
                    ) : isActiveDue ? (
                      <button
                        onClick={() => setActiveModalItem(item)}
                        className="btn btn-primary btn-sm active-pay-btn"
                        style={{ width: '100%' }}
                      >
                        Pay Now (Rs. {item.amount.toLocaleString()})
                      </button>
                    ) : (
                      <span className="badge badge-warning" style={{ opacity: 0.5, textAlign: 'center' }}>
                        Locked
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Simulated Payment Gateway Modal */}
      {activeModalItem && (
        <div className="modal-overlay">
          <div className="modal-card glass-panel">
            <div className="modal-title">
              <h3>🔒 Secure Payment Gateway</h3>
              <p className="subtitle" style={{ fontSize: '0.8rem' }}>
                Simulated Payment Gateway transaction environment.
              </p>
            </div>

            <div className="modal-amount-display">
              <span className="modal-amount-label">Payable Amount for {activeModalItem.name}</span>
              <div className="modal-amount-val">Rs. {activeModalItem.amount.toLocaleString()}</div>
            </div>

            <form onSubmit={handleProcessPayment} className="card-form-grid">
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Cardholder Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  className="input-control"
                  value={paymentForm.cardName}
                  onChange={(e) => setPaymentForm({ ...paymentForm, cardName: e.target.value })}
                  disabled={saving}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Card Number</label>
                <input
                  type="text"
                  required
                  pattern="\d{16}"
                  maxLength={16}
                  placeholder="4111 2222 3333 4444 (16 digits)"
                  className="input-control"
                  value={paymentForm.cardNumber}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, cardNumber: e.target.value.replace(/\D/g, '') })
                  }
                  disabled={saving}
                />
              </div>

              <div className="card-expiry-cvv">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Expiry (MM/YY)</label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    placeholder="12/28"
                    className="input-control"
                    value={paymentForm.cardExpiry}
                    onChange={(e) => setPaymentForm({ ...paymentForm, cardExpiry: e.target.value })}
                    disabled={saving}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">CVV</label>
                  <input
                    type="password"
                    required
                    pattern="\d{3}"
                    maxLength={3}
                    placeholder="•••"
                    className="input-control"
                    value={paymentForm.cardCvv}
                    onChange={(e) =>
                      setPaymentForm({ ...paymentForm, cardCvv: e.target.value.replace(/\D/g, '') })
                    }
                    disabled={saving}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setActiveModalItem(null);
                    setPaymentForm({ cardName: '', cardNumber: '', cardExpiry: '', cardCvv: '' });
                  }}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? (
                    <>
                      <div className="spinner" style={{ width: '16px', height: '16px', marginRight: '6px' }} />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <span>Pay Rs. {activeModalItem.amount.toLocaleString()}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Payment Receipt Modal */}
      {receiptModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(6px)',
          zIndex: 999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            width: '100%',
            maxWidth: '520px',
            padding: '32px',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
            border: '1px solid #cbd5e1',
          }} className="printable-area">
            
            {/* Academic Header with Logo & Campus Addresses */}
            <div style={{ textAlign: 'center', borderBottom: '3px double #0f172a', paddingBottom: '16px', marginBottom: '20px' }}>
              <img src="/gcu-logo.png" alt="Girijananda Chowdhury University Emblem" style={{ width: '85px', height: '85px', margin: '0 auto 10px auto', display: 'block', objectFit: 'contain' }} />
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 900, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                GIRIJANANDA CHOWDHURY UNIVERSITY, ASSAM
              </h2>
              <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '4px', lineHeight: '1.4' }}>
                <div><strong>Main Campus (Guwahati):</strong> Hathkhowapara, Azara, Guwahati, Assam 781017</div>
                <div><strong>Constituent Campus (Tezpur):</strong> Kunderbari Road, Dekargaon, Tezpur, Assam 784501</div>
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#2563eb', marginTop: '10px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                OFFICIAL ACADEMIC FEE PAYMENT RECEIPT (2026-2027)
              </div>
              <div style={{ display: 'inline-block', marginTop: '8px', padding: '4px 14px', background: '#dcfce7', color: '#15803d', fontWeight: 800, borderRadius: '12px', fontSize: '0.75rem', border: '1px solid #bbf7d0' }}>
                ✓ PAYMENT VERIFIED & CONFIRMED • ACCOUNTS OFFICE
              </div>
            </div>

            {/* Receipt Details Table */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.875rem', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                <span style={{ color: '#64748b' }}>Receipt No:</span>
                <strong style={{ color: '#0f172a', fontFamily: 'monospace' }}>REC-2026-FEE-{receiptModal.item.key.toUpperCase()}-{studentId}</strong>
              </div>

              {studentRecord?.name && (
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                  <span style={{ color: '#64748b' }}>Student Name:</span>
                  <strong style={{ color: '#0f172a' }}>{studentRecord.name}</strong>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                <span style={{ color: '#64748b' }}>Student ID / Reg No:</span>
                <strong style={{ color: '#2563eb' }}>{studentId}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                <span style={{ color: '#64748b' }}>Academic Program:</span>
                <strong style={{ color: '#0f172a' }}>{studentProgram || 'Admitted Program'}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                <span style={{ color: '#64748b' }}>Fee Description:</span>
                <strong style={{ color: '#0f172a' }}>{receiptModal.item.name}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                <span style={{ color: '#64748b' }}>Payment Date & Time:</span>
                <strong style={{ color: '#0f172a' }}>{new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                <span style={{ color: '#64748b' }}>Payment Gateway Mode:</span>
                <strong style={{ color: '#0f172a' }}>Online Payment Gateway (Confirmed)</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', background: '#f8fafc', border: '1px solid #e2e8f0', padding: '14px 16px', borderRadius: '12px', marginTop: '6px' }}>
                <span style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>Total Amount Paid:</span>
                <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#16a34a' }}>Rs. {receiptModal.item.amount.toLocaleString()}</span>
              </div>
            </div>

            {/* System Generated Disclaimer */}
            <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: '12px', marginBottom: '20px', textAlign: 'center', color: '#64748b', fontSize: '0.75rem' }}>
              This is an official computer system-generated electronic payment receipt. No physical signature is required.
            </div>

            {/* Receipt Footer Actions */}
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setReceiptModal(null)}
                style={{ padding: '10px 16px', borderRadius: '10px', background: '#f1f5f9', border: 'none', color: '#475569', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer' }}
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => setShowApplicationFormPDF(true)}
                style={{ padding: '10px 16px', borderRadius: '10px', background: '#f0fdf4', border: '1px solid #16a34a', color: '#15803d', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <span>📄 View Application Form</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                style={{ padding: '10px 18px', borderRadius: '10px', background: '#2563eb', border: 'none', color: '#ffffff', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <span>🖨️ Print / Download Bill</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Application Form PDF Modal */}
      {showApplicationFormPDF && (
        <ApplicationFormPDFModal
          student={studentRecord || {
            id: studentId,
            name: 'Student Applicant',
            email: '',
            contact_number: '',
            priority_1: studentProgram,
            priority_2: '',
            priority_3: '',
            program: studentProgram,
            fee_application: true,
          } as any}
          onClose={() => setShowApplicationFormPDF(false)}
        />
      )}
    </div>
  );
}
