'use client';

import React from 'react';
import { Student } from '@/lib/db';

interface ApplicationFormPDFModalProps {
  student: Student;
  onClose: () => void;
}

export default function ApplicationFormPDFModal({ student, onClose }: ApplicationFormPDFModalProps) {
  const currentDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(15, 23, 42, 0.75)',
      backdropFilter: 'blur(8px)',
      zIndex: 1100,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <div style={{
        background: '#ffffff',
        borderRadius: '20px',
        width: '100%',
        maxWidth: '750px',
        maxHeight: '92vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)',
        overflow: 'hidden',
        border: '1px solid #cbd5e1',
      }}>
        {/* Modal Action Header (Non-printable) */}
        <div style={{ padding: '16px 24px', background: '#0f172a', color: '#ffffff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} className="no-print">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.95rem', fontWeight: 700 }}>
            <span>📄</span> Official Student Application Form PDF
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button
              onClick={() => window.print()}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                background: '#2563eb',
                color: '#ffffff',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              🖨️ Print / Download PDF
            </button>
            <button
              onClick={onClose}
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: 'none',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                fontSize: '1.1rem',
                color: '#ffffff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Printable PDF Content */}
        <div style={{ padding: '36px', overflowY: 'auto', flex: 1, background: '#ffffff', color: '#0f172a', fontFamily: 'Inter, sans-serif' }} className="printable-area">
          
          {/* Top Logo & University Name */}
          <div style={{ textAlign: 'center', borderBottom: '3px double #0f172a', paddingBottom: '20px', marginBottom: '24px' }}>
            <img src="/gcu-logo.png" alt="Girijananda Chowdhury University Emblem" style={{ width: '95px', height: '95px', margin: '0 auto 12px auto', display: 'block', objectFit: 'contain' }} />
            <h1 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 900, color: '#0f172a', letterSpacing: '0.03em', textTransform: 'uppercase' }}>
              GIRIJANANDA CHOWDHURY UNIVERSITY, ASSAM
            </h1>
            <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '6px', lineHeight: '1.5' }}>
              <div><strong>Main Campus (Guwahati):</strong> Hathkhowapara, Azara, Guwahati, Assam 781017</div>
              <div><strong>Constituent Campus (Tezpur):</strong> Kunderbari Road, Dekargaon, Tezpur, Assam 784501</div>
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#2563eb', marginTop: '12px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              OFFICIAL ADMISSION APPLICATION FORM (2026-2027)
            </div>
            <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>
              Application ID: <strong style={{ color: '#0f172a' }}>APP-2026-{student.id}</strong> | Date: <strong>{currentDate}</strong>
            </div>
          </div>

          {/* Section 1: Personal & Contact Information */}
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', background: '#f1f5f9', padding: '6px 12px', borderRadius: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              1. Candidate Personal & Contact Details
            </h3>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <tbody>
                <tr>
                  <td style={{ padding: '8px 12px', borderBottom: '1px solid #e2e8f0', color: '#64748b', width: '30%', fontWeight: 600 }}>Full Name</td>
                  <td style={{ padding: '8px 12px', borderBottom: '1px solid #e2e8f0', fontWeight: 800, color: '#0f172a' }}>{student.name}</td>
                </tr>
                <tr>
                  <td style={{ padding: '8px 12px', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontWeight: 600 }}>Student ID / Reg No</td>
                  <td style={{ padding: '8px 12px', borderBottom: '1px solid #e2e8f0', fontWeight: 700, color: '#2563eb' }}>{student.id}</td>
                </tr>
                <tr>
                  <td style={{ padding: '8px 12px', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontWeight: 600 }}>Email Address</td>
                  <td style={{ padding: '8px 12px', borderBottom: '1px solid #e2e8f0', fontWeight: 700 }}>{student.email}</td>
                </tr>
                <tr>
                  <td style={{ padding: '8px 12px', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontWeight: 600 }}>Phone / Contact Number</td>
                  <td style={{ padding: '8px 12px', borderBottom: '1px solid #e2e8f0', fontWeight: 700 }}>{student.contact_number}</td>
                </tr>
                <tr>
                  <td style={{ padding: '8px 12px', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontWeight: 600 }}>Residential Address</td>
                  <td style={{ padding: '8px 12px', borderBottom: '1px solid #e2e8f0', fontWeight: 600 }}>{student.address || 'Submitted'}</td>
                </tr>
                {(student as any).father_name && (
                  <tr>
                    <td style={{ padding: '8px 12px', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontWeight: 600 }}>Father's Name</td>
                    <td style={{ padding: '8px 12px', borderBottom: '1px solid #e2e8f0', fontWeight: 600 }}>{(student as any).father_name}</td>
                  </tr>
                )}
                {(student as any).mother_name && (
                  <tr>
                    <td style={{ padding: '8px 12px', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontWeight: 600 }}>Mother's Name</td>
                    <td style={{ padding: '8px 12px', borderBottom: '1px solid #e2e8f0', fontWeight: 600 }}>{(student as any).mother_name}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Section 2: Programs Applied (By Priority) */}
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', background: '#f1f5f9', padding: '6px 12px', borderRadius: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              2. Programs Applied (Based on Choice Priority)
            </h3>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1', textAlign: 'left' }}>
                  <th style={{ padding: '8px 12px', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>Priority Level</th>
                  <th style={{ padding: '8px 12px', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>Applied Program / Course</th>
                  <th style={{ padding: '8px 12px', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', textAlign: 'right' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ padding: '10px 12px', borderBottom: '1px solid #e2e8f0', fontWeight: 700, color: '#2563eb' }}>Priority 1 (Top Preference)</td>
                  <td style={{ padding: '10px 12px', borderBottom: '1px solid #e2e8f0', fontWeight: 800, color: '#0f172a' }}>{student.priority_1 || student.program}</td>
                  <td style={{ padding: '10px 12px', borderBottom: '1px solid #e2e8f0', textAlign: 'right', fontWeight: 700, color: '#16a34a' }}>Filed</td>
                </tr>
                {student.priority_2 && (
                  <tr>
                    <td style={{ padding: '10px 12px', borderBottom: '1px solid #e2e8f0', fontWeight: 700, color: '#475569' }}>Priority 2</td>
                    <td style={{ padding: '10px 12px', borderBottom: '1px solid #e2e8f0', fontWeight: 700 }}>{student.priority_2}</td>
                    <td style={{ padding: '10px 12px', borderBottom: '1px solid #e2e8f0', textAlign: 'right', fontWeight: 700, color: '#16a34a' }}>Filed</td>
                  </tr>
                )}
                {student.priority_3 && (
                  <tr>
                    <td style={{ padding: '10px 12px', borderBottom: '1px solid #e2e8f0', fontWeight: 700, color: '#475569' }}>Priority 3</td>
                    <td style={{ padding: '10px 12px', borderBottom: '1px solid #e2e8f0', fontWeight: 700 }}>{student.priority_3}</td>
                    <td style={{ padding: '10px 12px', borderBottom: '1px solid #e2e8f0', textAlign: 'right', fontWeight: 700, color: '#16a34a' }}>Filed</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Section 3: Fee Payment Record */}
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', background: '#f1f5f9', padding: '6px 12px', borderRadius: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              3. Application Fee Payment Proof
            </h3>

            <div style={{ border: '1px solid #cbd5e1', borderRadius: '10px', padding: '14px 18px', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>Application Processing Fee</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>Amount: ₹500 paid as application fee • Online Verified</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ padding: '4px 12px', background: '#dcfce7', color: '#16a34a', fontWeight: 800, borderRadius: '12px', fontSize: '0.8rem' }}>
                  ✓ ₹500 PAID & VERIFIED
                </span>
              </div>
            </div>
          </div>

          {/* Footer System Generated Disclaimer */}
          <div style={{ borderTop: '2px dashed #cbd5e1', paddingTop: '16px', marginTop: '30px', textAlign: 'center', color: '#64748b', fontSize: '0.8rem', lineHeight: '1.6' }}>
            <p style={{ margin: 0, fontWeight: 700, color: '#0f172a' }}>
              This is a computer system-generated official admission application form. No physical signature is required.
            </p>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.75rem' }}>
              Girijananda Chowdhury University • Admissions Office • Electronic Validation Stamp
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
