'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function MentoringModuleTabs() {
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeTabRef = useRef<HTMLAnchorElement | null>(null);

  const tabs = [
    { label: 'Dashboard', path: '/admin/mentoring', icon: '📊' },
    { label: 'My Mentees', path: '/admin/mentoring/mentees', icon: '👥' },
    { label: 'Student Management', path: '/admin/mentoring/students', icon: '🏛️' },
    { label: 'Faculty Mentors', path: '/admin/mentoring/mentors', icon: '👨‍🏫' },
    { label: 'Assignments', path: '/admin/mentoring/assignments', icon: '🔗' },
    { label: 'Attendance', path: '/admin/mentoring/attendance', icon: '📉' },
    { label: 'Documents', path: '/admin/mentoring/documents', icon: '📁' },
    { label: 'Reports & Analytics', path: '/admin/mentoring/reports', icon: '📈' },
    { label: 'Academic Sessions', path: '/admin/mentoring/academic-sessions', icon: '🗓️' },
  ];

  // Auto-restore container scroll position (Never scroll main window)
  useEffect(() => {
    if (containerRef.current) {
      const savedPos = sessionStorage.getItem('mentoring_tab_scroll_pos');
      if (savedPos !== null) {
        containerRef.current.scrollLeft = Number(savedPos);
      } else if (activeTabRef.current) {
        // Container-only scroll calculation without touching window scroll
        const container = containerRef.current;
        const activeTab = activeTabRef.current;
        const containerRect = container.getBoundingClientRect();
        const tabRect = activeTab.getBoundingClientRect();

        // Adjust container scroll only if active tab is outside horizontal viewport
        if (tabRect.left < containerRect.left || tabRect.right > containerRect.right) {
          const scrollOffset = activeTab.offsetLeft - container.offsetWidth / 2 + activeTab.offsetWidth / 2;
          container.scrollLeft = Math.max(0, scrollOffset);
        }
      }
    }
  }, [pathname]);

  const handleScroll = () => {
    if (containerRef.current) {
      sessionStorage.setItem('mentoring_tab_scroll_pos', String(containerRef.current.scrollLeft));
    }
  };

  const handleTabClick = () => {
    if (containerRef.current) {
      sessionStorage.setItem('mentoring_tab_scroll_pos', String(containerRef.current.scrollLeft));
    }
  };

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      style={{
        display: 'flex',
        gap: '4px',
        borderBottom: '1px solid #e2e8f0',
        paddingBottom: '2px',
        overflowX: 'auto',
        whiteSpace: 'nowrap',
        marginBottom: '20px',
        background: '#ffffff',
        padding: '10px 16px 2px 16px',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.03)',
      }}
    >
      {tabs.map((tab) => {
        const isActive = pathname === tab.path;
        return (
          <Link
            key={tab.path}
            ref={isActive ? activeTabRef : null}
            href={tab.path}
            onClick={handleTabClick}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '6px 6px 0 0',
              borderBottom: isActive ? '2px solid #2563eb' : '2px solid transparent',
              background: isActive ? '#eff6ff' : 'transparent',
              color: isActive ? '#2563eb' : '#64748b',
              fontWeight: isActive ? 700 : 500,
              fontSize: '0.825rem',
              textDecoration: 'none',
              transition: 'all 0.15s ease',
              flexShrink: 0,
            }}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
