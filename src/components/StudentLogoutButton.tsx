'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function StudentLogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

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

  return (
    <button
      onClick={handleLogout}
      className="btn btn-secondary logout-btn"
      disabled={loading}
      style={{
        color: '#fca5a5',
        border: '1px solid rgba(239, 68, 68, 0.15)',
        background: 'rgba(239, 68, 68, 0.05)',
      }}
    >
      {loading ? (
        <div className="spinner" style={{ width: '16px', height: '16px', marginRight: '6px' }} />
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2.5}
          stroke="currentColor"
          style={{ width: '16px', height: '16px', marginRight: '6px' }}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75"
          />
        </svg>
      )}
      <span>{loading ? 'Signing out...' : 'Sign Out'}</span>
    </button>
  );
}
