"use client";
import React from 'react';
import Link from 'next/link';

type Props = { params: Promise<{ token: string }> };

export default function ResetPage({ params }: Props) {
  const { token } = React.use(params);
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="glass-panel" style={{ maxWidth: 500, width: '100%', padding: '40px' }}>
        <div style={{ marginBottom: '30px', textAlign: 'center' }}>
          <h1 style={{ margin: '0 0 8px 0', fontSize: '28px' }}>Reset Password</h1>
          <p style={{ margin: 0, color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>Create a new password for your account</p>
        </div>
        <ResetForm token={token} />
      </div>
    </div>
  );
}

function ResetForm({ token }: { token: string }) {
  const [password, setPassword] = React.useState('');
  const [confirm, setConfirm] = React.useState('');
  const [msg, setMsg] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    
    if (password !== confirm) {
      setMsg('❌ Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setMsg('❌ Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    const res = await fetch('/api/auth/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    });
    const data = await res.json();
    setLoading(false);

    if (data?.success) {
      setSuccess(true);
      setMsg('✅ Password updated successfully! Redirecting to login...');
      setTimeout(() => window.location.href = '/', 2000);
    } else {
      setMsg(`❌ ${data?.error || 'Failed to reset password. Please try again.'}`);
    }
  }

  return (
    <>
      {!success ? (
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input 
              className="input-control" 
              type="password" 
              placeholder="Enter a strong password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              disabled={loading}
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <input 
              className="input-control" 
              type="password" 
              placeholder="Re-enter your password" 
              value={confirm} 
              onChange={e => setConfirm(e.target.value)} 
              disabled={loading}
              required 
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={loading}
            style={{ width: '100%', marginTop: '20px' }}
          >
            {loading ? 'Updating Password...' : 'Reset Password'}
          </button>
        </form>
      ) : (
        <div style={{ padding: '30px 0', textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
          <h2 style={{ margin: '0 0 12px 0' }}>Success!</h2>
          <p style={{ color: 'rgba(255,255,255,0.8)' }}>
            Your password has been updated. Redirecting to login...
          </p>
        </div>
      )}

      {msg && (
        <div style={{ 
          marginTop: '16px', 
          padding: '12px 16px', 
          backgroundColor: msg.includes('❌') ? 'rgba(244, 67, 54, 0.15)' : 'rgba(76, 175, 80, 0.15)',
          border: `1px solid ${msg.includes('❌') ? 'rgba(244, 67, 54, 0.3)' : 'rgba(76, 175, 80, 0.3)'}`,
          borderRadius: '6px',
          color: msg.includes('❌') ? '#ff6b6b' : '#4caf50',
          fontSize: '14px'
        }}>
          {msg}
        </div>
      )}

      {!success && (
        <div style={{ marginTop: '24px', textAlign: 'center' }}>
          <Link href="/" style={{ color: 'var(--primary, #3b82f6)', textDecoration: 'none', fontSize: '14px' }}>
            ← Back to login
          </Link>
        </div>
      )}
    </>
  );
}
