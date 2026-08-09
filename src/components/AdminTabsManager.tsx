'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';

interface TabItem {
  path: string;
  title: string;
}

export default function AdminTabsManager() {
  const pathname = usePathname();
  const router = useRouter();

  // Known route title mapping
  const routeTitles: Record<string, string> = {
    '/admin/general-configuration': 'General Configuration',
    '/admin/program': 'Programs',
    '/admin/admission/applicants': 'Applicants List',
    '/admin/admission/admission-page': 'Admission Page',
    '/admin/admission/program-requirements': 'Program Requirements',
    '/admin/fees': 'Fees Configuration',
    '/admin/student-list': 'Fee Collection',
    '/admin/fees/scholarship-awards': 'Scholarship Awards',
    '/admin/fees/fee-exemption': 'Fee Exemption',
    '/admin/students': 'Student Directory',
    '/admin/data-entry': 'Data Entry',
    '/admin/user-control': 'User Control',
    '/admin/manage-section': 'Manage Section',
    '/admin/mentoring': 'Mentoring Dashboard',
    '/admin/mentoring/mentees': 'My Mentees',
    '/admin/mentoring/students': 'Student Management',
    '/admin/mentoring/mentors': 'Faculty Mentors',
    '/admin/mentoring/assignments': 'Mentor Assignments',
    '/admin/mentoring/student-profile': 'Student Profiles',
    '/admin/mentoring/attendance': 'Attendance Monitoring',
    '/admin/mentoring/documents': 'Documents Hub',
    '/admin/mentoring/reports': 'Reports & Analytics',
    '/admin/mentoring/academic-sessions': 'Academic Sessions',
  };

  const [openTabs, setOpenTabs] = useState<TabItem[]>([]);

  // When pathname changes, auto-add tab ONLY for non-home pages
  useEffect(() => {
    // Do not create a Home tab when on the main home landing page (/admin)
    if (pathname === '/admin') return;

    const currentTitle = routeTitles[pathname];
    if (!currentTitle) return;

    setOpenTabs((prev) => {
      const exists = prev.some((t) => t.path === pathname);
      if (!exists) {
        return [...prev, { path: pathname, title: currentTitle }];
      }
      return prev;
    });
  }, [pathname]);

  const handleCloseTab = (pathToRemove: string, e: React.MouseEvent) => {
    e.stopPropagation();

    // 1. Filter out and remove the tab immediately
    const updatedTabs = openTabs.filter((t) => t.path !== pathToRemove);
    setOpenTabs(updatedTabs);

    // 2. If the active tab was closed, navigate to the next available tab or home dashboard
    if (pathname === pathToRemove) {
      if (updatedTabs.length > 0) {
        const nextTab = updatedTabs[updatedTabs.length - 1];
        router.push(nextTab.path);
      } else {
        router.push('/admin');
      }
    }
  };

  // Filter out any accidental home tab entries
  const visibleTabs = openTabs.filter((t) => t.path !== '/admin');

  if (visibleTabs.length === 0) {
    return null;
  }

  return (
    <div
      style={{
        background: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        overflowX: 'auto',
        whiteSpace: 'nowrap',
        minHeight: '41px',
      }}
    >
      {visibleTabs.map((tab) => {
        const isActive = pathname === tab.path;

        return (
          <div
            key={tab.path}
            onClick={() => router.push(tab.path)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: isActive ? 700 : 500,
              color: isActive ? '#2563eb' : '#64748b',
              borderBottom: isActive ? '2px solid #2563eb' : '2px solid transparent',
              background: 'transparent',
              transition: 'all 0.15s ease',
            }}
            onMouseOver={(e) => {
              if (!isActive) e.currentTarget.style.color = '#0f172a';
            }}
            onMouseOut={(e) => {
              if (!isActive) e.currentTarget.style.color = '#64748b';
            }}
          >
            <span>{tab.title}</span>

            {/* Multiply Close Cross Icon (✕) */}
            <button
              onClick={(e) => handleCloseTab(tab.path, e)}
              title={`Close ${tab.title} tab`}
              style={{
                background: 'transparent',
                border: 'none',
                color: isActive ? '#2563eb' : '#94a3b8',
                fontSize: '0.9rem',
                lineHeight: '1',
                cursor: 'pointer',
                padding: '2px 6px',
                borderRadius: '4px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: 0.85,
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.opacity = '1';
                e.currentTarget.style.background = '#fee2e2';
                e.currentTarget.style.color = '#ef4444';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.opacity = '0.85';
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = isActive ? '#2563eb' : '#94a3b8';
              }}
            >
              ✕
            </button>
          </div>
        );
      })}
    </div>
  );
}
