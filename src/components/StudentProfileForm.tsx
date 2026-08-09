'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import DocumentManager from '@/components/DocumentManager';
import ApplicationFormPDFModal from '@/components/ApplicationFormPDFModal';
import { Student, Course } from '@/lib/db';

interface StudentProfileFormProps {
  student: Student;
  courses: Course[];
  applicantStatus: string;
  onNavigateToFees?: () => void;
}

export default function StudentProfileForm({ student, courses, applicantStatus, onNavigateToFees }: StudentProfileFormProps) {

  const router = useRouter();

  // Basic Form State
  const [form, setForm] = useState({
    name: student.name || '',
    email: student.email || '',
    contact_number: student.contact_number || '',
    address: student.address || '',
    city: (student as any).city || '',
    state: (student as any).state || '',
    pincode: (student as any).pincode || '',
    dob: (student as any).dob || '',
    gender: (student as any).gender || '',
    blood_group: (student as any).blood_group || '',
    religion: (student as any).religion || '',
    category: (student as any).category || '',
    whatsapp: (student as any).whatsapp || student.contact_number || '',
    father_name: (student as any).father_name || '',
    father_phone: (student as any).father_phone || '',
    mother_name: (student as any).mother_name || '',
    mother_phone: (student as any).mother_phone || '',
    priority_1: student.priority_1 || '',
    priority_2: student.priority_2 || '',
    priority_3: student.priority_3 || '',
    photo_url: student.photo_url || '',
  });

  const [fees, setFees] = useState({
    fee_application: student.fee_application || false,
    fee_admission: student.fee_admission || false,
  });

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Application Form PDF Modal State
  const [showApplicationFormPDF, setShowApplicationFormPDF] = useState(false);

  // Payment Modal State
  const [paymentModal, setPaymentModal] = useState<{ feeKey: 'fee_application' | 'fee_admission'; title: string; amount: number } | null>(null);
  const [paymentForm, setPaymentForm] = useState({
    cardName: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
  });
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  // Photo Upload Handler
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Photo size should be less than 5MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setForm(prev => ({ ...prev, photo_url: event.target!.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  // Sync state if student prop updates
  useEffect(() => {
    setFees({
      fee_application: student.fee_application || false,
      fee_admission: student.fee_admission || false,
    });
  }, [student]);

  // Profile completion calculation
  const calculateProgress = () => {
    const required = [
      form.name,
      form.email,
      form.contact_number,
      form.address,
      form.priority_1,
      form.priority_2,
      form.priority_3,
    ];
    const optional = [
      form.dob,
      form.gender,
      form.blood_group,
      form.whatsapp,
      form.father_name,
      form.photo_url,
      fees.fee_application,
      fees.fee_admission,
    ];
    const reqCompleted = required.filter(Boolean).length;
    const optCompleted = optional.filter(Boolean).length;

    const percent = Math.min(100, Math.round(((reqCompleted * 10 + optCompleted * 3.75) / 100) * 100));
    return percent;
  };

  const progressPercent = calculateProgress();

  // Save Profile Handler
  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);

    try {
      const res = await fetch('/api/student/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (data.success) {
        setMsg({
          type: 'success',
          text: data.applicantCreated
            ? '✅ Profile & Admission Application submitted successfully!'
            : '✅ Profile details updated successfully.',
        });
        router.refresh();
      } else {
        setMsg({ type: 'error', text: data.error || 'Failed to update profile.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'An error occurred while saving profile.' });
    } finally {
      setSaving(false);
    }
  }

  // Handle Payment Gateway Process
  async function handleProcessPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!paymentModal) return;

    setPaying(true);
    setPayError(null);

    try {
      const res = await fetch('/api/student/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feeKey: paymentModal.feeKey, studentId: student.id }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setFees(prev => ({ ...prev, [paymentModal.feeKey]: true }));
        setPaymentModal(null);
        setPaymentForm({ cardName: '', cardNumber: '', cardExpiry: '', cardCvv: '' });
        setMsg({ type: 'success', text: `✅ ${paymentModal.title} processed successfully!` });
        router.refresh();
      } else {
        setPayError(data.error || 'Payment process failed.');
      }
    } catch (err: any) {
      setPayError(err.message || 'Payment processing error.');
    } finally {
      setPaying(false);
    }
  }

  // Check PA Allowed Status
  const isPaAllowed =
    applicantStatus === 'PA Allowed' ||
    applicantStatus === 'Approved' ||
    applicantStatus === 'Pa Allowed' ||
    (student as any).status === 'PA Allowed' ||
    (student as any).status === 'Approved';

  const isAdmitted = fees.fee_admission || applicantStatus === 'Admitted';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
      
      {/* 1. Header Profile Summary Card */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '20px',
        padding: '24px 28px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {/* Avatar / Photo Dropzone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: '#f1f5f9',
              border: '2px dashed #cbd5e1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              overflow: 'hidden',
              position: 'relative',
              flexShrink: 0,
            }}
            title="Click to change photo"
          >
            {form.photo_url ? (
              <img src={form.photo_url} alt={form.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ textAlign: 'center', color: '#64748b' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                  <circle cx="12" cy="13" r="4"></circle>
                </svg>
                <div style={{ fontSize: '0.65rem', fontWeight: 600, marginTop: '2px' }}>Upload</div>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoSelect} style={{ display: 'none' }} />
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Student Profile
            </div>
            <h2 style={{ margin: '4px 0', fontSize: '1.4rem', fontWeight: 800, color: '#0f172a' }}>
              {form.name || 'Student Name'}
            </h2>
            <div style={{ fontSize: '0.85rem', color: '#64748b', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <span>ID: <strong style={{ color: '#2563eb' }}>{student.id}</strong></span>
              <span>•</span>
              <span>Program: <strong style={{ color: '#0f172a' }}>{student.program || 'Not Assigned'}</strong></span>
            </div>
          </div>
        </div>

        {/* Progress Gauge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', background: '#f8fafc', padding: '12px 20px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
          <div style={{ position: 'relative', width: '54px', height: '54px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="54" height="54" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" stroke="#e2e8f0" strokeWidth="10" fill="none" />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#2563eb"
                strokeWidth="10"
                fill="none"
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - (251.2 * progressPercent) / 100}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
              />
            </svg>
            <span style={{ position: 'absolute', fontSize: '0.85rem', fontWeight: 800, color: '#0f172a' }}>
              {progressPercent}%
            </span>
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>Profile Complete</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
              {progressPercent >= 100 ? 'All steps completed!' : 'Fill missing details to finish'}
            </div>
          </div>
        </div>
      </div>

      {/* Profile Details Form (Step 1 & Step 2) */}
      <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
        
        {/* STEP 1: Basic Personal & Contact Info */}
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '28px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '16px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem' }}>
              1
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>Basic Personal & Contact Info</h3>
              <p style={{ margin: '2px 0 0 0', fontSize: '0.825rem', color: '#64748b' }}>
                Your official contact details, residential address, and family information.
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            {/* Full Name */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Full Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Enter full name"
                style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: '#ffffff' }}
              />
            </div>

            {/* Email Address */}
            <div>
              <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                <span>Email Address *</span>
                {student.email && <span style={{ color: '#d97706', fontSize: '0.75rem' }}>🔒 Locked</span>}
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="email@example.com"
                disabled={!!student.email}
                style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: student.email ? '#f8fafc' : '#ffffff' }}
              />
            </div>

            {/* Phone */}
            <div>
              <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                <span>Phone Number (10 digits) *</span>
                {student.contact_number && <span style={{ color: '#d97706', fontSize: '0.75rem' }}>🔒 Locked</span>}
              </label>
              <input
                type="text"
                required
                value={form.contact_number}
                onChange={e => setForm({ ...form, contact_number: e.target.value })}
                placeholder="10 digit contact"
                disabled={!!student.contact_number}
                style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: student.contact_number ? '#f8fafc' : '#ffffff' }}
              />
            </div>

            {/* WhatsApp */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>WhatsApp Number</label>
              <input
                type="text"
                value={form.whatsapp}
                onChange={e => setForm({ ...form, whatsapp: e.target.value })}
                placeholder="WhatsApp contact"
                style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: '#ffffff' }}
              />
            </div>

            {/* Date of Birth */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Date of Birth</label>
              <input
                type="date"
                value={form.dob}
                onChange={e => setForm({ ...form, dob: e.target.value })}
                style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: '#ffffff' }}
              />
            </div>

            {/* Gender */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Gender</label>
              <select
                value={form.gender}
                onChange={e => setForm({ ...form, gender: e.target.value })}
                style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: '#ffffff' }}
              >
                <option value="">-- Select Gender --</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Address Section */}
          <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #f1f5f9' }}>
            <h4 style={{ margin: '0 0 16px 0', fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Current Residential Address</h4>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Address Line *</label>
                <textarea
                  rows={2}
                  required
                  value={form.address}
                  onChange={e => setForm({ ...form, address: e.target.value })}
                  placeholder="Street, locality, area..."
                  style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: '#ffffff', fontFamily: 'inherit' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>City / Town</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={e => setForm({ ...form, city: e.target.value })}
                  placeholder="City"
                  style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: '#ffffff' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>State</label>
                <input
                  type="text"
                  value={form.state}
                  onChange={e => setForm({ ...form, state: e.target.value })}
                  placeholder="State"
                  style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: '#ffffff' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Pincode</label>
                <input
                  type="text"
                  value={form.pincode}
                  onChange={e => setForm({ ...form, pincode: e.target.value })}
                  placeholder="Pincode"
                  style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: '#ffffff' }}
                />
              </div>
            </div>
          </div>

          {/* Family Section */}
          <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #f1f5f9' }}>
            <h4 style={{ margin: '0 0 16px 0', fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Family Information</h4>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Father's Name</label>
                <input
                  type="text"
                  value={form.father_name}
                  onChange={e => setForm({ ...form, father_name: e.target.value })}
                  placeholder="Father's full name"
                  style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: '#ffffff' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Father's Phone</label>
                <input
                  type="text"
                  value={form.father_phone}
                  onChange={e => setForm({ ...form, father_phone: e.target.value })}
                  placeholder="10 digit contact"
                  style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: '#ffffff' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Mother's Name</label>
                <input
                  type="text"
                  value={form.mother_name}
                  onChange={e => setForm({ ...form, mother_name: e.target.value })}
                  placeholder="Mother's full name"
                  style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: '#ffffff' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Mother's Phone</label>
                <input
                  type="text"
                  value={form.mother_phone}
                  onChange={e => setForm({ ...form, mother_phone: e.target.value })}
                  placeholder="10 digit contact"
                  style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: '#ffffff' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* STEP 2: Choosing Program Priorities */}
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '28px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '16px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f3e8ff', color: '#9333ea', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem' }}>
              2
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>Program Priorities Selection</h3>
              <p style={{ margin: '2px 0 0 0', fontSize: '0.825rem', color: '#64748b' }}>
                Select your top 3 preferred academic programs for admission evaluation.
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
            {/* Priority 1 */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Priority 1 Program *</label>
              <select
                required
                value={form.priority_1}
                onChange={e => setForm({ ...form, priority_1: e.target.value })}
                style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: '#ffffff' }}
              >
                <option value="">-- Choose Priority 1 --</option>
                {courses.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Priority 2 */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Priority 2 Program *</label>
              <select
                required
                value={form.priority_2}
                onChange={e => setForm({ ...form, priority_2: e.target.value })}
                style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: '#ffffff' }}
              >
                <option value="">-- Choose Priority 2 --</option>
                {courses.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Priority 3 */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Priority 3 Program *</label>
              <select
                required
                value={form.priority_3}
                onChange={e => setForm({ ...form, priority_3: e.target.value })}
                style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: '#ffffff' }}
              >
                <option value="">-- Choose Priority 3 --</option>
                {courses.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '16px', marginTop: '24px' }}>
            {msg && (
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: msg.type === 'success' ? '#16a34a' : '#dc2626' }}>
                {msg.text}
              </span>
            )}
            <button
              type="submit"
              disabled={saving}
              style={{
                padding: '12px 28px',
                borderRadius: '10px',
                background: '#2563eb',
                color: '#ffffff',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: 'pointer',
                transition: 'background 0.2s ease',
              }}
            >
              {saving ? 'Saving Profile...' : 'Save Profile Details'}
            </button>
          </div>
        </div>
      </form>

      {/* STEP 3: Photo & Document Uploads */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '28px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
        <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '16px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f0fdf4', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem' }}>
            3
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>Document & Certificate Uploads</h3>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.825rem', color: '#64748b' }}>
              Upload marksheets, certificates, and identity verification documents.
            </p>
          </div>
        </div>

        <DocumentManager studentId={student.id} isAdmin={false} />
      </div>

      {/* STEP 4: Application Fee Payment */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '28px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
        <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '16px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem' }}>
            4
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>Application Fee (₹500)</h3>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.825rem', color: '#64748b' }}>
              Filing your application requires clearing the official application fee.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', padding: '16px 20px', background: '#f8fafc', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
          <div>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Application Processing Fee</div>
            <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>Amount: ₹500 • Mandatory for review</div>
          </div>

          {fees.fee_application ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '20px', background: '#dcfce7', color: '#16a34a', fontWeight: 700, fontSize: '0.85rem' }}>
              ✓ Application Fee Paid
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onNavigateToFees ? onNavigateToFees() : setPaymentModal({ feeKey: 'fee_application', title: 'Application Fee', amount: 500 })}
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                background: '#2563eb',
                color: '#ffffff',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span>Pay Application Fee (₹500) in Fees & Bills</span> ➔
            </button>
          )}
        </div>
      </div>

      {/* STEP 5: Official Application Form PDF Generation */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '28px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
        <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '16px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f0fdf4', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem' }}>
            5
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>Official Generated Application Form (PDF)</h3>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.825rem', color: '#64748b' }}>
              Your computer-generated official university application form with emblem logo, basic details, program priorities, and ₹500 fee receipt.
            </p>
          </div>
        </div>

        {fees.fee_application ? (
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '16px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '1.4rem' }}>📄</span>
                  <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#15803d' }}>
                    Application Form Generated & Verified
                  </span>
                </div>
                <p style={{ margin: '6px 0 0 0', fontSize: '0.85rem', color: '#166534', lineHeight: '1.5' }}>
                  Your official application form with university logo, candidate profile, priority choices, and ₹500 fee proof is ready.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setShowApplicationFormPDF(true)}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '10px',
                    border: '1px solid #15803d',
                    background: '#ffffff',
                    color: '#15803d',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  👁 View Application Form
                </button>
                <button
                  type="button"
                  onClick={() => setShowApplicationFormPDF(true)}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '10px',
                    background: '#16a34a',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  📥 Download PDF
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ background: '#fff7ed', border: '1px dashed #fdba74', borderRadius: '14px', padding: '20px', color: '#c2410c', fontSize: '0.875rem' }}>
            🔒 <strong>Application Form Locked:</strong> Complete basic details, choose program priorities, upload documents, and clear the ₹500 Application Fee to generate your official PDF application form.
          </div>
        )}
      </div>

      {/* Payment Gateway Modal */}
      {paymentModal && (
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
            borderRadius: '24px',
            width: '100%',
            maxWidth: '460px',
            padding: '32px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)',
            border: '1px solid #e2e8f0',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
                🔒 Payment Gateway
              </h3>
              <button
                type="button"
                onClick={() => setPaymentModal(null)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.4rem', color: '#64748b', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div style={{ background: '#eff6ff', padding: '16px', borderRadius: '14px', border: '1px solid #bfdbfe', marginBottom: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: '#1d4ed8', fontWeight: 600 }}>Total Payable for {paymentModal.title}</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#1e3a8a', marginTop: '2px' }}>
                ₹{paymentModal.amount.toLocaleString()}
              </div>
            </div>

            {payError && (
              <div style={{ padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', borderRadius: '8px', fontSize: '0.825rem', marginBottom: '16px' }}>
                {payError}
              </div>
            )}

            <form onSubmit={handleProcessPayment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Cardholder Name</label>
                <input
                  type="text"
                  required
                  placeholder="Name on card"
                  value={paymentForm.cardName}
                  onChange={e => setPaymentForm({ ...paymentForm, cardName: e.target.value })}
                  style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Card Number</label>
                <input
                  type="text"
                  required
                  maxLength={16}
                  placeholder="4111 2222 3333 4444"
                  value={paymentForm.cardNumber}
                  onChange={e => setPaymentForm({ ...paymentForm, cardNumber: e.target.value.replace(/\D/g, '') })}
                  style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Expiry (MM/YY)</label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    placeholder="12/28"
                    value={paymentForm.cardExpiry}
                    onChange={e => setPaymentForm({ ...paymentForm, cardExpiry: e.target.value })}
                    style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>CVV</label>
                  <input
                    type="password"
                    required
                    maxLength={3}
                    placeholder="•••"
                    value={paymentForm.cardCvv}
                    onChange={e => setPaymentForm({ ...paymentForm, cardCvv: e.target.value.replace(/\D/g, '') })}
                    style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                <button
                  type="button"
                  onClick={() => setPaymentModal(null)}
                  style={{ flex: 1, padding: '12px', borderRadius: '10px', background: '#f1f5f9', border: 'none', color: '#475569', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={paying}
                  style={{ flex: 2, padding: '12px', borderRadius: '10px', background: '#2563eb', border: 'none', color: '#ffffff', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' }}
                >
                  {paying ? 'Processing...' : `Pay ₹${paymentModal.amount.toLocaleString()}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Generated Application Form PDF Modal */}
      {showApplicationFormPDF && (
        <ApplicationFormPDFModal
          student={student}
          onClose={() => setShowApplicationFormPDF(false)}
        />
      )}
    </div>
  );
}
