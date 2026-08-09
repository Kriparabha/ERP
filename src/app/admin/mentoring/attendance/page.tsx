'use client';

import { useState, useEffect } from 'react';
import MentoringModuleTabs from '@/components/MentoringModuleTabs';

interface MenteeRecord {
  id: string;
  rollNo: string;
  name: string;
  program?: string;
  academicSession?: string;
  mentorName?: string;
  isDeleted?: boolean;
}

interface SavedAttendanceRecord {
  id: string;
  date: string;
  program: string;
  session: string;
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  markedBy: string;
  savedAt: string;
}

interface MenteeDailyBreakdown {
  date: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
}

export default function AttendanceMonitoringPage() {
  const [mentees, setMentees] = useState<MenteeRecord[]>([]);
  const [availablePrograms, setAvailablePrograms] = useState<string[]>([]);
  const [availableSessions, setAvailableSessions] = useState<string[]>([]);
  
  // Active Tab View: 'DAILY' | 'MONTHLY' | 'AUDIT'
  const [activeTab, setActiveTab] = useState<'DAILY' | 'MONTHLY' | 'AUDIT'>('DAILY');

  // Filters
  const [selectedProgram, setSelectedProgram] = useState<string>('ALL');
  const [selectedSession, setSelectedSession] = useState<string>('ALL');
  const [attendanceDate, setAttendanceDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Monthly / Yearly Summary View State
  const [summaryMonth, setSummaryMonth] = useState<string>(
    String(new Date().getMonth() + 1).padStart(2, '0')
  );
  const [summaryYear, setSummaryYear] = useState<string>(
    String(new Date().getFullYear())
  );
  const [summaryRiskFilter, setSummaryRiskFilter] = useState<string>('ALL');

  // Selected Mentee for Detailed Monthly Log Modal
  const [detailModalMentee, setDetailModalMentee] = useState<MenteeRecord | null>(null);

  // Attendance Status Map for current loaded key: menteeId -> 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'
  const [attendanceMap, setAttendanceMap] = useState<Record<string, 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'>>({});
  
  // All daily saved maps store: { [storageKey]: { [menteeId]: status } }
  const [dailyStorageMap, setDailyStorageMap] = useState<Record<string, Record<string, 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'>>>({});

  // Saved History Audit Logs
  const [savedHistory, setSavedHistory] = useState<SavedAttendanceRecord[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const normalizeSess = (str?: string) => (str || '').replace(/[\s\-\u2013\u2014]/g, '');

  const getStorageKey = (dateStr: string, sessStr: string, progStr: string) => {
    return `${dateStr}_${normalizeSess(sessStr)}_${progStr}`;
  };

  // Load Mentees, Programs, Sessions, and Attendance Storage
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // 1. Read saved added/imported students from localStorage
      let localList: MenteeRecord[] = [];
      const storedStr = localStorage.getItem('mentoring_added_students_v1');
      if (storedStr) {
        try { localList = JSON.parse(storedStr); } catch (e) {}
      }

      // 2. Read soft deleted IDs from localStorage
      let deletedMap: Record<string, string> = {};
      const delStr = localStorage.getItem('mentoring_deleted_students_v1');
      if (delStr) {
        try { deletedMap = JSON.parse(delStr); } catch (e) {}
      }

      // 3. Fetch API mentees
      let apiList: MenteeRecord[] = [];
      try {
        const res = await fetch('/api/mentoring');
        const data = await res.json();
        if (data.success && Array.isArray(data.mentees)) {
          apiList = data.mentees.map((s: any) => ({
            id: s.id,
            rollNo: s.rollNo || s.id,
            name: s.name,
            program: s.program || s.department || 'B.Tech Computer Science',
            academicSession: s.academicSession || '2026 - 2027',
            mentorName: s.mentorName || s.mentor || 'Dr. Anupam Sharma',
            isDeleted: false,
          }));
        }
      } catch (e) {}

      // Combine local added + API mentees
      const pool = [...localList, ...apiList];
      const mergedMap = new Map<string, MenteeRecord>();

      pool.forEach((item) => {
        if (item && item.id && item.name && !deletedMap[item.id] && !item.isDeleted) {
          mergedMap.set(item.id, {
            id: item.id,
            rollNo: item.rollNo || item.id,
            name: item.name,
            program: item.program || 'B.Tech Computer Science',
            academicSession: item.academicSession || '2026 - 2027',
            mentorName: item.mentorName || 'Dr. Anupam Sharma',
            isDeleted: false,
          });
        }
      });

      const allMentees = Array.from(mergedMap.values());
      setMentees(allMentees);

      // Extract distinct programs
      const distinctProgs = Array.from(
        new Set(allMentees.map((m) => m.program || 'B.Tech Computer Science'))
      );
      setAvailablePrograms(distinctProgs);

      // Extract distinct sessions
      let customSessions: any[] = [];
      const sessStr = localStorage.getItem('mentoring_academic_sessions_v1');
      if (sessStr) {
        try { customSessions = JSON.parse(sessStr); } catch (e) {}
      }

      const distinctSessions = Array.from(
        new Set([
          ...customSessions.map((s) => s.name),
          ...allMentees.map((m) => m.academicSession || '2026 - 2027'),
          '2026 - 2027',
          '2025 - 2026',
        ])
      );
      setAvailableSessions(distinctSessions);

      // Load saved daily attendance map
      let loadedDailyMap: Record<string, Record<string, 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'>> = {};
      const savedDailyStr = localStorage.getItem('mentoring_daily_attendance_map_v1');
      if (savedDailyStr) {
        try { loadedDailyMap = JSON.parse(savedDailyStr); } catch (e) {}
      }
      setDailyStorageMap(loadedDailyMap);

      // Load saved attendance audit history
      const savedHistStr = localStorage.getItem('mentoring_attendance_records_v1');
      if (savedHistStr) {
        try { setSavedHistory(JSON.parse(savedHistStr)); } catch (e) {}
      }
    } catch (err) {
      console.error('Error loading attendance data:', err);
    }
  };

  // Filtered Mentees list based on Program, Session, and Search Term
  const filteredMentees = mentees.filter((m) => {
    const matchProg = selectedProgram === 'ALL' || m.program === selectedProgram;
    const matchSess = selectedSession === 'ALL' || normalizeSess(m.academicSession) === normalizeSess(selectedSession);
    const matchSearch =
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.rollNo.toLowerCase().includes(searchTerm.toLowerCase());
    return matchProg && matchSess && matchSearch;
  });

  // Restore or initialize attendanceMap for active Date, Session, and Program
  useEffect(() => {
    const key = getStorageKey(attendanceDate, selectedSession, selectedProgram);
    const fallbackGlobalKey = getStorageKey(attendanceDate, 'ALL', 'ALL');

    if (dailyStorageMap[key]) {
      setAttendanceMap(dailyStorageMap[key]);
    } else if (dailyStorageMap[fallbackGlobalKey]) {
      setAttendanceMap(dailyStorageMap[fallbackGlobalKey]);
    } else {
      const initialMap: Record<string, 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'> = {};
      filteredMentees.forEach((m) => {
        initialMap[m.id] = 'PRESENT';
      });
      setAttendanceMap(initialMap);
    }
  }, [attendanceDate, selectedSession, selectedProgram, dailyStorageMap, mentees]);

  // Calculate live stats for active view
  const totalCount = filteredMentees.length;
  let presentCount = 0;
  let absentCount = 0;
  let lateCount = 0;
  let excusedCount = 0;

  filteredMentees.forEach((m) => {
    const st = attendanceMap[m.id] || 'PRESENT';
    if (st === 'PRESENT') presentCount++;
    else if (st === 'ABSENT') absentCount++;
    else if (st === 'LATE') lateCount++;
    else if (st === 'EXCUSED') excusedCount++;
  });

  const presentPercentage = totalCount > 0 ? ((presentCount / totalCount) * 100).toFixed(1) : '0';

  // Mark all filtered mentees
  const markAllStatus = (status: 'PRESENT' | 'ABSENT') => {
    setAttendanceMap((prev) => {
      const next = { ...prev };
      filteredMentees.forEach((m) => {
        next[m.id] = status;
      });
      return next;
    });
    triggerToast(`Marked all ${filteredMentees.length} mentees as ${status}!`);
  };

  // Set individual mentee status
  const setMenteeStatus = (id: string, status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED') => {
    setAttendanceMap((prev) => ({
      ...prev,
      [id]: status,
    }));
  };

  // Date Shift Helpers
  const shiftDate = (days: number) => {
    const d = new Date(attendanceDate);
    d.setDate(d.getDate() + days);
    setAttendanceDate(d.toISOString().split('T')[0]);
  };

  const jumpToToday = () => {
    setAttendanceDate(new Date().toISOString().split('T')[0]);
  };

  // Save Attendance Record across specific and global keys
  const handleSaveAttendance = () => {
    if (filteredMentees.length === 0) {
      triggerToast('⚠️ No mentees available to mark attendance!');
      return;
    }

    setIsSaving(true);
    const specificKey = getStorageKey(attendanceDate, selectedSession, selectedProgram);
    const globalKey = getStorageKey(attendanceDate, 'ALL', 'ALL');
    
    // Save to daily storage map under specific AND global fallback keys
    const updatedDailyStorage = {
      ...dailyStorageMap,
      [specificKey]: { ...(dailyStorageMap[specificKey] || {}), ...attendanceMap },
      [globalKey]: { ...(dailyStorageMap[globalKey] || {}), ...attendanceMap },
    };

    setDailyStorageMap(updatedDailyStorage);
    localStorage.setItem('mentoring_daily_attendance_map_v1', JSON.stringify(updatedDailyStorage));

    // Save Audit History Record
    const newRecord: SavedAttendanceRecord = {
      id: `ATT-${Date.now().toString().slice(-6)}`,
      date: attendanceDate,
      program: selectedProgram,
      session: selectedSession,
      total: totalCount,
      present: presentCount,
      absent: absentCount,
      late: lateCount,
      excused: excusedCount,
      markedBy: 'Faculty Mentor Admin',
      savedAt: new Date().toLocaleString(),
    };

    const updatedHistory = [newRecord, ...savedHistory.filter((h) => !(h.date === attendanceDate && h.session === selectedSession && h.program === selectedProgram))];
    setSavedHistory(updatedHistory);
    localStorage.setItem('mentoring_attendance_records_v1', JSON.stringify(updatedHistory));

    setTimeout(() => {
      setIsSaving(false);
      triggerToast(`✓ Attendance for ${attendanceDate} (Session: ${selectedSession === 'ALL' ? 'All' : selectedSession}) saved & locked!`);
    }, 300);
  };

  // Calculate Monthly & Session Statistics
  const getMonthlyStats = () => {
    const targetMonthYear = `${summaryYear}-${summaryMonth}`; // e.g. "2026-08"
    
    // Extract distinct dates marked in targetMonthYear
    const datesMarkedSet = new Set<string>();
    Object.keys(dailyStorageMap).forEach((key) => {
      if (key.startsWith(targetMonthYear)) {
        const datePart = key.split('_')[0];
        datesMarkedSet.add(datePart);
      }
    });

    const datesList = Array.from(datesMarkedSet).sort();
    const totalDaysMarked = datesList.length;

    const menteeStats: Record<string, { present: number; absent: number; late: number; excused: number; totalDays: number; history: MenteeDailyBreakdown[] }> = {};

    filteredMentees.forEach((m) => {
      menteeStats[m.id] = { present: 0, absent: 0, late: 0, excused: 0, totalDays: 0, history: [] };
    });

    datesList.forEach((dateStr) => {
      // Look for recorded status for each mentee on dateStr
      filteredMentees.forEach((m) => {
        const specificKey = getStorageKey(dateStr, selectedSession, selectedProgram);
        const globalKey = getStorageKey(dateStr, 'ALL', 'ALL');

        const mapObj = dailyStorageMap[specificKey] || dailyStorageMap[globalKey];
        if (mapObj && mapObj[m.id]) {
          const st = mapObj[m.id];
          menteeStats[m.id].totalDays += 1;
          menteeStats[m.id].history.push({ date: dateStr, status: st });

          if (st === 'PRESENT') menteeStats[m.id].present += 1;
          else if (st === 'ABSENT') menteeStats[m.id].absent += 1;
          else if (st === 'LATE') menteeStats[m.id].late += 1;
          else if (st === 'EXCUSED') menteeStats[m.id].excused += 1;
        }
      });
    });

    return { totalDaysMarked, datesList, menteeStats };
  };

  const { totalDaysMarked, datesList, menteeStats } = getMonthlyStats();

  return (
    <div style={{ padding: '24px 32px', background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      {toastMsg && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', background: '#10b981', color: '#fff', padding: '12px 20px', borderRadius: '8px', fontWeight: 700, zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
          ✓ {toastMsg}
        </div>
      )}

      <MentoringModuleTabs />

      {/* Title Bar & Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Mentee Attendance Management & Tracking
          </h1>
          <div style={{ fontSize: '0.825rem', color: '#64748b', marginTop: '2px' }}>
            Daily, Monthly & Session-wide attendance marking per Program and Academic Year
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => markAllStatus('PRESENT')}
            style={{ background: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0', padding: '9px 14px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
          >
            ✓ Mark All Present
          </button>
          <button
            onClick={() => markAllStatus('ABSENT')}
            style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', padding: '9px 14px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
          >
            ✕ Mark All Absent
          </button>
          <button
            onClick={handleSaveAttendance}
            disabled={isSaving}
            style={{ background: '#2563eb', color: '#ffffff', border: 'none', padding: '9px 18px', borderRadius: '8px', fontSize: '0.825rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            💾 {isSaving ? 'Saving...' : 'Save & Lock Attendance'}
          </button>
        </div>
      </div>

      {/* Sub-Tabs View Switcher */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
        <button
          onClick={() => setActiveTab('DAILY')}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: 'none',
            fontSize: '0.825rem',
            fontWeight: 800,
            cursor: 'pointer',
            background: activeTab === 'DAILY' ? '#2563eb' : '#ffffff',
            color: activeTab === 'DAILY' ? '#ffffff' : '#64748b',
            boxShadow: activeTab === 'DAILY' ? '0 2px 4px rgba(37,99,235,0.2)' : 'none',
          }}
        >
          📋 Daily Attendance Marking
        </button>

        <button
          onClick={() => setActiveTab('MONTHLY')}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: 'none',
            fontSize: '0.825rem',
            fontWeight: 800,
            cursor: 'pointer',
            background: activeTab === 'MONTHLY' ? '#2563eb' : '#ffffff',
            color: activeTab === 'MONTHLY' ? '#ffffff' : '#64748b',
            boxShadow: activeTab === 'MONTHLY' ? '0 2px 4px rgba(37,99,235,0.2)' : 'none',
          }}
        >
          📊 Monthly & Session Summary
        </button>

        <button
          onClick={() => setActiveTab('AUDIT')}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            border: 'none',
            fontSize: '0.825rem',
            fontWeight: 800,
            cursor: 'pointer',
            background: activeTab === 'AUDIT' ? '#2563eb' : '#ffffff',
            color: activeTab === 'AUDIT' ? '#ffffff' : '#64748b',
            boxShadow: activeTab === 'AUDIT' ? '0 2px 4px rgba(37,99,235,0.2)' : 'none',
          }}
        >
          📜 Audit Logs ({savedHistory.length})
        </button>
      </div>

      {/* Global Filter Controls Bar */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', marginBottom: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        {/* Date Selector & Shift Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569' }}>Attendance Date:</label>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <button
              onClick={() => shiftDate(-1)}
              style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '6px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
              title="Previous Day"
            >
              ◀
            </button>

            <input
              type="date"
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
              style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.825rem', outline: 'none', fontWeight: 600 }}
            />

            <button
              onClick={() => shiftDate(1)}
              style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '6px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
              title="Next Day"
            >
              ▶
            </button>

            <button
              onClick={jumpToToday}
              style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', padding: '6px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
            >
              Today
            </button>
          </div>
        </div>

        {/* Program Selector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '200px' }}>
          <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569' }}>Program / Degree:</label>
          <select
            value={selectedProgram}
            onChange={(e) => setSelectedProgram(e.target.value)}
            style={{ padding: '7.5px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.825rem', outline: 'none', fontWeight: 600 }}
          >
            <option value="ALL">All Programs ({mentees.length} Mentees)</option>
            {availablePrograms.map((prog) => (
              <option key={prog} value={prog}>{prog}</option>
            ))}
          </select>
        </div>

        {/* Academic Session Selector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '180px' }}>
          <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569' }}>Academic Session:</label>
          <select
            value={selectedSession}
            onChange={(e) => setSelectedSession(e.target.value)}
            style={{ padding: '7.5px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.825rem', outline: 'none', fontWeight: 600 }}
          >
            <option value="ALL">All Sessions</option>
            {availableSessions.map((sess) => (
              <option key={sess} value={sess}>{sess}</option>
            ))}
          </select>
        </div>

        {/* Search Mentee */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '180px' }}>
          <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569' }}>Search Mentee:</label>
          <input
            type="text"
            placeholder="Search by Name, Roll No..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.825rem', outline: 'none' }}
          />
        </div>
      </div>

      {/* 1. DAILY ATTENDANCE MARKING SHEET */}
      {activeTab === 'DAILY' && (
        <>
          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>TOTAL FILTERED MENTEES</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>{totalCount}</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Session: {selectedSession === 'ALL' ? 'All Sessions' : selectedSession}</div>
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '16px', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#16a34a' }}>PRESENT COUNT</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#15803d', marginTop: '2px' }}>
                {presentCount} <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#16a34a' }}>({presentPercentage}%)</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#15803d', marginTop: '2px' }}>Marked Present for {attendanceDate}</div>
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #fecaca', borderRadius: '12px', padding: '16px', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#dc2626' }}>ABSENT COUNT</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#991b1b', marginTop: '2px' }}>{absentCount}</div>
              <div style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: '2px' }}>Absence notification trigger ready</div>
            </div>

            <div style={{ background: '#ffffff', border: '1px solid #fde68a', borderRadius: '12px', padding: '16px', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#d97706' }}>LATE / EXCUSED</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#b45309', marginTop: '2px' }}>
                {lateCount + excusedCount} <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>({lateCount} L / {excusedCount} E)</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#b45309', marginTop: '2px' }}>Permitted Leave/Late</div>
            </div>
          </div>

          {/* Daily Table */}
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.9rem' }}>
                📋 Attendance Sheet for {attendanceDate} ({filteredMentees.length} Mentees Loaded)
              </span>
              <span style={{ fontSize: '0.775rem', color: '#64748b' }}>
                State is stored persistently for each day, session & program
              </span>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.825rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', textTransform: 'uppercase', fontSize: '0.75rem' }}>
                  <th style={{ padding: '12px 16px' }}>#</th>
                  <th style={{ padding: '12px 16px' }}>Mentee Name</th>
                  <th style={{ padding: '12px 16px' }}>Roll / Reg No</th>
                  <th style={{ padding: '12px 16px' }}>Program</th>
                  <th style={{ padding: '12px 16px' }}>Academic Session</th>
                  <th style={{ padding: '12px 16px' }}>Assigned Mentor</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center' }}>Attendance Marking Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredMentees.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>
                      No mentees found matching program <strong>"{selectedProgram}"</strong> and session <strong>"{selectedSession}"</strong>.
                    </td>
                  </tr>
                ) : (
                  filteredMentees.map((m, idx) => {
                    const currentStatus = attendanceMap[m.id] || 'PRESENT';

                    return (
                      <tr key={m.id} style={{ borderBottom: '1px solid #f1f5f9', background: currentStatus === 'ABSENT' ? '#fffafb' : '#ffffff' }}>
                        <td style={{ padding: '12px 16px', color: '#64748b', fontWeight: 600 }}>{idx + 1}</td>
                        
                        <td style={{ padding: '12px 16px', fontWeight: 800, color: '#0f172a' }}>
                          {m.name}
                        </td>

                        <td style={{ padding: '12px 16px', color: '#475569', fontFamily: 'monospace', fontWeight: 600 }}>
                          {m.rollNo}
                        </td>

                        <td style={{ padding: '12px 16px', color: '#475569', fontWeight: 600 }}>
                          {m.program || 'B.Tech Computer Science'}
                        </td>

                        <td style={{ padding: '12px 16px', color: '#64748b', fontWeight: 700 }}>
                          <span style={{ background: '#f1f5f9', padding: '3px 8px', borderRadius: '4px', fontSize: '0.75rem' }}>
                            {m.academicSession || '2026 - 2027'}
                          </span>
                        </td>

                        <td style={{ padding: '12px 16px', color: '#2563eb', fontWeight: 700 }}>
                          👨‍🏫 {m.mentorName || 'Dr. Anupam Sharma'}
                        </td>

                        {/* Attendance Marking Buttons */}
                        <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', gap: '4px', background: '#f1f5f9', padding: '4px', borderRadius: '8px' }}>
                            <button
                              onClick={() => setMenteeStatus(m.id, 'PRESENT')}
                              style={{
                                padding: '5px 12px',
                                borderRadius: '6px',
                                border: 'none',
                                fontSize: '0.75rem',
                                fontWeight: 800,
                                cursor: 'pointer',
                                background: currentStatus === 'PRESENT' ? '#16a34a' : 'transparent',
                                color: currentStatus === 'PRESENT' ? '#ffffff' : '#475569',
                                boxShadow: currentStatus === 'PRESENT' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                                transition: 'all 0.15s ease',
                              }}
                            >
                              P (Present)
                            </button>

                            <button
                              onClick={() => setMenteeStatus(m.id, 'ABSENT')}
                              style={{
                                padding: '5px 12px',
                                borderRadius: '6px',
                                border: 'none',
                                fontSize: '0.75rem',
                                fontWeight: 800,
                                cursor: 'pointer',
                                background: currentStatus === 'ABSENT' ? '#dc2626' : 'transparent',
                                color: currentStatus === 'ABSENT' ? '#ffffff' : '#475569',
                                boxShadow: currentStatus === 'ABSENT' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                                transition: 'all 0.15s ease',
                              }}
                            >
                              A (Absent)
                            </button>

                            <button
                              onClick={() => setMenteeStatus(m.id, 'LATE')}
                              style={{
                                padding: '5px 12px',
                                borderRadius: '6px',
                                border: 'none',
                                fontSize: '0.75rem',
                                fontWeight: 800,
                                cursor: 'pointer',
                                background: currentStatus === 'LATE' ? '#d97706' : 'transparent',
                                color: currentStatus === 'LATE' ? '#ffffff' : '#475569',
                                boxShadow: currentStatus === 'LATE' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                                transition: 'all 0.15s ease',
                              }}
                            >
                              L (Late)
                            </button>

                            <button
                              onClick={() => setMenteeStatus(m.id, 'EXCUSED')}
                              style={{
                                padding: '5px 12px',
                                borderRadius: '6px',
                                border: 'none',
                                fontSize: '0.75rem',
                                fontWeight: 800,
                                cursor: 'pointer',
                                background: currentStatus === 'EXCUSED' ? '#2563eb' : 'transparent',
                                color: currentStatus === 'EXCUSED' ? '#ffffff' : '#475569',
                                boxShadow: currentStatus === 'EXCUSED' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                                transition: 'all 0.15s ease',
                              }}
                            >
                              E (Excused)
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* 2. MONTHLY & SESSION SUMMARY VIEW */}
      {activeTab === 'MONTHLY' && (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          {/* Header & Month/Year Pickers */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                Monthly & Session Attendance Breakdown
              </h2>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                View cumulative percentage and date-by-date records for marked days
              </div>
            </div>

            {/* Controls Bar */}
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '0.775rem', fontWeight: 700, color: '#475569' }}>Month:</span>
                <select
                  value={summaryMonth}
                  onChange={(e) => setSummaryMonth(e.target.value)}
                  style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.825rem', fontWeight: 700 }}
                >
                  <option value="01">January</option>
                  <option value="02">February</option>
                  <option value="03">March</option>
                  <option value="04">April</option>
                  <option value="05">May</option>
                  <option value="06">June</option>
                  <option value="07">July</option>
                  <option value="08">August</option>
                  <option value="09">September</option>
                  <option value="10">October</option>
                  <option value="11">November</option>
                  <option value="12">December</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '0.775rem', fontWeight: 700, color: '#475569' }}>Year:</span>
                <select
                  value={summaryYear}
                  onChange={(e) => setSummaryYear(e.target.value)}
                  style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.825rem', fontWeight: 700 }}
                >
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                  <option value="2028">2028</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '0.775rem', fontWeight: 700, color: '#475569' }}>Risk Status Filter:</span>
                <select
                  value={summaryRiskFilter}
                  onChange={(e) => setSummaryRiskFilter(e.target.value)}
                  style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.825rem', fontWeight: 700 }}
                >
                  <option value="ALL">All Risk Levels</option>
                  <option value="SAFE">Safe Zone (&gt;75%)</option>
                  <option value="WARNING">Warning Zone (60-75%)</option>
                  <option value="CRITICAL">Critical Zone (&lt;60%)</option>
                </select>
              </div>
            </div>
          </div>

          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '14px 20px', marginBottom: '20px', display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
            <div>Total Days Marked in {summaryMonth}/{summaryYear}: <strong style={{ color: '#2563eb' }}>{totalDaysMarked} Days</strong></div>
            <div>Dates: <strong>{datesList.length > 0 ? datesList.join(', ') : 'No records yet for this month'}</strong></div>
            <div>Program Filter: <strong>{selectedProgram}</strong></div>
            <div>Session Filter: <strong>{selectedSession}</strong></div>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.825rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', textTransform: 'uppercase', fontSize: '0.75rem' }}>
                <th style={{ padding: '12px 16px' }}>Mentee Name</th>
                <th style={{ padding: '12px 16px' }}>Roll / Reg No</th>
                <th style={{ padding: '12px 16px' }}>Program</th>
                <th style={{ padding: '12px 16px' }}>Academic Session</th>
                <th style={{ padding: '12px 16px' }}>Days Recorded</th>
                <th style={{ padding: '12px 16px' }}>Present / Absent / Late</th>
                <th style={{ padding: '12px 16px' }}>Monthly %</th>
                <th style={{ padding: '12px 16px' }}>Risk Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Daily Log</th>
              </tr>
            </thead>
            <tbody>
              {filteredMentees
                .filter((m) => {
                  if (summaryRiskFilter === 'ALL') return true;
                  const st = menteeStats[m.id] || { present: 0, absent: 0, late: 0, excused: 0, totalDays: 0, history: [] };
                  const totalM = st.totalDays > 0 ? st.totalDays : totalDaysMarked > 0 ? totalDaysMarked : 1;
                  const pct = (st.present / totalM) * 100;
                  if (summaryRiskFilter === 'SAFE') return pct >= 75;
                  if (summaryRiskFilter === 'WARNING') return pct >= 60 && pct < 75;
                  if (summaryRiskFilter === 'CRITICAL') return pct < 60;
                  return true;
                })
                .map((m) => {
                  const st = menteeStats[m.id] || { present: 0, absent: 0, late: 0, excused: 0, totalDays: 0, history: [] };
                  const totalM = st.totalDays > 0 ? st.totalDays : totalDaysMarked > 0 ? totalDaysMarked : 1;
                  const pct = ((st.present / totalM) * 100).toFixed(1);
                  const numericPct = Number(pct);

                  let badgeColor = '#15803d';
                  let badgeBg = '#f0fdf4';
                  let riskLabel = 'Safe (>75%)';

                  if (numericPct < 60) {
                    badgeColor = '#991b1b';
                    badgeBg = '#fef2f2';
                    riskLabel = 'CRITICAL (<60%)';
                  } else if (numericPct < 75) {
                    badgeColor = '#c2410c';
                    badgeBg = '#fff7ed';
                    riskLabel = 'WARNING (<75%)';
                  }

                  return (
                    <tr key={m.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px 16px', fontWeight: 800, color: '#0f172a' }}>{m.name}</td>
                      <td style={{ padding: '12px 16px', fontFamily: 'monospace' }}>{m.rollNo}</td>
                      <td style={{ padding: '12px 16px', color: '#475569' }}>{m.program}</td>
                      <td style={{ padding: '12px 16px', color: '#64748b' }}>{m.academicSession || '2026 - 2027'}</td>
                      <td style={{ padding: '12px 16px', fontWeight: 700 }}>{st.totalDays} / {totalDaysMarked}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ color: '#16a34a', fontWeight: 700 }}>{st.present} P</span> / <span style={{ color: '#dc2626', fontWeight: 700 }}>{st.absent} A</span> / <span style={{ color: '#d97706', fontWeight: 700 }}>{st.late} L</span>
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 800, fontSize: '0.9rem', color: badgeColor }}>
                        {pct}%
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ background: badgeBg, color: badgeColor, padding: '4px 10px', borderRadius: '12px', fontWeight: 800, fontSize: '0.75rem' }}>
                          {riskLabel}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <button
                          onClick={() => setDetailModalMentee(m)}
                          style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', padding: '5px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                        >
                          👁️ View Dates ({st.history.length})
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      )}

      {/* 3. SAVED AUDIT LOGS VIEW */}
      {activeTab === 'AUDIT' && (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', fontWeight: 800, color: '#0f172a' }}>
            📜 Saved Attendance Audit Logs ({savedHistory.length} Logs Saved)
          </div>
          {savedHistory.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center', color: '#64748b', fontSize: '0.825rem' }}>
              No attendance records saved yet. Select Date, Program, and Session to mark and save.
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.825rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', textTransform: 'uppercase', fontSize: '0.75rem' }}>
                  <th style={{ padding: '10px 16px' }}>Log ID</th>
                  <th style={{ padding: '10px 16px' }}>Attendance Date</th>
                  <th style={{ padding: '10px 16px' }}>Program</th>
                  <th style={{ padding: '10px 16px' }}>Session</th>
                  <th style={{ padding: '10px 16px' }}>Total Mentees</th>
                  <th style={{ padding: '10px 16px' }}>Present / Absent / Late</th>
                  <th style={{ padding: '10px 16px' }}>Saved Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {savedHistory.map((rec) => (
                  <tr key={rec.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 16px', fontFamily: 'monospace', fontWeight: 700, color: '#2563eb' }}>{rec.id}</td>
                    <td style={{ padding: '10px 16px', fontWeight: 700, color: '#0f172a' }}>{rec.date}</td>
                    <td style={{ padding: '10px 16px', color: '#475569' }}>{rec.program}</td>
                    <td style={{ padding: '10px 16px', color: '#64748b' }}>{rec.session}</td>
                    <td style={{ padding: '10px 16px', fontWeight: 800, color: '#0f172a' }}>{rec.total}</td>
                    <td style={{ padding: '10px 16px' }}>
                      <span style={{ color: '#15803d', fontWeight: 700 }}>{rec.present} Present</span> / <span style={{ color: '#dc2626', fontWeight: 700 }}>{rec.absent} Absent</span> / <span style={{ color: '#b45309', fontWeight: 700 }}>{rec.late} Late</span>
                    </td>
                    <td style={{ padding: '10px 16px', color: '#94a3b8', fontSize: '0.75rem' }}>{rec.savedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* DETAILED MENTEE MONTHLY ATTENDANCE MODAL */}
      {detailModalMentee && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99999, padding: '20px' }}>
          <div style={{ background: '#ffffff', borderRadius: '16px', width: '100%', maxWidth: '600px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                  📅 Monthly Attendance Log: {detailModalMentee.name}
                </h3>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  Roll: {detailModalMentee.rollNo} | {detailModalMentee.program}
                </div>
              </div>
              <button
                onClick={() => setDetailModalMentee(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#64748b' }}
              >
                ✕
              </button>
            </div>

            <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '12px 16px', marginBottom: '16px', fontSize: '0.825rem' }}>
              Month: <strong>{summaryMonth}/{summaryYear}</strong> | Marked Days: <strong>{(menteeStats[detailModalMentee.id]?.history || []).length}</strong>
            </div>

            <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.825rem', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                    <th style={{ padding: '10px 14px' }}>Date</th>
                    <th style={{ padding: '10px 14px' }}>Attendance Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(menteeStats[detailModalMentee.id]?.history || []).length === 0 ? (
                    <tr>
                      <td colSpan={2} style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                        No attendance marked for {detailModalMentee.name} in {summaryMonth}/{summaryYear}.
                      </td>
                    </tr>
                  ) : (
                    (menteeStats[detailModalMentee.id]?.history || []).map((h, i) => {
                      let statusBadge = <span style={{ color: '#15803d', fontWeight: 800 }}>✓ Present</span>;
                      if (h.status === 'ABSENT') statusBadge = <span style={{ color: '#dc2626', fontWeight: 800 }}>✕ Absent</span>;
                      if (h.status === 'LATE') statusBadge = <span style={{ color: '#b45309', fontWeight: 800 }}>⏳ Late</span>;
                      if (h.status === 'EXCUSED') statusBadge = <span style={{ color: '#2563eb', fontWeight: 800 }}>ℹ️ Excused</span>;

                      return (
                        <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 14px', fontWeight: 700, color: '#0f172a' }}>{h.date}</td>
                          <td style={{ padding: '10px 14px' }}>{statusBadge}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button
                onClick={() => setDetailModalMentee(null)}
                style={{ background: '#cbd5e1', color: '#0f172a', border: 'none', padding: '8px 16px', borderRadius: '8px', fontWeight: 700, fontSize: '0.825rem', cursor: 'pointer' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
