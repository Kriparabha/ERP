'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export default function ERPNavigationDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [sessionUser, setSessionUser] = useState<any>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // Submenu toggle states
  const [openSection, setOpenSection] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated && data.user) {
          setSessionUser(data.user);
        }
      })
      .catch(() => {});

    // Listen to left edge hover detection (cursor moves to left side)
    const handleMouseMove = (e: MouseEvent) => {
      if (e.clientX <= 25) {
        setIsOpen(true);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const toggleSection = (section: string) => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.refresh();
      router.push('/');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setLoggingOut(false);
    }
  };

  const navMenuItems = [
    {
      id: 'home',
      label: 'Home',
      icon: '🏠',
      path: '/admin',
    },
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: '📊',
      path: '/admin',
    },
    {
      id: 'access-control',
      label: 'Access Control',
      icon: '🛡️',
      path: '/admin/user-control',
      hasSub: true,
      subItems: [
        { label: 'User Roles & Permissions', path: '/admin/user-control' },
        { label: 'Role Hierarchy', path: '/admin/user-control' },
      ],
    },
    {
      id: 'courses-programs',
      label: 'Courses & Programs',
      icon: '🎓',
      path: '/admin/program',
      hasSub: true,
      subItems: [
        { label: 'Academic Programs', path: '/admin/program' },
        { label: 'Course Catalog', path: '/admin/program?tab=courses' },
        { label: 'General Configuration', path: '/admin/general-configuration' },
        { label: 'Manage Sections', path: '/admin/manage-section' },
      ],
    },
    {
      id: 'admission',
      label: 'Admission',
      icon: '🎓',
      path: '/admin/admission/applicants',
      hasSub: true,
      subItems: [
        { label: 'Applicants List', path: '/admin/admission/applicants' },
        { label: 'Admission Page', path: '/admin/admission/admission-page' },
        { label: 'Program Requirements', path: '/admin/admission/program-requirements' },
      ],
    },
    {
      id: 'mentoring',
      label: 'Mentoring',
      icon: '🤝',
      path: '/admin/mentoring',
      hasSub: true,
      subItems: [
        { label: 'Dashboard', path: '/admin/mentoring' },
        { label: 'My Mentees', path: '/admin/mentoring/mentees' },
        { label: 'Student Management', path: '/admin/mentoring/students' },
        { label: 'Faculty Mentors', path: '/admin/mentoring/mentors' },
        { label: 'Mentor Assignments', path: '/admin/mentoring/assignments' },
        { label: 'Attendance Monitoring', path: '/admin/mentoring/attendance' },
        { label: 'Documents', path: '/admin/mentoring/documents' },
        { label: 'Reports & Analytics', path: '/admin/mentoring/reports' },
        { label: 'Academic Sessions', path: '/admin/mentoring/academic-sessions' },
      ],
    },
    {
      id: 'fees',
      label: 'Fees',
      icon: '₹',
      path: '/admin/fees',
      hasSub: true,
      subItems: [
        { label: 'Fees Configuration', path: '/admin/fees' },
        { label: 'Fee Collection', path: '/admin/student-list' },
        { label: 'Scholarship Awards', path: '/admin/fees/scholarship-awards' },
        { label: 'Fee Exemption', path: '/admin/fees/fee-exemption' },
      ],
    },
    {
      id: 'employee',
      label: 'Employee',
      icon: '👥',
      path: '/admin/user-control',
      hasSub: true,
      subItems: [
        { label: 'Staff Accounts', path: '/admin/user-control' },
        { label: 'Faculty Directory', path: '/admin/user-control' },
      ],
    },
    {
      id: 'students',
      label: 'Students',
      icon: '🏛️',
      path: '/admin/students',
      hasSub: true,
      subItems: [
        { label: 'Student Directory', path: '/admin/students' },
      ],
    },
    {
      id: 'data-entry',
      label: 'Data Entry',
      icon: '🛢️',
      path: '/admin/data-entry',
      hasSub: true,
      subItems: [
        { label: 'CSV Bulk Import', path: '/admin/data-entry' },
        { label: 'Import History', path: '/admin/data-entry' },
      ],
    },
    {
      id: 'academics',
      label: 'Academics',
      icon: '🏫',
      path: '/admin/general-configuration',
      hasSub: true,
      subItems: [
        { label: 'Academic Years', path: '/admin/general-configuration' },
        { label: 'Departments & Schools', path: '/admin/general-configuration' },
      ],
    },
    {
      id: 'examinations',
      label: 'Examinations',
      icon: '📋',
      path: '/admin/examinations/grade-sheet',
      hasSub: true,
      subItems: [
        { label: 'Consolidated Grade Sheet', path: '/admin/examinations/grade-sheet' },
        { label: 'Exam Schedules', path: '/admin/general-configuration' },
        { label: 'Grade Control', path: '/admin/general-configuration' },
      ],
    },
  ];

  return (
    <>
      {/* Left Edge Mouse Detection Trigger Zone */}
      <div
        onMouseEnter={() => setIsOpen(true)}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: '25px',
          zIndex: 9990,
          cursor: 'pointer',
        }}
      />

      {/* Dark Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(3px)',
            zIndex: 9998,
            transition: 'opacity 0.2s ease',
          }}
        />
      )}

      {/* Slide-Over Dark Navy Navigation Sidebar */}
      <aside
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: '285px',
          background: '#0b1329',
          color: '#ffffff',
          zIndex: 9999,
          transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '6px 0 25px rgba(0, 0, 0, 0.4)',
          overflowY: 'auto',
        }}
      >
        {/* Drawer Top Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid #1e293b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#0a1024',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img
              src="/gcu-logo.png"
              alt="GCU Emblem"
              style={{ width: '36px', height: '36px', objectFit: 'contain' }}
            />
            <div>
              <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#ffffff', letterSpacing: '0.01em' }}>
                GCU ERP
              </h2>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Main Menu</div>
            </div>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              fontSize: '1.25rem',
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: '6px',
            }}
            onMouseOver={(e) => (e.currentTarget.style.color = '#ffffff')}
            onMouseOut={(e) => (e.currentTarget.style.color = '#94a3b8')}
          >
            ✕
          </button>
        </div>

        {/* Navigation Items List */}
        <nav style={{ padding: '16px 12px', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {navMenuItems.map((item) => {
            const isActive = pathname === item.path;
            const isSectionOpen = openSection === item.id;

            return (
              <div key={item.id}>
                {item.hasSub ? (
                  <div>
                    <button
                      onClick={() => toggleSection(item.id)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '11px 16px',
                        borderRadius: '10px',
                        fontSize: '0.925rem',
                        fontWeight: 600,
                        color: isSectionOpen || isActive ? '#ffffff' : '#cbd5e1',
                        background: isSectionOpen ? 'rgba(255,255,255,0.07)' : 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseOver={(e) => {
                        if (!isSectionOpen) e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                      }}
                      onMouseOut={(e) => {
                        if (!isSectionOpen) e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '1.1rem', width: '22px', textAlign: 'center' }}>{item.icon}</span>
                        <span>{item.label}</span>
                      </div>
                      <span style={{ fontSize: '0.8rem', color: '#64748b', transform: isSectionOpen ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}>
                        ❯
                      </span>
                    </button>

                    {/* Submenu Accordion */}
                    {isSectionOpen && (
                      <div
                        style={{
                          paddingLeft: '46px',
                          paddingRight: '12px',
                          marginTop: '4px',
                          marginBottom: '6px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                        }}
                      >
                        {item.subItems?.map((sub, idx) => (
                          <Link
                            key={idx}
                            href={sub.path}
                            onClick={() => setIsOpen(false)}
                            style={{
                              padding: '8px 12px',
                              borderRadius: '8px',
                              fontSize: '0.825rem',
                              fontWeight: 500,
                              color: pathname === sub.path ? '#3b82f6' : '#94a3b8',
                              background: pathname === sub.path ? 'rgba(59, 130, 246, 0.12)' : 'transparent',
                              textDecoration: 'none',
                              display: 'block',
                              transition: 'all 0.15s ease',
                            }}
                            onMouseOver={(e) => {
                              if (pathname !== sub.path) e.currentTarget.style.color = '#ffffff';
                            }}
                            onMouseOut={(e) => {
                              if (pathname !== sub.path) e.currentTarget.style.color = '#94a3b8';
                            }}
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    href={item.path}
                    onClick={() => setIsOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '11px 16px',
                      borderRadius: '10px',
                      fontSize: '0.925rem',
                      fontWeight: isActive ? 700 : 600,
                      color: '#ffffff',
                      background: isActive ? '#2563eb' : 'transparent',
                      textDecoration: 'none',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseOver={(e) => {
                      if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                    }}
                    onMouseOut={(e) => {
                      if (!isActive) e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <span style={{ fontSize: '1.1rem', width: '22px', textAlign: 'center' }}>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                )}
              </div>
            );
          })}
        </nav>

        {/* Footer User Info & Log Out Action */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid #1e293b', background: '#070d1e', fontSize: '0.8rem', color: '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ color: '#ffffff', fontWeight: 700, marginBottom: '2px' }}>
              {sessionUser?.name || 'Administrator'}
            </div>
            <div>System Administrator</div>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              background: '#ef4444',
              border: 'none',
              color: '#ffffff',
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'background 0.15s ease',
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = '#dc2626')}
            onMouseOut={(e) => (e.currentTarget.style.background = '#ef4444')}
          >
            <span>{loggingOut ? 'Signing out...' : '🚪 Log Out'}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
