'use client';

import { useState, useEffect } from 'react';
import MentoringModuleTabs from '@/components/MentoringModuleTabs';

const STORAGE_ADDED_KEY = 'mentoring_added_students_v1';
const STORAGE_DELETED_KEY = 'mentoring_deleted_students_v1';

export default function MyMenteesPage() {
  const [mentees, setMentees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [semFilter, setSemFilter] = useState('all');

  // Selected Mentee for Drawer/Modal
  const [selectedMentee, setSelectedMentee] = useState<any>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const loadMentees = async () => {
    try {
      // 1. Read saved added/imported students from localStorage
      let savedAdded: any[] = [];
      const addedStr = localStorage.getItem(STORAGE_ADDED_KEY);
      if (addedStr) {
        try { savedAdded = JSON.parse(addedStr); } catch (e) {}
      }

      // 2. Read soft deleted IDs from localStorage
      let deletedMap: Record<string, string> = {};
      const delStr = localStorage.getItem(STORAGE_DELETED_KEY);
      if (delStr) {
        try { deletedMap = JSON.parse(delStr); } catch (e) {}
      }

      // 3. Fetch API mentees
      const res = await fetch('/api/mentoring');
      const data = await res.json();
      const apiMentees = data.success ? data.mentees || [] : [];

      // Combine saved added/imported mentees + API mentees
      const pool = [...savedAdded, ...apiMentees];
      const uniqueMap = new Map<string, any>();

      pool.forEach((item) => {
        if (!deletedMap[item.id] && !uniqueMap.has(item.id)) {
          uniqueMap.set(item.id, {
            ...item,
            attendance: item.attendance !== undefined ? item.attendance : 85.0,
            cgpa: item.cgpa !== undefined ? item.cgpa : 8.2,
            riskLevel: item.riskLevel || 'Low',
          });
        }
      });

      setMentees(Array.from(uniqueMap.values()));
    } catch (err) {
      console.error('Error loading mentees:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMentees();
  }, []);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const filteredMentees = mentees.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.rollNo && m.rollNo.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (m.email && m.email.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesDept = deptFilter === 'all' || m.department === deptFilter;
    const matchesRisk = riskFilter === 'all' || m.riskLevel === riskFilter;
    const matchesSem = semFilter === 'all' || m.semester === semFilter;

    return matchesSearch && matchesDept && matchesRisk && matchesSem;
  });

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case 'Low':
        return <span style={{ background: '#dcfce7', color: '#16a34a', padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 800 }}>Low Risk</span>;
      case 'Medium':
        return <span style={{ background: '#fef9c3', color: '#a16207', padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 800 }}>Medium</span>;
      case 'High':
        return <span style={{ background: '#ffedd5', color: '#c2410c', padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 800 }}>High Risk</span>;
      case 'Critical':
        return <span style={{ background: '#fee2e2', color: '#dc2626', padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 800 }}>Critical ⚠️</span>;
      default:
        return <span style={{ background: '#f1f5f9', color: '#64748b', padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem' }}>{risk}</span>;
    }
  };

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      ['Student ID,Roll No,Name,Department,Program,Semester,Attendance %,CGPA,Risk Level']
        .concat(
          filteredMentees.map(
            (m) =>
              `${m.id},${m.rollNo || ''},"${m.name}","${m.department || ''}",${m.program || ''},${m.semester || ''},${m.attendance},${m.cgpa},${m.riskLevel}`
          )
        )
        .join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'My_Mentees_Report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast('Mentees CSV exported!');
  };

  return (
    <div style={{ padding: '24px 32px', background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      {toastMsg && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', background: '#10b981', color: '#fff', padding: '12px 20px', borderRadius: '8px', fontWeight: 700, zIndex: 9999 }}>
          ✓ {toastMsg}
        </div>
      )}

      <MentoringModuleTabs />

      {/* Page Title & Actions Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            My Mentees Directory ({filteredMentees.length})
          </h1>
          <div style={{ fontSize: '0.825rem', color: '#64748b' }}>
            Assigned mentee directory synchronized with bulk-imported & added students
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handleExportCSV}
            style={{ background: '#ffffff', border: '1px solid #cbd5e1', padding: '8px 14px', borderRadius: '8px', fontSize: '0.825rem', fontWeight: 700, cursor: 'pointer' }}
          >
            📊 Export CSV
          </button>
          <button
            onClick={() => window.print()}
            style={{ background: '#ffffff', border: '1px solid #cbd5e1', padding: '8px 14px', borderRadius: '8px', fontSize: '0.825rem', fontWeight: 700, cursor: 'pointer' }}
          >
            🖨️ Print
          </button>
        </div>
      </div>

      {/* Search & Filters Section */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', marginBottom: '20px', display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <span style={{ position: 'absolute', left: '12px', top: '9px', color: '#94a3b8' }}>🔍</span>
          <input
            type="text"
            placeholder="Search mentee name, ID, roll number, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.825rem', outline: 'none' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Dept:</span>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.8rem' }}>
            <option value="all">All Departments</option>
            <option value="Computer Science & Engineering">Computer Science</option>
            <option value="Electrical Engineering">Electrical Engg</option>
            <option value="Pharmaceutical Science">Pharmacy</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Risk:</span>
          <select value={riskFilter} onChange={(e) => setRiskFilter(e.target.value)} style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.8rem' }}>
            <option value="all">All Risk Levels</option>
            <option value="Low">Low Risk</option>
            <option value="Medium">Medium</option>
            <option value="High">High Risk</option>
            <option value="Critical">Critical ⚠️</option>
          </select>
        </div>
      </div>

      {/* Mentees Data Table */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.825rem' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              <th style={{ padding: '12px 16px' }}>Student</th>
              <th style={{ padding: '12px 16px' }}>Reg / Roll No</th>
              <th style={{ padding: '12px 16px' }}>Program / Dept</th>
              <th style={{ padding: '12px 16px' }}>Sem & Sec</th>
              <th style={{ padding: '12px 16px' }}>Attendance</th>
              <th style={{ padding: '12px 16px' }}>CGPA</th>
              <th style={{ padding: '12px 16px' }}>Risk Level</th>
              <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredMentees.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>
                  No mentees found matching search filters.
                </td>
              </tr>
            ) : (
              filteredMentees.map((m) => (
                <tr key={m.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img src={m.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'} alt={m.name} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
                      <div>
                        <div style={{ fontWeight: 800, color: '#0f172a' }}>{m.name}</div>
                        <div style={{ fontSize: '0.725rem', color: '#64748b' }}>{m.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 700, color: '#2563eb' }}>{m.id}</div>
                    <div style={{ fontSize: '0.725rem', color: '#64748b' }}>{m.rollNo}</div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>{m.program}</div>
                    <div style={{ fontSize: '0.725rem', color: '#64748b' }}>{m.department}</div>
                  </td>
                  <td style={{ padding: '12px 16px', fontWeight: 600, color: '#475569' }}>
                    {m.semester || '6th Semester'} ({m.section || 'A'})
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontWeight: 800, color: (m.attendance || 85) < 75 ? '#dc2626' : '#16a34a' }}>
                      {m.attendance}%
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontWeight: 800, color: '#0f172a' }}>
                    {m.cgpa}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {getRiskBadge(m.riskLevel)}
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    <button
                      onClick={() => {
                        setSelectedMentee(m);
                        setDrawerOpen(true);
                      }}
                      style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', borderRadius: '6px', padding: '4px 10px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      View Profile
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mentee Profile Drawer */}
      {drawerOpen && selectedMentee && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '480px', height: '100%', overflowY: 'auto', padding: '24px', boxShadow: '-4px 0 20px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Mentee Profile</h2>
              <button onClick={() => setDrawerOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
              <img src={selectedMentee.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'} alt={selectedMentee.name} style={{ width: '60px', height: '60px', borderRadius: '50%' }} />
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>{selectedMentee.name}</h3>
                <div style={{ fontSize: '0.8rem', color: '#2563eb', fontWeight: 700 }}>{selectedMentee.id} · {selectedMentee.rollNo}</div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{selectedMentee.program}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.8rem', marginBottom: '20px' }}>
              <div>Attendance: <strong>{selectedMentee.attendance}%</strong></div>
              <div>CGPA: <strong>{selectedMentee.cgpa}</strong></div>
              <div>Guardian: <strong>{selectedMentee.guardianName || 'N/A'}</strong></div>
              <div>Phone: <strong>{selectedMentee.phone || 'N/A'}</strong></div>
              <div style={{ gridColumn: 'span 2' }}>Hostel: <strong>{selectedMentee.hostel || 'Day Scholar'}</strong></div>
              <div style={{ gridColumn: 'span 2' }}>Scholarship: <strong>{selectedMentee.scholarship || 'None'}</strong></div>
            </div>

            <button
              onClick={() => {
                setDrawerOpen(false);
                triggerToast('Action Plan assigned to mentee!');
              }}
              style={{ width: '100%', padding: '10px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
            >
              + Assign Action Plan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
