"use client";
import { useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);
    setLoading(true);
    const res = await fetch('/api/auth/forgot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setResult(data);
    setLoading(false);
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="glass-panel" style={{ maxWidth: 500, width: '100%', padding: '40px' }}>
        <div style={{ marginBottom: '30px', textAlign: 'center' }}>
          <h1 style={{ margin: '0 0 8px 0', fontSize: '28px' }}>Forgot Password?</h1>
          <p style={{ margin: 0, color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>
            We'll send you a link to reset your password
          </p>
        </div>

        {!result?.success ? (
          <form onSubmit={submit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input 
                className="input-control" 
                type="email" 
                placeholder="your.email@institution.edu" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                required 
                disabled={loading}
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={loading}
              style={{ width: '100%', marginTop: '20px' }}
            >
              {loading ? 'Sending Link...' : 'Send Reset Link'}
            </button>
          </form>
        ) : null}

        {result && (
          <div style={{ 
            marginTop: '24px', 
            padding: '20px 16px', 
            backgroundColor: result.error ? 'rgba(244, 67, 54, 0.15)' : 'rgba(76, 175, 80, 0.15)',
            border: `1px solid ${result.error ? 'rgba(244, 67, 54, 0.3)' : 'rgba(76, 175, 80, 0.3)'}`,
            borderRadius: '6px',
            textAlign: 'center'
          }}>
            {result.error ? (
              <>
                <p style={{ color: '#ff6b6b', fontSize: '14px', margin: 0, fontWeight: '500' }}>
                  ❌ {result.error}
                </p>
              </>
            ) : (
              <>
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>📧</div>
                <p style={{ color: 'var(--success, #4caf50)', fontSize: '16px', margin: '0 0 8px 0', fontWeight: '500' }}>
                  Check your email!
                </p>
                <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px', margin: '0 0 12px 0' }}>
                  We've sent a password reset link to <strong>{email}</strong>.
                </p>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', margin: 0 }}>
                  ⏱️ The link expires in 1 hour. Check your spam folder if you don't see it.
                </p>
              </>
            )}
          </div>
        )}

        <div style={{ marginTop: '24px', textAlign: 'center' }}>
          <Link href="/" style={{ color: 'var(--primary, #3b82f6)', textDecoration: 'none', fontSize: '14px' }}>
            ← Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
