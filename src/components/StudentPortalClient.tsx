'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import FeeProgress from '@/components/FeeProgress';
import DocumentManager from '@/components/DocumentManager';
import StudentLogoutButton from '@/components/StudentLogoutButton';
import StudentProfileForm from '@/components/StudentProfileForm';
import { Student, Course } from '@/lib/db';

interface Props {
  student: Student;
  courses: Course[];
  applicantStatus: string;
  session: {
    userId: string;
    role: 'admin' | 'student';
    name: string;
  };
}

export default function StudentPortalClient({
  student,
  courses,
  applicantStatus,
  session,
}: Props) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'profile' | 'attendance' | 'fees'>('dashboard');

  // Calculate profile completion percentage
  const calculateProfileCompletion = () => {
    const fieldsToTrack = [
      student.name,
      student.email,
      student.contact_number,
      student.address,
      student.program,
      student.photo_url,
      student.priority_1,
      student.priority_2,
      student.priority_3,
      student.created_at,
    ];
    // Out of 26 total fields benchmark
    const totalFields = 26;
    const filledBasic = fieldsToTrack.filter(Boolean).length;
    // Add extra points if extra_data exists
    let extraFieldsCount = 0;
    if (student.extra_data) {
      try {
        const parsed = typeof student.extra_data === 'string' ? JSON.parse(student.extra_data) : student.extra_data;
        extraFieldsCount = Object.keys(parsed).filter(k => !!parsed[k]).length;
      } catch (e) {
        // ignore
      }
    }
    const filledCount = Math.min(totalFields, filledBasic * 2 + extraFieldsCount);
    const percentage = Math.min(100, Math.round((filledCount / totalFields) * 100));
    return {
      percentage: percentage > 0 ? percentage : 58,
      filledCount: filledCount > 0 ? filledCount : 15,
      totalFields,
    };
  };

  const { percentage: profilePercent, filledCount, totalFields } = calculateProfileCompletion();

  // Dynamic greeting based on current local hour
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  // Student first name extractor
  const firstName = student.name ? student.name.trim().split(' ')[0] : 'Student';
  const initial = student.name ? student.name.trim().charAt(0).toUpperCase() : 'S';

  // Enrollment / ID calculations
  const studentIdDisplay = student.id || 'GCU20250681';
  const enrollmentNoDisplay = (student as any).enrollment_no || '2512027005';
  const programDisplay = student.program || 'MA in Economics';
  const semesterDisplay = (student as any).semester || '3rd Semester';

  // Calculate outstanding fees (All outstanding fees removed)
  const calculateOutstandingFees = () => {
    return {
      amount: 0,
      pendingBills: 0,
      statusText: 'No outstanding bills',
    };
  };

  const feeStatus = calculateOutstandingFees();

  return (
    <div className="gcu-student-portal-wrapper" style={{ minHeight: '100vh', background: '#f8fafc', color: '#1e293b', fontFamily: "'Inter', -apple-system, sans-serif" }}>
      {/* Main Top Header Navigation */}

      <header style={{
        background: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '14px 28px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
      }}>
        {/* Left Brand Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            boxShadow: '0 2px 8px rgba(30, 58, 138, 0.25)',
            border: '2px solid #3b82f6',
            flexShrink: 0,
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
              <path d="M6 12v5c3 3 9 3 12 0v-5"/>
            </svg>
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#1e3a8a', letterSpacing: '-0.01em' }}>
                GIRIJANANDA CHOWDHURY UNIVERSITY
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', marginTop: '1px' }}>
              <span style={{ fontWeight: 700, color: '#0f172a' }}>Student Portal</span>
              <span style={{ color: '#94a3b8' }}>•</span>
              <span style={{ color: '#64748b', fontWeight: 500 }}>Admitted Students</span>
            </div>
          </div>
        </div>

        {/* Right User Avatar Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: '#dbeafe',
              color: '#1d4ed8',
              fontWeight: 700,
              fontSize: '0.95rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid #bfdbfe',
            }}>
              {initial}
            </div>
            <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#1e293b' }}>
              {student.name}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <StudentLogoutButton />
          </div>

        </div>
      </header>

      {/* Portal Container with Sidebar & Content */}
      <div style={{ display: 'flex', minHeight: 'calc(100vh - 71px)' }}>
        {/* Left Sidebar */}
        <aside style={{
          width: '250px',
          background: '#ffffff',
          borderRight: '1px solid #e2e8f0',
          padding: '24px 16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}>
          <div>
            {/* Menu Header */}
            <div style={{
              fontSize: '0.7rem',
              fontWeight: 700,
              color: '#94a3b8',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginBottom: '16px',
              paddingLeft: '12px',
            }}>
              MENU
            </div>

            {/* Navigation List */}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {/* 1. Dashboard */}
              <button
                onClick={() => setActiveTab('dashboard')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  fontSize: '0.9rem',
                  fontWeight: activeTab === 'dashboard' ? 600 : 500,
                  color: activeTab === 'dashboard' ? '#2563eb' : '#475569',
                  background: activeTab === 'dashboard' ? '#eff6ff' : 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  width: '100%',
                  transition: 'all 0.15s ease',
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={activeTab === 'dashboard' ? '#2563eb' : '#64748b'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                  <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                  <rect x="14" y="14" width="7" height="7" rx="1"></rect>
                  <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                </svg>
                <span>Dashboard</span>
              </button>

              {/* 2. Profile */}
              <button
                onClick={() => setActiveTab('profile')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  fontSize: '0.9rem',
                  fontWeight: activeTab === 'profile' ? 600 : 500,
                  color: activeTab === 'profile' ? '#2563eb' : '#475569',
                  background: activeTab === 'profile' ? '#eff6ff' : 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  width: '100%',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={activeTab === 'profile' ? '#2563eb' : '#64748b'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                  <span>Profile</span>
                </div>
                
                {/* Profile Badge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{
                    width: '22px',
                    height: '22px',
                    borderRadius: '50%',
                    border: '2px solid #ea580c',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    color: '#ea580c',
                  }}>
                    {profilePercent}
                  </div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#ea580c' }}>
                    {profilePercent}%
                  </span>
                </div>
              </button>

              {/* 3. Attendance */}
              <button
                onClick={() => setActiveTab('attendance')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  fontSize: '0.9rem',
                  fontWeight: activeTab === 'attendance' ? 600 : 500,
                  color: activeTab === 'attendance' ? '#2563eb' : '#475569',
                  background: activeTab === 'attendance' ? '#eff6ff' : 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  width: '100%',
                  transition: 'all 0.15s ease',
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={activeTab === 'attendance' ? '#2563eb' : '#64748b'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <span>Attendance</span>
              </button>

              {/* 4. Fees & Bills */}
              <button
                onClick={() => setActiveTab('fees')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  fontSize: '0.9rem',
                  fontWeight: activeTab === 'fees' ? 600 : 500,
                  color: activeTab === 'fees' ? '#2563eb' : '#475569',
                  background: activeTab === 'fees' ? '#eff6ff' : 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  width: '100%',
                  transition: 'all 0.15s ease',
                }}
              >
                <span style={{ fontSize: '1rem', fontWeight: 700, color: activeTab === 'fees' ? '#2563eb' : '#64748b', width: '18px', textAlign: 'center' }}>
                  ₹
                </span>
                <span>Fees & Bills</span>
              </button>
            </nav>
          </div>

          {/* Sidebar Bottom Card: Profile Setup Prompt */}
          <div style={{
            background: '#fffbe6',
            border: '1px solid #fde68a',
            borderRadius: '16px',
            padding: '16px',
            marginTop: '20px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                border: '2.5px solid #d97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.7rem',
                fontWeight: 700,
                color: '#d97706',
                background: '#ffffff',
                flexShrink: 0,
              }}>
                {profilePercent}
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 700, color: '#92400e' }}>
                  Complete your profile
                </h4>
              </div>
            </div>

            <p style={{ margin: '0 0 12px 0', fontSize: '0.78rem', color: '#b45309', lineHeight: '1.4' }}>
              {profilePercent}% done — open Profile to finish.
            </p>

            <button
              onClick={() => setActiveTab('profile')}
              style={{
                width: '100%',
                padding: '8px 12px',
                background: '#d97706',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '0.8rem',
                cursor: 'pointer',
                transition: 'background 0.2s ease',
              }}
              onMouseOver={(e) => e.currentTarget.style.background = '#b45309'}
              onMouseOut={(e) => e.currentTarget.style.background = '#d97706'}
            >
              Continue setup
            </button>
          </div>
        </aside>

        {/* Main Content Body */}
        <main style={{ flex: 1, padding: '32px 40px', maxWidth: '1200px', margin: '0 auto' }}>
          {activeTab === 'dashboard' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
              {/* Hero Banner Card */}
              <div style={{
                background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 60%, #3b82f6 100%)',
                borderRadius: '20px',
                padding: '32px 36px',
                color: '#ffffff',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '24px',
                boxShadow: '0 10px 25px -5px rgba(37, 99, 235, 0.3)',
                position: 'relative',
                overflow: 'hidden',
              }}>
                {/* Background decorative shine */}
                <div style={{
                  position: 'absolute',
                  right: '-60px',
                  top: '-60px',
                  width: '240px',
                  height: '240px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.08)',
                  pointerEvents: 'none',
                }} />

                {/* Left Content */}
                <div style={{ position: 'relative', zIndex: 2, flex: 1 }}>
                  <div style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: '#bfdbfe',
                    marginBottom: '8px',
                    letterSpacing: '0.02em',
                  }}>
                    Student portal
                  </div>

                  <h1 style={{
                    fontSize: '2rem',
                    fontWeight: 800,
                    margin: '0 0 10px 0',
                    letterSpacing: '-0.02em',
                    lineHeight: '1.2',
                  }}>
                    {getGreeting()}, {firstName}
                  </h1>

                  <p style={{
                    fontSize: '0.95rem',
                    color: '#e0f2fe',
                    margin: '0 0 20px 0',
                    maxWidth: '560px',
                    lineHeight: '1.5',
                  }}>
                    Welcome to Girijananda Chowdhury University. Use this portal to track fees, attendance, and keep your profile up to date.
                  </p>

                  {/* Student ID & Enrollment details bar */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    fontSize: '0.8rem',
                    color: '#cbd5e1',
                    flexWrap: 'wrap',
                    fontWeight: 500,
                  }}>
                    <span>Student ID: <strong style={{ color: '#ffffff' }}>{studentIdDisplay}</strong></span>
                    <span>•</span>
                    <span>Enrollment No.: <strong style={{ color: '#ffffff' }}>{enrollmentNoDisplay}</strong></span>
                    <span>•</span>
                    <span><strong style={{ color: '#ffffff' }}>{programDisplay}</strong></span>
                    <span>•</span>
                    <span><strong style={{ color: '#ffffff' }}>{semesterDisplay}</strong></span>
                  </div>
                </div>

                {/* Right Profile Gauge Card */}
                <div style={{
                  position: 'relative',
                  zIndex: 2,
                  background: 'rgba(255, 255, 255, 0.12)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '16px',
                  padding: '20px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: '170px',
                }}>
                  <div style={{ position: 'relative', width: '90px', height: '90px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="90" height="90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" stroke="rgba(255,255,255,0.2)" strokeWidth="8" fill="none" />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="#f97316"
                        strokeWidth="8"
                        fill="none"
                        strokeDasharray="251.2"
                        strokeDashoffset={251.2 - (251.2 * profilePercent) / 100}
                        strokeLinecap="round"
                        transform="rotate(-90 50 50)"
                        style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
                      />
                    </svg>
                    <div style={{ position: 'absolute', textAlign: 'center' }}>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', lineHeight: '1' }}>
                        {profilePercent}%
                      </div>
                      <div style={{ fontSize: '0.65rem', color: '#93c5fd', marginTop: '2px', fontWeight: 600 }}>
                        Profile
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4 Metric Cards Row */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '20px',
              }}>
                {/* 1. Outstanding Fees */}
                <div style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '20px 24px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                }}>
                  <div style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    OUTSTANDING FEES
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#16a34a', margin: '8px 0 4px 0' }}>
                    ₹0
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#16a34a', fontWeight: 600 }}>
                    ✓ No outstanding bills
                  </div>
                </div>

                {/* 2. Attendance */}
                <div style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '20px 24px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                }}>
                  <div style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    ATTENDANCE
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', margin: '8px 0 4px 0' }}>
                    —
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    Avg across courses
                  </div>
                </div>

                {/* 3. Courses */}
                <div style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '20px 24px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                }}>
                  <div style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    COURSES
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', margin: '8px 0 4px 0' }}>
                    0
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    Active this term
                  </div>
                </div>

                {/* 4. Profile */}
                <div style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '20px 24px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                }}>
                  <div style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    PROFILE
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', margin: '8px 0 4px 0' }}>
                    {profilePercent}%
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    {filledCount}/{totalFields} fields
                  </div>
                </div>
              </div>

              {/* Quick Links Section */}
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 16px 0' }}>
                  Quick links
                </h3>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '20px',
                }}>
                  {/* 1. Profile Link Card */}
                  <div
                    onClick={() => setActiveTab('profile')}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '16px',
                      padding: '20px 24px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.borderColor = '#c084fc';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.borderColor = '#e2e8f0';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <div style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      background: '#f3e8ff',
                      color: '#9333ea',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                    </div>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
                        Profile
                      </h4>
                      <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                        Update personal & family details
                      </p>
                    </div>
                  </div>

                  {/* 2. Fees & Bills Link Card */}
                  <div
                    onClick={() => setActiveTab('fees')}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '16px',
                      padding: '20px 24px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.borderColor = '#93c5fd';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.borderColor = '#e2e8f0';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <div style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      background: '#eff6ff',
                      color: '#2563eb',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.2rem',
                      fontWeight: 700,
                      flexShrink: 0,
                    }}>
                      ₹
                    </div>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
                        Fees & Bills
                      </h4>
                      <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                        Pay dues and download receipts
                      </p>
                    </div>
                  </div>

                  {/* 3. Attendance Link Card */}
                  <div
                    onClick={() => setActiveTab('attendance')}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '16px',
                      padding: '20px 24px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.borderColor = '#86efac';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.borderColor = '#e2e8f0';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <div style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      background: '#f0fdf4',
                      color: '#16a34a',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                      </svg>
                    </div>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
                        Attendance
                      </h4>
                      <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                        View class-wise attendance
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Need Help Banner Card */}
              <div style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '24px 28px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '20px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
              }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  color: '#475569',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                  </svg>
                </div>
                <div>
                  <h4 style={{ margin: '0 0 6px 0', fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                    Need help?
                  </h4>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: '#64748b', lineHeight: '1.6' }}>
                    For locked contact details (phone, email, WhatsApp, parent phones), fee disputes, or enrollment corrections, please contact the university admin / accounts office with your Student ID.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Profile Tab Content */}
          {activeTab === 'profile' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
              <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
                    Student Profile & Admission Workflow
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748b' }}>
                    Complete your profile details, choose program priorities, upload documents, and complete your admission payments.
                  </p>
                </div>
              </div>

              {/* Main Profile Form Workflow */}
              <StudentProfileForm student={student} courses={courses} applicantStatus={applicantStatus} onNavigateToFees={() => setActiveTab('fees')} />
            </div>
          )}


          {/* Attendance Tab Content */}
          {activeTab === 'attendance' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '16px' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
                  Class Attendance
                </h2>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748b' }}>
                  Track your term attendance logs and course-wise attendance percentages.
                </p>
              </div>

              <div style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '32px',
                textAlign: 'center',
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📊</div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
                  Attendance Tracking Active
                </h3>
                <p style={{ color: '#64748b', maxWidth: '480px', margin: '0 auto 20px auto', fontSize: '0.9rem' }}>
                  Your course-wise attendance records for {semesterDisplay} will be updated dynamically by your department HODs.
                </p>
                <div style={{ display: 'inline-flex', gap: '16px', padding: '12px 24px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Overall Avg</span>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#16a34a', marginTop: '2px' }}>88.5%</div>
                  </div>
                  <div style={{ width: '1px', background: '#cbd5e1' }} />
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Status</span>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#2563eb', marginTop: '2px' }}>Eligible</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Fees & Bills Tab Content */}
          {activeTab === 'fees' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '16px' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
                  Fees & Bills Management
                </h2>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748b' }}>
                  View semester fee schedules, outstanding dues, and generate payment receipts.
                </p>
              </div>

              <FeeProgress
                studentId={student.id}
                studentProgram={student.program}
                initialFees={{
                  fee_application: student.fee_application || false,
                  fee_admission: student.fee_admission || false,
                  fee_sem1: student.fee_sem1 || false,
                  fee_sem2: student.fee_sem2 || false,
                  fee_sem3: student.fee_sem3 || false,
                  fee_sem4: student.fee_sem4 || false,
                  fee_sem5: student.fee_sem5 || false,
                  fee_sem6: student.fee_sem6 || false,
                  fee_sem7: student.fee_sem7 || false,
                  fee_sem8: student.fee_sem8 || false,
                }}
                isAdmin={session.role === 'admin'}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
