'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface AdminHeaderUserBadgeProps {
  userName: string;
  userEmail: string;
  initial: string;
}

export default function AdminHeaderUserBadge({ userName, userEmail, initial }: AdminHeaderUserBadgeProps) {
  const [loggingOut, setLoggingOut] = useState(false);
  const router = useRouter();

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

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '38px',
          height: '38px',
          borderRadius: '50%',
          background: '#2563eb',
          color: '#ffffff',
          fontWeight: 800,
          fontSize: '1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)',
        }}>
          {initial}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a', lineHeight: '1.2' }}>
            {userName}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
            {userEmail}
          </div>
        </div>
      </div>

      <button
        onClick={handleLogout}
        disabled={loggingOut}
        style={{
          padding: '7px 14px',
          borderRadius: '8px',
          background: '#f1f5f9',
          border: '1px solid #cbd5e1',
          color: '#475569',
          fontSize: '0.8rem',
          fontWeight: 700,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          transition: 'all 0.15s ease',
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.background = '#fee2e2';
          e.currentTarget.style.borderColor = '#fca5a5';
          e.currentTarget.style.color = '#dc2626';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.background = '#f1f5f9';
          e.currentTarget.style.borderColor = '#cbd5e1';
          e.currentTarget.style.color = '#475569';
        }}
      >
        <span>{loggingOut ? 'Signing out...' : '🚪 Log Out'}</span>
      </button>
    </div>
  );
}
