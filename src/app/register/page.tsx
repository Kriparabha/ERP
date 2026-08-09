"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function RegisterPage() {
  const [form, setForm] = useState({ id: '', name: '', email: '', contact_number: '', address: '', program: '', password: '' });
  const [programs, setPrograms] = useState<string[]>([
    'Bachelor of Physiotherapy (BPT)',
    'B.Pharm - Guwahati',
    'Master of Business Administration (MBA)',
    'Computer Science & Engineering',
    'Business Administration',
  ]);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetch('/api/courses')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.courses) && data.courses.length > 0) {
          const list = data.courses.map((c: any) => c.name);
          setPrograms(list);
          setForm(prev => ({ ...prev, program: list[0] }));
        } else {
          setForm(prev => ({ ...prev, program: 'Bachelor of Physiotherapy (BPT)' }));
        }
      })
      .catch(err => {
        console.error('Failed to load courses dynamically:', err);
        setForm(prev => ({ ...prev, program: 'Bachelor of Physiotherapy (BPT)' }));
      });
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setLoading(true);

    const res = await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);

    if (data?.success) {
      setSuccess(true);
      setMsg(`✅ Registration successful! Please login with your Phone Number and the Password you just set (or Student ID: ${data.student.id}).`);
      setForm({ id: '', name: '', email: '', contact_number: '', address: '', program: '', password: '' });
    } else {
      setMsg(`❌ ${data?.error || 'Registration failed. Please try again.'}`);
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="glass-panel" style={{ maxWidth: 600, width: '100%', padding: '40px' }}>
        <div style={{ marginBottom: '30px', textAlign: 'center' }}>
          <h1 style={{ margin: '0 0 8px 0', fontSize: '32px' }}>Create Account</h1>
          <p style={{ margin: 0, color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>Join EduManage to manage your academics</p>
        </div>

        {!success ? (
          <form onSubmit={submit}>

            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input 
                className="input-control" 
                placeholder="Your full name" 
                value={form.name} 
                onChange={e => setForm({ ...form, name: e.target.value })} 
                disabled={loading}
                autoComplete="off"
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input 
                className="input-control" 
                type="email" 
                placeholder="your.email@institution.edu" 
                value={form.email} 
                onChange={e => setForm({ ...form, email: e.target.value })} 
                disabled={loading}
                autoComplete="new-email"
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contact Number</label>
              <input 
                className="input-control" 
                placeholder="+91 9876543210" 
                value={form.contact_number} 
                onChange={e => setForm({ ...form, contact_number: e.target.value })} 
                disabled={loading}
                autoComplete="off"
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Address</label>
              <input 
                className="input-control" 
                placeholder="Your residential address" 
                value={form.address} 
                onChange={e => setForm({ ...form, address: e.target.value })} 
                disabled={loading}
                autoComplete="off"
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Program / Course</label>
              <select 
                className="input-control" 
                style={{ width: '100%', color: 'var(--text-main)', background: 'var(--card-bg)' }}
                value={form.program} 
                onChange={e => setForm({ ...form, program: e.target.value })} 
                disabled={loading}
                required 
              >
                {programs.map(prog => (
                  <option key={prog} value={prog} style={{ background: 'var(--card-bg)', color: 'var(--text-main)' }}>
                    {prog}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Password (Required)</label>
              <input 
                className="input-control" 
                type="password" 
                placeholder="Enter your password" 
                value={form.password} 
                onChange={e => setForm({ ...form, password: e.target.value })} 
                disabled={loading}
                autoComplete="new-password"
                required
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={loading}
              style={{ width: '100%', marginTop: '20px' }}
            >
              {loading ? (
                <>
                  <span>Creating account...</span>
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>
        ) : (
          <div style={{ padding: '30px 0', textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
            <h2 style={{ margin: '0 0 12px 0' }}>Success!</h2>
            <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '24px' }}>
              {msg}
            </p>
            <Link href="/" className="btn btn-primary" style={{ display: 'inline-block', textDecoration: 'none' }}>
              Go to Login
            </Link>
          </div>
        )}

        {msg && !success && (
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

        <div style={{ marginTop: '24px', textAlign: 'center' }}>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px', margin: 0 }}>
            Already have an account?{' '}
            <Link href="/" style={{ color: 'var(--primary, #3b82f6)', textDecoration: 'none', fontWeight: '500' }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
