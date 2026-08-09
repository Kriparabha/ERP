'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AdminFeesTabs() {
  const pathname = usePathname();

  const tabs = [
    { name: 'General Configuration', path: '/admin/fees/general-configuration' },
    { name: 'Programs', path: '/admin/program' },
    { name: 'Student Bills', path: '/admin/fees/student-bills' },
    { name: 'Students List', path: '/admin/student-list' },
    { name: 'Fees Configuration', path: '/admin/fees' },
    { name: 'Bill Allocation', path: '/admin/fees/bill-allocation' },
    { name: 'Late Fee Rules', path: '/admin/fees/late-fee-rules' },
    { name: 'Scholarship Awards', path: '/admin/fees/scholarship-awards' },
    { name: 'Fee Exemption', path: '/admin/fees/fee-exemption' },
  ];

  return (
    <div className="fees-tabs-container">
      {tabs.map((tab) => {
        // Highlight active tab
        const isActive = pathname === tab.path || (tab.path !== '/admin' && pathname.startsWith(tab.path) && tab.path !== '/admin/fees');
        const isFeesConfigTab = tab.path === '/admin/fees';
        const isCurrentlyFeesConfig = pathname === '/admin/fees';
        const active = isFeesConfigTab ? isCurrentlyFeesConfig : isActive;

        return (
          <Link
            key={tab.path}
            href={tab.path}
            className={`fee-tab-link ${active ? 'active' : ''}`}
          >
            {tab.name}
          </Link>
        );
      })}
    </div>
  );
}
