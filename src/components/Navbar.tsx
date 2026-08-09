'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';

interface UserSession {
  userId: string;
  role: 'admin' | 'student';
  name: string;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<UserSession | null>(null);
  const [dbStatus, setDbStatus] = useState<{ type: 'mongodb' | 'postgresql' | 'json'; connected: boolean } | null>(null);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  // Determine current portal view mode
  const isAdmin = pathname.startsWith('/admin');
  const isStudent = pathname.startsWith('/student');
  const isGuest = !isAdmin && !isStudent;

  // 1. Fetch User Session
  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Not authenticated');
      })
      .then(data => {
        if (data.authenticated) setSession(data.user);
      })
      .catch(() => setSession(null));
  }, [pathname]);

  // 2. Fetch Database Status (Admins only)
  useEffect(() => {
    if (isAdmin) {
      fetch('/api/db-status')
        .then(res => res.json())
        .then(data => setDbStatus(data))
        .catch(() => setDbStatus({ type: 'json', connected: false }));
    }
  }, [isAdmin]);

  // 3. Real-time Clock (Admins only)
  useEffect(() => {
    if (isAdmin) {
      const updateClock = () => {
        const now = new Date();
        setCurrentTime(
          now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
          })
        );
      };
      updateClock();
      const interval = setInterval(updateClock, 1000);
      return () => clearInterval(interval);
    }
  }, [isAdmin]);

  // 4. Sync client theme state
  useEffect(() => {
    const currentTheme = document.documentElement.getAttribute('data-theme') as 'light' | 'dark' || 'dark';
    setTheme(currentTheme);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('theme', nextTheme);
  };

  // 5. Logout Action
  const handleLogout = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        setSession(null);
        router.refresh();
        router.push('/');
      }
    } catch (err) {
      console.error('Logout failed:', err);
    } finally {
      setLoading(false);
    }
  };

  // Render Admin Navigation Bar
  if (isAdmin) {
    const pageTitle = pathname === '/admin' 
      ? 'Overview' 
      : pathname === '/admin/students' 
      ? 'Student Directory' 
      : pathname.includes('/admin/students/') 
      ? 'Student Profile' 
      : pathname === '/admin/add-student'
      ? 'Register Student'
      : pathname === '/admin/data-entry'
      ? 'Data Entry'
      : pathname === '/admin/student-list'
      ? 'Student List'
      : 'Console';

    return (
      <header className="global-navbar admin-navbar glass-panel">
        <div className="nav-container">
          <div className="nav-brand">
            <span className="brand-badge badge badge-info">Admin Console</span>
            <h2>{pageTitle}</h2>
          </div>

          <div className="admin-nav-meta">
            {/* Live Clock */}
            {currentTime && (
              <div className="live-clock-pill">
                <span className="clock-icon">🕒</span>
                <span>{currentTime}</span>
              </div>
            )}

            {/* DB Status */}
            {dbStatus && (
              <div className="db-status-pill inline-status">
                <span className={`status-dot ${dbStatus.connected ? 'connected' : 'fallback'}`} />
                <span>DB: {dbStatus.type === 'mongodb' ? 'MongoDB' : dbStatus.type === 'postgresql' ? 'PostgreSQL' : 'JSON Fallback'}</span>
              </div>
            )}

            {/* Admin Profile */}
            <div className="admin-profile-tag">
              <div className="admin-avatar">
                {session?.userId === 'system' ? 'S' : 'A'}
              </div>
              <div className="admin-tag-details">
                <span className="admin-name">{session?.name || 'Administrator'}</span>
                <span className="admin-role">
                  {session?.userId === 'system' ? 'System Admin' : 'Admin'}
                </span>
              </div>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="btn btn-secondary btn-sm theme-toggle-btn"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              style={{
                width: '34px',
                height: '34px',
                padding: '0',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.1rem',
                border: '1px solid var(--card-border)',
                cursor: 'pointer'
              }}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            
            <button onClick={handleLogout} className="btn btn-secondary btn-sm nav-logout-btn" disabled={loading}>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>
    );
  }

  // Render Student / Guest Navigation Bar
  return (
    <header className="global-navbar guest-navbar glass-panel">
      <div className="nav-container">
        <Link href={isStudent ? '/student' : '/'} className="nav-brand-link">
          <div className="nav-logo">🎓</div>
          <div className="nav-brand-text">
            <h2>EduManage</h2>
            <p>{isStudent ? 'Student Portal' : 'Information System'}</p>
          </div>
        </Link>

        {/* Desktop Menu */}
        <div className="nav-desktop-menu">
          {isStudent && session && (
            <>
              <span className="nav-welcome-text">
                Welcome, <strong>{session.name}</strong> (ID: {session.userId})
              </span>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="btn btn-secondary btn-sm theme-toggle-btn"
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                style={{
                  width: '34px',
                  height: '34px',
                  padding: '0',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.1rem',
                  border: '1px solid var(--card-border)',
                  cursor: 'pointer'
                }}
              >
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>


              <button onClick={handleLogout} className="btn btn-secondary nav-logout-btn btn-sm" disabled={loading}>
                <span>Sign Out</span>
              </button>
            </>
          )}

          {isGuest && (
            <>
              <Link href="/" className="nav-menu-link">Login Portal</Link>
              <Link href="/register" className="nav-menu-link">Create Account</Link>
              <Link href="/forgot-password" className="nav-menu-link">Forgot Password</Link>
              
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="btn btn-secondary btn-sm theme-toggle-btn"
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                style={{
                  width: '34px',
                  height: '34px',
                  padding: '0',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.1rem',
                  border: '1px solid var(--card-border)',
                  cursor: 'pointer'
                }}
              >
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>

              <a 
                href="https://www.thesparksfoundation.info/" 
                target="_blank" 
                rel="noreferrer" 
                className="btn btn-primary btn-sm"
                style={{ marginLeft: '10px' }}
              >
                Sparks Foundation
              </a>
            </>
          )}
        </div>

        {/* Mobile Toggle Button */}
        <button className="nav-mobile-toggle" onClick={() => setMenuOpen(!menuOpen)}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.5}
            stroke="currentColor"
            style={{ width: '24px', height: '24px' }}
          >
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {menuOpen && (
        <div className="nav-mobile-menu glass-panel">
          {isStudent && session && (
            <div className="mobile-menu-inner">
              <span className="nav-welcome-text">
                Logged in: {session.name} ({session.userId})
              </span>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button
                  onClick={toggleTheme}
                  className="btn btn-secondary"
                  style={{ width: '100%', display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center' }}
                >
                  <span>{theme === 'dark' ? '☀️ Light' : '🌙 Dark'}</span>
                </button>
              </div>
              <button 
                onClick={() => {
                  handleLogout();
                  setMenuOpen(false);
                }} 
                className="btn btn-secondary nav-logout-btn" 
                style={{ width: '100%', marginTop: '10px' }}
                disabled={loading}
              >
                Sign Out
              </button>
            </div>
          )}

          {isGuest && (
            <div className="mobile-menu-inner">
              <Link href="/" className="nav-menu-link" onClick={() => setMenuOpen(false)}>Login Portal</Link>
              <Link href="/register" className="nav-menu-link" onClick={() => setMenuOpen(false)}>Create Account</Link>
              <Link href="/forgot-password" className="nav-menu-link" onClick={() => setMenuOpen(false)}>Forgot Password</Link>
              
              <button
                onClick={toggleTheme}
                className="btn btn-secondary"
                style={{ width: '100%', marginTop: '10px', display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center' }}
              >
                <span>{theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}</span>
              </button>

              <a 
                href="https://www.thesparksfoundation.info/" 
                target="_blank" 
                rel="noreferrer" 
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '10px' }}
                onClick={() => setMenuOpen(false)}
              >
                Sparks Foundation
              </a>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
