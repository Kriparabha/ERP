'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function LoginPage() {
  const [role, setRole] = useState<'admin' | 'student'>('admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      if (data.role === 'student' || role === 'student') {
        router.push('/student');
      } else {
        router.push('/admin');
      }
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const isSystemAdminTyped = role === 'admin' && username.toLowerCase() === 'system';

  return (
    <>
      <Navbar />
      <div className={`login-container ${isSystemAdminTyped ? 'admin-mode' : ''}`}>
        <div className={`login-card glass-panel ${isSystemAdminTyped ? 'admin-card' : ''}`}>
          <div className="login-header">
            <div className="login-logo" style={{ transition: 'all 0.3s ease' }}>
              {role === 'student' ? '🎓' : isSystemAdminTyped ? '🛡️' : '🔑'}
            </div>
            <h1>EduManage</h1>
            <p>Student Information Management System</p>
          </div>

          <div className="role-switcher">
            <button
              type="button"
              className={`role-btn ${role === 'admin' ? 'active' : ''}`}
              onClick={() => {
                setRole('admin');
                setError(null);
                setUsername('');
                setPassword('');
              }}
            >
              Admin Portal
            </button>
            <button
              type="button"
              className={`role-btn ${role === 'student' ? 'active' : ''}`}
              onClick={() => {
                setRole('student');
                setError(null);
                setUsername('');
                setPassword('');
              }}
            >
              Student Portal
            </button>
          </div>

          <form onSubmit={handleLogin} className="login-form">
            {error && <div className="error-message">{error}</div>}

            <div className="form-group">
              <label className="form-label">
                {role === 'admin' ? 'Admin Username' : 'Student ID or Phone Number'}
              </label>
              <input
                type="text"
                className="input-control"
                placeholder={role === 'admin' ? 'Enter username' : 'e.g. REG00 or 9876543210'}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Password
              </label>
              <input
                type="password"
                className="input-control"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary login-submit" disabled={loading}>
              {loading ? (
                <>
                  <div className="spinner" style={{ width: '18px', height: '18px', marginRight: '8px' }} />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In to Portal</span>
              )}
            </button>
            <div style={{ marginTop: 12, textAlign: 'center' }}>
              {role === 'student' && (
                <>
                  <Link href="/register" className="link">Create account</Link>
                  <span style={{ margin: '0 8px' }}>•</span>
                  <Link href="/forgot-password" className="link">Forgot password?</Link>
                </>
              )}
            </div>
          </form>
        </div>
      </div>
      <Footer />
    </>
  );
}
