'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [dbStatus, setDbStatus] = useState<{ type: 'mongodb' | 'postgresql' | 'json'; connected: boolean } | null>(null);
  const [session, setSession] = useState<{ userId: string; role: string; name: string; permissions?: string[] } | null>(null);
  const [loading, setLoading] = useState(false);

  const [feesOpen, setFeesOpen] = useState(false);
  const [coursesProgramsOpen, setCoursesProgramsOpen] = useState(false);
  const [admissionOpen, setAdmissionOpen] = useState(false);
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab');

  useEffect(() => {
    fetch('/api/db-status')
      .then(res => res.json())
      .then(data => setDbStatus(data))
      .catch(() => setDbStatus({ type: 'json', connected: false }));

    fetch('/api/auth/me')
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Not authenticated');
      })
      .then(data => {
        if (data.authenticated) setSession(data.user);
      })
      .catch(() => setSession(null));
  }, []);

  useEffect(() => {
    const isFeesActive = pathname.startsWith('/admin/fees') || pathname === '/admin/student-list';
    if (isFeesActive) {
      setFeesOpen(true);
    }
    const isAcademicActive = pathname.startsWith('/admin/general-configuration') || pathname.startsWith('/admin/program') || pathname.startsWith('/admin/manage-section');
    if (isAcademicActive) {
      setCoursesProgramsOpen(true);
    }
    const isAdmissionActive = pathname.startsWith('/admin/admission');
    if (isAdmissionActive) {
      setAdmissionOpen(true);
    }
  }, [pathname]);

  const handleLogout = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        router.refresh();
        router.push('/');
      }
    } catch (err) {
      console.error('Logout failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const allNavItems = [
    {
      name: 'Overview',
      path: '/admin',
      requiredPermission: 'admin:dashboard',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="nav-icon">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
        </svg>
      )
    },
    {
      name: 'Student Directory',
      path: '/admin/students',
      requiredPermission: 'students:read',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="nav-icon">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
      )
    },

    {
      name: 'Data Entry',
      path: '/admin/data-entry',
      requiredPermission: 'students:write',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="nav-icon">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    },
    {
      name: 'User Control',
      path: '/admin/user-control',
      requiredPermission: 'system:settings',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="nav-icon">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
      )
    }
  ];

  const feesSubItems = [
    {
      name: 'Fees Configuration',
      path: '/admin/fees',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="sub-nav-icon">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      )
    },
    {
      name: 'Fee Collection',
      path: '/admin/student-list',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="sub-nav-icon">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.214.122a3.123 3.123 0 004.146 0l.214-.122m-4.664-5.182l.214.122a3.123 3.123 0 004.146 0l.214-.122M12 3a9 9 0 100 18 9 9 0 000-18z" />
        </svg>
      )
    },
    {
      name: 'Bill Allocation',
      path: '/admin/fees/bill-allocation',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="sub-nav-icon">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      )
    },
    {
      name: 'Student Bills',
      path: '/admin/fees/student-bills',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="sub-nav-icon">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 5.25h16.5m-16.5 4.5h16.5m-16.5 4.5h16.5m-16.5 4.5h16.5" />
        </svg>
      )
    },
    {
      name: 'Collection Windows',
      path: '/admin/fees/collection-windows',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="sub-nav-icon">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    {
      name: 'Late Fee Rules',
      path: '/admin/fees/late-fee-rules',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="sub-nav-icon">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      )
    },
    {
      name: 'Scholarship Awards',
      path: '/admin/fees/scholarship-awards',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="sub-nav-icon">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.62 48.62 0 0112 20.904a48.62 48.62 0 018.231-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.184 0A48.684 48.684 0 0012 11.75c3.064 0 6.002-.562 8.718-1.603m0 0L21 16.75m0 0l-1.5-1.5m1.5 1.5l1.5-1.5" />
        </svg>
      )
    },
    {
      name: 'Fee Exemption',
      path: '/admin/fees/fee-exemption',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="sub-nav-icon">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
      )
    }
  ];

  const navItems = allNavItems.filter(item => {
    if (!session) return item.path === '/admin';
    if (!session.permissions) return item.path === '/admin';
    return session.permissions.includes(item.requiredPermission);
  });

  const showFeesMenu = session && session.permissions && session.permissions.includes('fees:read');

  return (
    <aside className="sidebar-container glass-panel">
      <div className="sidebar-brand">
        <div className="brand-logo">S</div>
        <div className="brand-text">
          <h2>EduManage</h2>
          <p>Admin Console</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(item => {
          const isActive = pathname === item.path || (item.path !== '/admin' && pathname.startsWith(item.path));
          return (
            <Link key={item.path} href={item.path} className={`nav-link ${isActive ? 'active' : ''}`}>
              {item.icon}
              <span>{item.name}</span>
            </Link>
          );
        })}

        {/* Collapsible Courses & Programs Menu */}
        {session && session.permissions && session.permissions.includes('admin:dashboard') && (
          <div>
            <button
              onClick={() => setCoursesProgramsOpen(prev => !prev)}
              className={`nav-dropdown-toggle ${coursesProgramsOpen ? 'open' : ''}`}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: '20px', height: '20px' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.62 48.62 0 0112 20.904a48.62 48.62 0 018.231-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.184 0A48.684 48.684 0 0012 11.75c3.064 0 6.002-.562 8.718-1.603" />
                </svg>
                <span style={{ whiteSpace: 'nowrap' }}>Courses & Programs</span>
              </div>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="chevron-icon">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </button>
            <div
              className="nav-dropdown-menu"
              style={{
                maxHeight: coursesProgramsOpen ? '240px' : '0px',
                opacity: coursesProgramsOpen ? 1 : 0,
                pointerEvents: coursesProgramsOpen ? 'auto' : 'none',
                overflow: 'hidden',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
              }}
            >
              <Link
                href="/admin/general-configuration"
                className={`nav-dropdown-sublink ${pathname === '/admin/general-configuration' ? 'active' : ''}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="sub-nav-icon">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
                <span>General Configuration</span>
              </Link>
              <Link
                href="/admin/program"
                className={`nav-dropdown-sublink ${pathname === '/admin/program' && activeTab !== 'courses' ? 'active' : ''}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="sub-nav-icon">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.62 48.62 0 0112 20.904a48.62 48.62 0 018.231-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0A48.684 48.684 0 0012 11.75" />
                </svg>
                <span>Programs</span>
              </Link>
              <Link
                href="/admin/program?tab=courses"
                className={`nav-dropdown-sublink ${pathname === '/admin/program' && activeTab === 'courses' ? 'active' : ''}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="sub-nav-icon">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
                <span>Courses</span>
              </Link>
              <Link
                href="/admin/manage-section"
                className={`nav-dropdown-sublink ${pathname === '/admin/manage-section' ? 'active' : ''}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="sub-nav-icon">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.429 9.75L2.25 12l4.179 2.25m11.142 0L21.75 12l-4.179-2.25M12 5.75L6.429 9 12 12.25 17.571 9 12 5.75zm0 12.5L6.429 15 12 18.25 17.571 15 12 18.25z" />
                </svg>
                <span>Manage Section</span>
              </Link>
            </div>
          </div>
        )}

        {/* Collapsible Admission Menu */}
        {session && session.permissions && session.permissions.includes('admin:dashboard') && (
          <div>
            <button
              onClick={() => setAdmissionOpen(prev => !prev)}
              className={`nav-dropdown-toggle ${admissionOpen ? 'open' : ''}`}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: '20px', height: '20px' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.62 48.62 0 0112 20.904a48.62 48.62 0 018.231-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.184 0A48.684 48.684 0 0012 11.75c3.064 0 6.002-.562 8.718-1.603" />
                </svg>
                <span style={{ whiteSpace: 'nowrap' }}>Admission</span>
              </div>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="chevron-icon">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </button>
            <div
              className="nav-dropdown-menu"
              style={{
                maxHeight: admissionOpen ? '180px' : '0px',
                opacity: admissionOpen ? 1 : 0,
                pointerEvents: admissionOpen ? 'auto' : 'none',
                overflow: 'hidden',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
              }}
            >
              <Link
                href="/admin/admission/applicants"
                className={`nav-dropdown-sublink ${pathname === '/admin/admission/applicants' ? 'active' : ''}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="sub-nav-icon">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                </svg>
                <span>Applicants List</span>
              </Link>
              <Link
                href="/admin/admission/program-requirements"
                className={`nav-dropdown-sublink ${pathname === '/admin/admission/program-requirements' ? 'active' : ''}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="sub-nav-icon">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.43l-1.003.828c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.99l1.005.831a1.125 1.125 0 01.26 1.43l-1.297 2.247a1.125 1.125 0 01-1.37.491l-1.216-.456c-.356-.133-.751-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.43l1.004-.83c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.831a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.28z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                <span>Program Requirements</span>
              </Link>
              <Link
                href="/admin/admission/admission-page"
                className={`nav-dropdown-sublink ${pathname === '/admin/admission/admission-page' ? 'active' : ''}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="sub-nav-icon">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Admission Page</span>
              </Link>
            </div>
          </div>
        )}

        {/* Collapsible Fees Menu */}
        {showFeesMenu && (
          <div>
            <button
              onClick={() => setFeesOpen(prev => !prev)}
              className={`nav-dropdown-toggle ${feesOpen ? 'open' : ''}`}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: '20px', height: '20px' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.214.122a3.123 3.123 0 004.146 0l.214-.122m-4.664-5.182l.214.122a3.123 3.123 0 004.146 0l.214-.122M12 3a9 9 0 100 18 9 9 0 000-18z" />
                </svg>
                <span style={{ whiteSpace: 'nowrap' }}>Fees</span>
              </div>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="chevron-icon">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </button>
            <div
              className="nav-dropdown-menu"
              style={{
                maxHeight: feesOpen ? '420px' : '0px',
                opacity: feesOpen ? 1 : 0,
                pointerEvents: feesOpen ? 'auto' : 'none',
                overflow: 'hidden',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
              }}
            >
              {feesSubItems.map(subItem => {
                const isActiveSub = pathname === subItem.path || (subItem.path !== '/admin' && pathname.startsWith(subItem.path) && subItem.path !== '/admin/fees');
                const active = subItem.path === '/admin/fees' ? pathname === '/admin/fees' : isActiveSub;
                return (
                  <Link
                    key={subItem.path}
                    href={subItem.path}
                    className={`nav-dropdown-sublink ${active ? 'active' : ''}`}
                  >
                    {subItem.icon}
                    <span>{subItem.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      <div className="sidebar-footer">
        <button onClick={handleLogout} className="btn btn-secondary logout-btn" disabled={loading}>
          {loading ? (
            <div className="spinner" style={{ width: '16px', height: '16px' }} />
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" style={{ width: '18px', height: '18px' }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
            </svg>
          )}
          <span>{loading ? 'Logging out...' : 'Sign Out'}</span>
        </button>

        {dbStatus && (
          <div className="db-status-pill">
            <span className={`status-dot ${dbStatus.connected ? 'connected' : 'fallback'}`} />
            <span>DB: {dbStatus.type === 'mongodb' ? 'MongoDB' : dbStatus.type === 'postgresql' ? 'PostgreSQL' : 'Fallback (JSON)'}</span>
          </div>
        )}
      </div>
    </aside>
  );
}
