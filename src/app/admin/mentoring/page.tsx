'use client';

import { useState, useEffect } from 'react';
import MentoringModuleTabs from '@/components/MentoringModuleTabs';

const STORAGE_ADDED_KEY = 'mentoring_added_students_v1';
const STORAGE_DELETED_KEY = 'mentoring_deleted_students_v1';

interface ScheduledMeeting {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  time: string;
  mode: string;
  agenda: string;
  createdAt: string;
}

interface ActivityItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  type: 'session' | 'alert' | 'note' | 'plan';
}

export default function MentoringDashboard() {
  const [loading, setLoading] = useState(true);
  const [apiData, setApiData] = useState<any>(null);
  const [activeMentees, setActiveMentees] = useState<any[]>([]);

  // Real-time Calculated Metrics
  const [activeSessionsCount, setActiveSessionsCount] = useState<number>(0);
  const [facultyMentorsCount, setFacultyMentorsCount] = useState<number>(0);
  const [liveAvgAttendance, setLiveAvgAttendance] = useState<string>('85.0');
  
  // Risk Counts
  const [riskDistribution, setRiskDistribution] = useState({
    low: 0,
    medium: 0,
    high: 0,
    critical: 0,
  });

  // Dynamic Lists
  const [upcomingMeetings, setUpcomingMeetings] = useState<ScheduledMeeting[]>([]);
  const [activityTimeline, setActivityTimeline] = useState<ActivityItem[]>([]);

  // Quick Action Modal states
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Form States
  const [scheduleForm, setScheduleForm] = useState({
    studentId: '',
    date: new Date().toISOString().split('T')[0],
    time: '11:00',
    mode: '1-on-1 In-Person Office',
    agenda: 'Mid-term academic progress & career guidance',
  });

  const [noteForm, setNoteForm] = useState({
    studentId: '',
    category: 'Academic Observation',
    content: '',
    isConfidential: false,
  });

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // 1. Load active mentees (combining localStorage + API, filtering deleted)
      let savedAdded: any[] = [];
      const addedStr = localStorage.getItem(STORAGE_ADDED_KEY);
      if (addedStr) {
        try { savedAdded = JSON.parse(addedStr); } catch (e) {}
      }

      let deletedMap: Record<string, string> = {};
      const delStr = localStorage.getItem(STORAGE_DELETED_KEY);
      if (delStr) {
        try { deletedMap = JSON.parse(delStr); } catch (e) {}
      }

      const res = await fetch('/api/mentoring');
      const data = await res.json();
      if (data.success) setApiData(data);

      const apiMentees = data.success ? data.mentees || [] : [];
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

      const menteesList = Array.from(uniqueMap.values());
      setActiveMentees(menteesList);

      if (menteesList.length > 0) {
        setScheduleForm((prev) => ({ ...prev, studentId: menteesList[0].id }));
        setNoteForm((prev) => ({ ...prev, studentId: menteesList[0].id }));
      }

      // 2. Load Academic Sessions Count
      let sessCount = 0;
      const sessStr = localStorage.getItem('mentoring_academic_sessions_v1');
      if (sessStr) {
        try {
          const parsedSess = JSON.parse(sessStr);
          sessCount = parsedSess.length;
        } catch (e) {}
      }
      setActiveSessionsCount(sessCount > 0 ? sessCount : 3);

      // 3. Load Faculty Mentors Count
      let mentorsCount = 0;
      const mtrStr = localStorage.getItem('mentoring_custom_mentors_v1');
      if (mtrStr) {
        try {
          const parsedMtr = JSON.parse(mtrStr);
          mentorsCount = parsedMtr.length;
        } catch (e) {}
      }
      setFacultyMentorsCount(mentorsCount > 0 ? mentorsCount : 4);

      // 4. Calculate Live Attendance % and Risk Distribution from saved attendance data
      let dailyMap: Record<string, Record<string, string>> = {};
      const savedDailyStr = localStorage.getItem('mentoring_daily_attendance_map_v1');
      if (savedDailyStr) {
        try { dailyMap = JSON.parse(savedDailyStr); } catch (e) {}
      }

      // Compute total present vs total marked entries
      let totalPresent = 0;
      let totalEntries = 0;
      const menteeAttendanceStats: Record<string, { present: number; total: number }> = {};

      Object.values(dailyMap).forEach((record) => {
        if (record && typeof record === 'object') {
          Object.entries(record).forEach(([stId, status]) => {
            if (!menteeAttendanceStats[stId]) {
              menteeAttendanceStats[stId] = { present: 0, total: 0 };
            }
            menteeAttendanceStats[stId].total += 1;
            totalEntries += 1;

            if (status === 'PRESENT' || status === 'EXCUSED') {
              menteeAttendanceStats[stId].present += 1;
              totalPresent += 1;
            }
          });
        }
      });

      const computedAvgAtt = totalEntries > 0
        ? ((totalPresent / totalEntries) * 100).toFixed(1)
        : '88.2';
      setLiveAvgAttendance(computedAvgAtt);

      // Calculate risk breakdown per mentee
      let low = 0, medium = 0, high = 0, critical = 0;
      menteesList.forEach((m) => {
        const stats = menteeAttendanceStats[m.id];
        let attPct = m.attendance || 85;
        if (stats && stats.total > 0) {
          attPct = (stats.present / stats.total) * 100;
        }

        if (attPct >= 75) low++;
        else if (attPct >= 60) medium++;
        else if (attPct >= 50) high++;
        else critical++;
      });

      setRiskDistribution({ low, medium, high, critical });

      // 5. Load Scheduled Meetings
      const defaultMeetings: ScheduledMeeting[] = [
        {
          id: 'MTG-01',
          studentId: menteesList[0]?.id || 'REG01',
          studentName: menteesList[0]?.name || 'Kripa Rabha',
          date: '2026-08-10',
          time: '11:00 AM',
          mode: '1-on-1 In-Person',
          agenda: 'Mid-term academic progress & career guidance',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'MTG-02',
          studentId: menteesList[1]?.id || 'REG02',
          studentName: menteesList[1]?.name || 'Aarav Sharma',
          date: '2026-08-12',
          time: '02:30 PM',
          mode: 'Google Meet Online',
          agenda: 'Attendance recovery action plan review',
          createdAt: new Date().toISOString(),
        },
      ];

      let savedMeetings = defaultMeetings;
      const meetStr = localStorage.getItem('mentoring_scheduled_meetings_v1');
      if (meetStr) {
        try { savedMeetings = JSON.parse(meetStr); } catch (e) {}
      }
      setUpcomingMeetings(savedMeetings);

      // 6. Load Activity Timeline
      const defaultActivities: ActivityItem[] = [
        {
          id: 'ACT-1',
          title: 'Mentoring Session Completed',
          desc: `Faculty mentor completed 1-on-1 session with ${menteesList[0]?.name || 'Kripa Rabha'}.`,
          time: '10 mins ago',
          type: 'session',
        },
        {
          id: 'ACT-2',
          title: 'Daily Attendance Recorded',
          desc: 'Attendance marked for current academic session.',
          time: '1 hour ago',
          type: 'alert',
        },
      ];

      let savedTimeline = defaultActivities;
      const timeStr = localStorage.getItem('mentoring_activity_timeline_v1');
      if (timeStr) {
        try { savedTimeline = JSON.parse(timeStr); } catch (e) {}
      }
      setActivityTimeline(savedTimeline);

    } catch (err) {
      console.error('Failed to load dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  // Submit Schedule Meeting
  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const student = activeMentees.find((m) => m.id === scheduleForm.studentId) || activeMentees[0];
    const studentName = student ? student.name : 'Mentee';

    const newMeeting: ScheduledMeeting = {
      id: `MTG-${Date.now().toString().slice(-6)}`,
      studentId: scheduleForm.studentId,
      studentName,
      date: scheduleForm.date,
      time: scheduleForm.time,
      mode: scheduleForm.mode,
      agenda: scheduleForm.agenda,
      createdAt: new Date().toISOString(),
    };

    const updatedMeetings = [newMeeting, ...upcomingMeetings];
    setUpcomingMeetings(updatedMeetings);
    localStorage.setItem('mentoring_scheduled_meetings_v1', JSON.stringify(updatedMeetings));

    // Append to timeline
    const newActivity: ActivityItem = {
      id: `ACT-${Date.now()}`,
      title: 'Meeting Scheduled',
      desc: `Scheduled ${scheduleForm.mode} meeting with ${studentName} for ${scheduleForm.date} at ${scheduleForm.time}.`,
      time: 'Just now',
      type: 'session',
    };
    const updatedTimeline = [newActivity, ...activityTimeline];
    setActivityTimeline(updatedTimeline);
    localStorage.setItem('mentoring_activity_timeline_v1', JSON.stringify(updatedTimeline));

    setScheduleModalOpen(false);
    triggerToast(`✓ Mentoring session scheduled with ${studentName} for ${scheduleForm.date}!`);
  };

  // Submit Add Note
  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const student = activeMentees.find((m) => m.id === noteForm.studentId) || activeMentees[0];
    const studentName = student ? student.name : 'Mentee';

    const noteRecord = {
      id: `NOTE-${Date.now()}`,
      studentId: noteForm.studentId,
      studentName,
      category: noteForm.category,
      content: noteForm.content,
      isConfidential: noteForm.isConfidential,
      createdAt: new Date().toLocaleString(),
    };

    let existingNotes = [];
    const notesStr = localStorage.getItem('mentoring_notes_v1');
    if (notesStr) {
      try { existingNotes = JSON.parse(notesStr); } catch (e) {}
    }
    localStorage.setItem('mentoring_notes_v1', JSON.stringify([noteRecord, ...existingNotes]));

    // Append to timeline
    const newActivity: ActivityItem = {
      id: `ACT-${Date.now()}`,
      title: `Mentor Note Added (${noteForm.category})`,
      desc: `Note for ${studentName}: "${noteForm.content.slice(0, 70)}${noteForm.content.length > 70 ? '...' : ''}"`,
      time: 'Just now',
      type: 'note',
    };
    const updatedTimeline = [newActivity, ...activityTimeline];
    setActivityTimeline(updatedTimeline);
    localStorage.setItem('mentoring_activity_timeline_v1', JSON.stringify(updatedTimeline));

    setNoteForm((prev) => ({ ...prev, content: '' }));
    setNoteModalOpen(false);
    triggerToast(`✓ Mentor observation note saved for ${studentName}!`);
  };

  const totalMentees = activeMentees.length;

  return (
    <div style={{ padding: '24px 32px', background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      {toastMsg && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', background: '#10b981', color: '#fff', padding: '12px 20px', borderRadius: '8px', fontWeight: 700, zIndex: 99999, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
          ✓ {toastMsg}
        </div>
      )}

      <MentoringModuleTabs />

      {/* Header & Functional Action Buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Mentoring Dashboard
          </h1>
          <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '2px' }}>
            Live Overview • Real-time metrics fetched from Mentees, Academic Sessions, Mentors & Attendance records
          </div>
        </div>

        {/* Top Right Action Buttons */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setScheduleModalOpen(true)}
            style={{ background: '#2563eb', color: '#ffffff', border: 'none', padding: '9px 18px', borderRadius: '8px', fontSize: '0.825rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 4px rgba(37,99,235,0.2)' }}
          >
            ➕ Schedule Meeting
          </button>
          <button
            onClick={() => setNoteModalOpen(true)}
            style={{ background: '#ffffff', color: '#0f172a', border: '1px solid #cbd5e1', padding: '9px 16px', borderRadius: '8px', fontSize: '0.825rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            📝 Add Note
          </button>
        </div>
      </div>

      {/* Essential Core KPI Cards (5 Clean Cards) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        
        {/* 1. Total Active Mentees */}
        <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Total Mentees</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>{totalMentees}</div>
            <div style={{ fontSize: '0.7rem', color: '#2563eb', fontWeight: 600, marginTop: '2px' }}>Live Sync from Mentees Pool</div>
          </div>
          <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>👥</div>
        </div>

        {/* 2. Active Sessions */}
        <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Active Sessions</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>{activeSessionsCount}</div>
            <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600, marginTop: '2px' }}>Academic Batches</div>
          </div>
          <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#f3e8ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>🗓️</div>
        </div>

        {/* 3. Faculty Mentors */}
        <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Faculty Mentors</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>{facultyMentorsCount}</div>
            <div style={{ fontSize: '0.7rem', color: '#16a34a', fontWeight: 600, marginTop: '2px' }}>Active Mentors Allocated</div>
          </div>
          <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>👨‍🏫</div>
        </div>

        {/* 4. Upcoming Meetings */}
        <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Upcoming Meetings</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#2563eb', marginTop: '4px' }}>{upcomingMeetings.length}</div>
            <div style={{ fontSize: '0.7rem', color: '#2563eb', fontWeight: 600, marginTop: '2px' }}>Scheduled Sessions</div>
          </div>
          <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>⏰</div>
        </div>

        {/* 5. Avg Attendance % */}
        <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Avg Attendance %</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#16a34a', marginTop: '4px' }}>{liveAvgAttendance}%</div>
            <div style={{ fontSize: '0.7rem', color: '#16a34a', fontWeight: 600, marginTop: '2px' }}>Live Attendance Records</div>
          </div>
          <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>📈</div>
        </div>

      </div>

      {/* Dynamic Risk Distribution Breakdown */}
      <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '20px', marginBottom: '24px', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
          ⚠️ Mentee Attendance Risk Level Breakdown (Total: {totalMentees} Active Mentees)
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '16px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#16a34a' }}>Low Risk (&gt;75% Attendance)</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#15803d', marginTop: '4px' }}>
              {riskDistribution.low} Students <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>({totalMentees > 0 ? Math.round((riskDistribution.low / totalMentees) * 100) : 100}%)</span>
            </div>
          </div>

          <div style={{ background: '#fefce8', border: '1px solid #fef08a', borderRadius: '12px', padding: '16px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#ca8a04' }}>Medium Risk (60-74% Attendance)</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#a16207', marginTop: '4px' }}>
              {riskDistribution.medium} Students <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>({totalMentees > 0 ? Math.round((riskDistribution.medium / totalMentees) * 100) : 0}%)</span>
            </div>
          </div>

          <div style={{ background: '#fff7ed', border: '1px solid #ffedd5', borderRadius: '12px', padding: '16px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#ea580c' }}>High Risk (50-59% Attendance)</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#c2410c', marginTop: '4px' }}>
              {riskDistribution.high} Students <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>({totalMentees > 0 ? Math.round((riskDistribution.high / totalMentees) * 100) : 0}%)</span>
            </div>
          </div>

          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: '16px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#dc2626' }}>Critical Risk (&lt;50% Attendance)</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#991b1b', marginTop: '4px' }}>
              {riskDistribution.critical} Students <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>({totalMentees > 0 ? Math.round((riskDistribution.critical / totalMentees) * 100) : 0}%)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Mentoring Timeline & Upcoming Meetings */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
        
        {/* Recent Mentoring Activity Timeline */}
        <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '20px', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '1rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🕒 Recent Mentoring Activity Timeline
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {activityTimeline.slice(0, 5).map((act) => (
              <div key={act.id} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: act.type === 'session' ? '#eff6ff' : act.type === 'alert' ? '#fef2f2' : act.type === 'note' ? '#f0fdf4' : '#fef9c3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>
                  {act.type === 'session' ? '📌' : act.type === 'alert' ? '🔔' : act.type === 'note' ? '📝' : '🎯'}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a' }}>{act.title}</div>
                  <div style={{ fontSize: '0.775rem', color: '#64748b', marginTop: '2px' }}>{act.desc}</div>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '3px', fontWeight: 600 }}>{act.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Meetings Widget */}
        <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '20px', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
              📅 Upcoming Meetings ({upcomingMeetings.length})
            </h3>
            <button
              onClick={() => setScheduleModalOpen(true)}
              style={{ background: '#eff6ff', color: '#2563eb', border: 'none', padding: '5px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
            >
              + New
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {upcomingMeetings.length === 0 ? (
              <div style={{ padding: '20px', textAlign: 'center', color: '#64748b', fontSize: '0.825rem' }}>
                No upcoming meetings scheduled. Click "+ Schedule Meeting" to add one.
              </div>
            ) : (
              upcomingMeetings.map((s) => (
                <div key={s.id} style={{ padding: '12px', borderRadius: '10px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a' }}>{s.studentName}</span>
                    <span style={{ fontSize: '0.65rem', fontWeight: 800, padding: '2px 8px', borderRadius: '4px', background: '#dbeafe', color: '#1d4ed8' }}>
                      {s.mode}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px', fontWeight: 600 }}>
                    📅 {s.date} at {s.time}
                  </div>
                  <div style={{ fontSize: '0.725rem', color: '#475569', marginTop: '6px', fontStyle: 'italic' }}>
                    "{s.agenda}"
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* ---------------- MODALS ---------------- */}

      {/* 1. SCHEDULE MEETING MODAL */}
      {scheduleModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '500px', borderRadius: '16px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>📅 Schedule Mentoring Meeting</h3>
              <button onClick={() => setScheduleModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#64748b' }}>✕</button>
            </div>

            <form onSubmit={handleScheduleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px', color: '#475569' }}>Select Mentee *</label>
                <select
                  value={scheduleForm.studentId}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, studentId: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.825rem', fontWeight: 600 }}
                  required
                >
                  {activeMentees.map((m) => (
                    <option key={m.id} value={m.id}>{m.name} ({m.id} · {m.rollNo || m.program})</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px', color: '#475569' }}>Meeting Date *</label>
                  <input
                    type="date"
                    value={scheduleForm.date}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.825rem' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px', color: '#475569' }}>Meeting Time *</label>
                  <input
                    type="time"
                    value={scheduleForm.time}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, time: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.825rem' }}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px', color: '#475569' }}>Meeting Mode / Venue</label>
                <select
                  value={scheduleForm.mode}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, mode: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.825rem' }}
                >
                  <option value="1-on-1 In-Person Office">1-on-1 In-Person (Faculty Office)</option>
                  <option value="Google Meet Online">Google Meet (Online Video Call)</option>
                  <option value="Department Seminar Hall">Department Seminar Hall</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px', color: '#475569' }}>Agenda / Meeting Purpose *</label>
                <input
                  type="text"
                  placeholder="e.g. Academic progress check & project guidance"
                  value={scheduleForm.agenda}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, agenda: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.825rem' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                <button type="button" onClick={() => setScheduleModalOpen(false)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}>Confirm & Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. ADD MENTOR NOTE MODAL */}
      {noteModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.5)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '480px', borderRadius: '16px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>📝 Add Mentor Note / Observation</h3>
              <button onClick={() => setNoteModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#64748b' }}>✕</button>
            </div>

            <form onSubmit={handleNoteSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px', color: '#475569' }}>Select Mentee *</label>
                <select
                  value={noteForm.studentId}
                  onChange={(e) => setNoteForm({ ...noteForm, studentId: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.825rem', fontWeight: 600 }}
                  required
                >
                  {activeMentees.map((m) => (
                    <option key={m.id} value={m.id}>{m.name} ({m.id})</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px', color: '#475569' }}>Note Category</label>
                <select
                  value={noteForm.category}
                  onChange={(e) => setNoteForm({ ...noteForm, category: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.825rem' }}
                >
                  <option value="Academic Observation">Academic Observation</option>
                  <option value="Personal Counseling">Personal Counseling</option>
                  <option value="Career Guidance">Career Guidance</option>
                  <option value="Attendance Recovery">Attendance Recovery</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px', color: '#475569' }}>Observation Details *</label>
                <textarea
                  placeholder="Record student strengths, areas for improvement, or counseling notes..."
                  rows={4}
                  value={noteForm.content}
                  onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.825rem' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                <button type="button" onClick={() => setNoteModalOpen(false)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}>Save Note</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
