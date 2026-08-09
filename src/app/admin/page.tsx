import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/auth';
import Link from 'next/link';
import AdminHeaderUserBadge from '@/components/AdminHeaderUserBadge';

export const revalidate = 0;

export default async function AdminERPPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('session')?.value;

  let userName = 'Kripa Rabha';
  let userEmail = 'kripanrava602@gmail.com';
  let userRole = 'System Administrator';

  if (token) {
    try {
      const session = await verifySessionToken(token);
      if (session) {
        userName = session.name || 'Kripa Rabha';
        if (session.userId === 'admin') {
          userEmail = 'admin@gcu.ac.in';
        } else if (session.userId === 'system') {
          userEmail = 'system@gcu.ac.in';
        }
      }
    } catch (err) {}
  }

  const currentHour = new Date().getHours();
  const greetingTime = currentHour < 12 ? 'Good Morning' : currentHour < 17 ? 'Good Afternoon' : 'Good Evening';
  const todayFormatted = new Date().toLocaleDateString('en-US', {
    month: 'numeric',
    day: 'numeric',
    year: 'numeric',
  });
  const initial = userName.trim().charAt(0).toUpperCase();

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#0f172a', fontFamily: "'Inter', -apple-system, sans-serif", paddingBottom: '60px' }}>
      
      {/* Top Bar Header */}
      <header style={{
        background: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '14px 40px 14px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        {/* Left University Branding */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <img src="/gcu-logo.png" alt="Girijananda Chowdhury University Emblem" style={{ width: '42px', height: '42px', objectFit: 'contain' }} />
          <div>
            <h1 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.01em' }}>
              Girijananda Chowdhury University
            </h1>
            <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 500, marginTop: '1px' }}>
              Enterprise Resource Planning System
            </div>
          </div>
        </div>

        {/* Right User Profile Info & Log Out Button */}
        <AdminHeaderUserBadge userName={userName} userEmail={userEmail} initial={initial} />
      </header>

      {/* Main Viewport Container */}
      <main style={{ maxWidth: '1160px', margin: '32px auto 0 auto', padding: '0 24px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
        
        {/* Hero Blue Banner Card */}
        <div style={{
          background: 'linear-gradient(135deg, #1e40af 0%, #2563eb 50%, #3b82f6 100%)',
          borderRadius: '18px',
          padding: '32px 36px',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          gap: '24px',
          boxShadow: '0 10px 25px -5px rgba(37, 99, 235, 0.3)',
        }}>
          {/* Glass Home Icon Box */}
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '16px',
            background: 'rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem',
            flexShrink: 0,
            boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.4)',
          }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
          </div>

          <div>
            <h2 style={{ margin: 0, fontSize: '2.1rem', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: '1.2' }}>
              {greetingTime}, {userName}!
            </h2>
            <p style={{ margin: '8px 0 0 0', fontSize: '1rem', color: '#dbeafe', fontWeight: 400 }}>
              Welcome to GCU ERP System
            </p>
          </div>
        </div>

        {/* Quick Access Section */}
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: '0 0 18px 0' }}>
            Quick Access
          </h3>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '20px',
          }}>
            
            {/* 1. Access Control Card */}
            <Link href="/admin/user-control" style={{ textDecoration: 'none' }}>
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '24px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                  height: '100%',
                }}
                className="quick-card-hover"
              >
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: '#eff6ff',
                  color: '#2563eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.4rem',
                  marginBottom: '16px',
                }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                  </svg>
                </div>
                <h4 style={{ margin: '0 0 6px 0', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                  Access Control
                </h4>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', lineHeight: '1.4' }}>
                  Manage roles and permissions
                </p>
              </div>
            </Link>

            {/* 2. User Management Card */}
            <Link href="/admin/user-control" style={{ textDecoration: 'none' }}>
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '24px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                  height: '100%',
                }}
                className="quick-card-hover"
              >
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: '#f3e8ff',
                  color: '#9333ea',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.4rem',
                  marginBottom: '16px',
                }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9333ea" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                </div>
                <h4 style={{ margin: '0 0 6px 0', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                  User Management
                </h4>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', lineHeight: '1.4' }}>
                  Manage user accounts
                </p>
              </div>
            </Link>

            {/* 3. Modules Card */}
            <Link href="/admin/general-configuration" style={{ textDecoration: 'none' }}>
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '24px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                  height: '100%',
                }}
                className="quick-card-hover"
              >
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: '#f0fdf4',
                  color: '#16a34a',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.4rem',
                  marginBottom: '16px',
                }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                    <line x1="12" y1="22.08" x2="12" y2="12"></line>
                  </svg>
                </div>
                <h4 style={{ margin: '0 0 6px 0', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                  Modules
                </h4>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', lineHeight: '1.4' }}>
                  System modules
                </p>
              </div>
            </Link>

            {/* 4. Permissions Card */}
            <Link href="/admin/user-control" style={{ textDecoration: 'none' }}>
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '16px',
                  padding: '24px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                  height: '100%',
                }}
                className="quick-card-hover"
              >
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: '#ffedd5',
                  color: '#ea580c',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.4rem',
                  marginBottom: '16px',
                }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path>
                  </svg>
                </div>
                <h4 style={{ margin: '0 0 6px 0', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                  Permissions
                </h4>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', lineHeight: '1.4' }}>
                  Permission definitions
                </p>
              </div>
            </Link>
          </div>
        </div>

        {/* Bottom System Status Cards Row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '20px',
        }}>
          {/* 1. System Status */}
          <div style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
              System Status
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: '#475569', fontWeight: 600 }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
              <span>All systems operational</span>
            </div>
          </div>

          {/* 2. Your Role */}
          <div style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
              Your Role
            </h4>
            <div style={{ fontSize: '0.9rem', color: '#475569', fontWeight: 600 }}>
              {userRole}
            </div>
          </div>

          {/* 3. Last Login */}
          <div style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
              Last Login
            </h4>
            <div style={{ fontSize: '0.9rem', color: '#475569', fontWeight: 600 }}>
              {todayFormatted}
            </div>
          </div>
        </div>

      </main>

      {/* Card Hover CSS Animation */}
      <style>{`
        .quick-card-hover:hover {
          transform: translateY(-3px);
          border-color: #2563eb !important;
          boxShadow: 0 12px 24px -6px rgba(37, 99, 235, 0.12) !important;
        }
      `}</style>
    </div>
  );
}
