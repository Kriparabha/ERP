import ERPNavigationDrawer from '@/components/ERPNavigationDrawer';
import AdminTabsManager from '@/components/AdminTabsManager';
import Footer from '@/components/Footer';
import { cookies } from 'next/headers';
import { verifySessionToken } from '@/lib/auth';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get('session')?.value;
  let isSystemAdmin = false;

  if (token) {
    try {
      const session = await verifySessionToken(token);
      if (session && session.userId === 'system') {
        isSystemAdmin = true;
      }
    } catch (err) {
      // Ignore validation errors
    }
  }

  return (
    <div className={`admin-erp-layout ${isSystemAdmin ? 'admin-theme' : ''}`} style={{ position: 'relative', minHeight: '100vh', background: '#f8fafc' }}>
      {/* Interactive Left Hover & Slide-over Navigation Drawer */}
      <ERPNavigationDrawer />

      <div className="admin-content-viewport" style={{ width: '100%' }}>
        {/* Top Opened Page Tabs Bar */}
        <AdminTabsManager />

        <main className="admin-main-viewport">
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
}
