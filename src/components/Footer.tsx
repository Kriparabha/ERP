'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();
  const [dbStatus, setDbStatus] = useState<{ type: 'mongodb' | 'postgresql' | 'json'; connected: boolean } | null>(null);

  const isAdmin = pathname.startsWith('/admin');

  // Fetch DB status to display in Footer info
  useEffect(() => {
    fetch('/api/db-status')
      .then(res => res.json())
      .then(data => setDbStatus(data))
      .catch(() => setDbStatus({ type: 'json', connected: false }));
  }, [pathname]);

  return (
    <footer className={`global-footer glass-panel ${isAdmin ? 'admin-footer' : ''}`}>
      <div className="footer-container">
        {/* Column 1: Brand details */}
        <div className="footer-brand-col">
          <div className="footer-brand">
            <span className="logo-emoji">🎓</span>
            <h3>EduManage</h3>
          </div>
          <p className="footer-desc">
            Next-generation secure student portal and records management system. Built with modern web standards and database safety grids.
          </p>
        </div>

        {/* Column 2: Navigation Links */}
        <div className="footer-links-col">
          <h4>Portal Directory</h4>
          <ul className="footer-links-list">
            <li>
              <Link href="/">Home / Login</Link>
            </li>
            <li>
              <Link href="/register">Student Signup</Link>
            </li>
            <li>
              <Link href="/forgot-password">Recovery Center</Link>
            </li>
            <li>
              <a href="https://www.thesparksfoundation.info/" target="_blank" rel="noreferrer">
                Sparks Foundation
              </a>
            </li>
          </ul>
        </div>

        {/* Column 3: Platform metadata */}
        <div className="footer-meta-col">
          <h4>System Status</h4>
          <div className="footer-status-pills">
            {dbStatus && (
              <div className="db-status-pill inline-status">
                <span className={`status-dot ${dbStatus.connected ? 'connected' : 'fallback'}`} />
                <span>Database: {dbStatus.type === 'mongodb' ? 'MongoDB' : dbStatus.type === 'postgresql' ? 'PostgreSQL' : 'JSON Fallback'}</span>
              </div>
            )}
            <div className="version-tag">
              <span>Version: </span>
              <strong>1.0.0 (Release)</strong>
            </div>
            <div className="secure-badge">
              <span className="shield-icon">🛡️</span>
              <span>AES-256 JWT Signed Sessions</span>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-copyright-bar">
        <p>© 2026 EduManage System. Developed for The Sparks Foundation Internship Project. All Rights Reserved.</p>
      </div>
    </footer>
  );
}
