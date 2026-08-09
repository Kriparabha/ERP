'use client';

import { useEffect, useState } from 'react';
import AdminFeesTabs from '@/components/AdminFeesTabs';

interface BatchFee {
  id: string;
  course_id: string;
  batch_id: string;
  term: string;
  fee_name: string;
  amount: number;
  due_date: string;
  status: string;
}

interface Course {
  id: string;
  name: string;
}

interface Batch {
  id: string;
  name: string;
}

export default function FeesConfigurationPage() {
  const [fees, setFees] = useState<BatchFee[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Inner Tabs
  const [innerTab, setInnerTab] = useState<'batch-fees' | 'manage-fee-names'>('batch-fees');

  // Filters
  const [programFilter, setProgramFilter] = useState('all');
  const [batchFilter, setBatchFilter] = useState('all');
  const [feeNameFilter, setFeeNameFilter] = useState('all');

  // Modal Control
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [form, setForm] = useState({
    course_id: '',
    batch_id: '',
    term: '1st Semester',
    fee_name: '',
    amount: '',
    due_date: '',
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [feesRes, coursesRes, batchesRes] = await Promise.all([
        fetch('/api/batch-fees').then((res) => res.json()),
        fetch('/api/courses').then((res) => res.json()),
        fetch('/api/batches').then((res) => res.json()),
      ]);

      if (feesRes.success) setFees(feesRes.fees || []);
      if (coursesRes.success) setCourses(coursesRes.courses || []);
      if (batchesRes.success) setBatches(batchesRes.batches || []);
    } catch (err) {
      console.error('Failed to load batch configuration data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeactivate = async (id: string) => {
    if (!confirm('Are you sure you want to deactivate/delete this semester fee config?')) return;
    try {
      const res = await fetch(`/api/batch-fees/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setFees((prev) => prev.filter((f) => f.id !== id));
      } else {
        alert(data.error || 'Failed to delete fee config');
      }
    } catch (err) {
      console.error('Delete fee configuration error:', err);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.course_id || !form.batch_id || !form.term || !form.fee_name || !form.amount || !form.due_date) {
      setError('Please fill in all configuration fields.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const parsedAmount = parseFloat(form.amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        throw new Error('Please enter a valid positive number for amount.');
      }

      // format due date to DD/MM/YYYY if entered in YYYY-MM-DD
      let formattedDate = form.due_date;
      if (form.due_date.includes('-')) {
        const [yyyy, mm, dd] = form.due_date.split('-');
        formattedDate = `${dd}/${mm}/${yyyy}`;
      }

      const res = await fetch('/api/batch-fees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course_id: form.course_id,
          batch_id: form.batch_id,
          term: form.term,
          fee_name: form.fee_name,
          amount: parsedAmount,
          due_date: formattedDate,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save configuration.');

      setFees((prev) => [...prev, data.fee]);
      setShowAddModal(false);
      // Reset form
      setForm({
        course_id: '',
        batch_id: '',
        term: '1st Semester',
        fee_name: '',
        amount: '',
        due_date: '',
      });
    } catch (err: any) {
      setError(err.message || 'Error occurred while saving configurations.');
    } finally {
      setSaving(false);
    }
  };

  // Filter dynamic lists
  const filteredFees = fees.filter((fee) => {
    const matchesProgram = programFilter === 'all' || fee.course_id === programFilter;
    const matchesBatch = batchFilter === 'all' || fee.batch_id === batchFilter;
    const matchesFeeName = feeNameFilter === 'all' || fee.fee_name === feeNameFilter;
    return matchesProgram && matchesBatch && matchesFeeName;
  });

  const getCourseName = (courseId: string) => {
    const found = courses.find((c) => c.id === courseId);
    return found ? found.name : courseId;
  };

  const getBatchName = (batchId: string) => {
    const found = batches.find((b) => b.id === batchId);
    return found ? found.name : batchId;
  };

  // Unique list of fee names for filter
  const uniqueFeeNames = Array.from(new Set(fees.map((f) => f.fee_name)));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Main Tab Navigation */}
      <AdminFeesTabs />

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Fees Configuration</h1>
        </div>
      </div>

      {/* Inner Tabs & Actions Row */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        
        {/* Inner Tabs buttons */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '12px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', gap: '20px' }}>
            <button
              onClick={() => setInnerTab('batch-fees')}
              style={{
                background: 'none',
                border: 'none',
                color: innerTab === 'batch-fees' ? 'var(--primary)' : 'var(--text-muted)',
                fontWeight: innerTab === 'batch-fees' ? '600' : '400',
                fontSize: '0.9rem',
                borderBottom: innerTab === 'batch-fees' ? '2px solid var(--primary)' : '2px solid transparent',
                paddingBottom: '8px',
                cursor: 'pointer'
              }}
            >
              💵 Batch fees
            </button>
            <button
              onClick={() => setInnerTab('manage-fee-names')}
              style={{
                background: 'none',
                border: 'none',
                color: innerTab === 'manage-fee-names' ? 'var(--primary)' : 'var(--text-muted)',
                fontWeight: innerTab === 'manage-fee-names' ? '600' : '400',
                fontSize: '0.9rem',
                borderBottom: innerTab === 'manage-fee-names' ? '2px solid var(--primary)' : '2px solid transparent',
                paddingBottom: '8px',
                cursor: 'pointer'
              }}
            >
              ⚙️ Manage fee names
            </button>
          </div>
        </div>

        {innerTab === 'manage-fee-names' ? (
          <div style={{ padding: '20px 0', color: 'var(--text-muted)' }}>
            <h3>Manage Fee Names</h3>
            <p style={{ marginTop: '8px', fontSize: '0.9rem' }}>Configure customized fee ledger definitions, categories, and tax variables.</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
              <div className="glass-panel" style={{ padding: '16px' }}>
                <h4>Standard Academic Fee Definitions</h4>
                <ul style={{ paddingLeft: '20px', marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                  <li>Tuition Fee</li>
                  <li>Lab Fee</li>
                  <li>Library Fee</li>
                  <li>Admission Fee</li>
                  <li>Application Fee</li>
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Action Overview Button */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <button className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.8rem' }}>
                📊 Program fee overview
              </button>
            </div>

            {/* Filters Row */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', marginBottom: '20px' }}>
              {/* Program filter */}
              <div className="form-group" style={{ flex: '1 1 200px', margin: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Program</label>
                <select
                  className="input-control select-control"
                  value={programFilter}
                  onChange={(e) => setProgramFilter(e.target.value)}
                  style={{ padding: '10px 12px', fontSize: '0.85rem' }}
                >
                  <option value="all">All programs</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Batch filter */}
              <div className="form-group" style={{ flex: '1 1 200px', margin: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Batch</label>
                <select
                  className="input-control select-control"
                  value={batchFilter}
                  onChange={(e) => setBatchFilter(e.target.value)}
                  style={{ padding: '10px 12px', fontSize: '0.85rem' }}
                >
                  <option value="all">All batches</option>
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              {/* Fee Name filter */}
              <div className="form-group" style={{ flex: '1 1 200px', margin: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Fee name</label>
                <select
                  className="input-control select-control"
                  value={feeNameFilter}
                  onChange={(e) => setFeeNameFilter(e.target.value)}
                  style={{ padding: '10px 12px', fontSize: '0.85rem' }}
                >
                  <option value="all">All fee names</option>
                  {uniqueFeeNames.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>

              {/* Add fee button */}
              <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'flex-end' }}>
                <button onClick={() => setShowAddModal(true)} className="btn btn-primary" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>
                  ➕ Add fee
                </button>
              </div>
            </div>

            {/* Config Data Table */}
            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
                <div className="spinner" />
              </div>
            ) : filteredFees.length === 0 ? (
              <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
                <p>No configuration records match the search filters.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="glass-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Program</th>
                      <th>Batch</th>
                      <th>Sub #</th>
                      <th>Term</th>
                      <th>Fee Name</th>
                      <th>Amount</th>
                      <th>Due Date</th>
                      <th style={{ textAlign: 'center' }}>Verification</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredFees.map((fee, index) => (
                      <tr key={fee.id}>
                        <td>{index + 1}</td>
                        <td style={{ fontWeight: '500' }}>{getCourseName(fee.course_id)}</td>
                        <td>{getBatchName(fee.batch_id)}</td>
                        <td>{fee.term.match(/\d+/) ? fee.term.match(/\d+/)![0] : '1'}</td>
                        <td>{fee.term}</td>
                        <td style={{ color: 'var(--primary)' }}>{fee.fee_name}</td>
                        <td style={{ fontWeight: '600' }}>₹ {fee.amount.toLocaleString()}</td>
                        <td>{fee.due_date}</td>
                        <td style={{ textAlign: 'center' }}>
                          <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>✓</span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            onClick={() => handleDeactivate(fee.id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--danger)',
                              cursor: 'pointer',
                              fontSize: '0.85rem',
                            }}
                          >
                            Deactivate 📋
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add Fee Configuration Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-card glass-panel" style={{ maxWidth: '500px', width: '100%', gap: '20px' }}>
            <div className="modal-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: 0 }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>➕ Add Semester Fee Configuration</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: 'var(--text-muted)' }}
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="error-message" style={{ margin: 0, padding: '8px 12px' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* Program Dropdown */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Program *</label>
                <select
                  className="input-control select-control"
                  value={form.course_id}
                  onChange={(e) => setForm((prev) => ({ ...prev, course_id: e.target.value }))}
                  required
                >
                  <option value="">Select program...</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Batch Dropdown */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Batch *</label>
                <select
                  className="input-control select-control"
                  value={form.batch_id}
                  onChange={(e) => setForm((prev) => ({ ...prev, batch_id: e.target.value }))}
                  required
                >
                  <option value="">Select batch...</option>
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              {/* Term/Semester Dropdown */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Term *</label>
                <select
                  className="input-control select-control"
                  value={form.term}
                  onChange={(e) => setForm((prev) => ({ ...prev, term: e.target.value }))}
                  required
                >
                  <option value="1st Semester">1st Semester</option>
                  <option value="2nd Semester">2nd Semester</option>
                  <option value="3rd Semester">3rd Semester</option>
                  <option value="4th Semester">4th Semester</option>
                  <option value="5th Semester">5th Semester</option>
                  <option value="6th Semester">6th Semester</option>
                  <option value="7th Semester">7th Semester</option>
                  <option value="8th Semester">8th Semester</option>
                </select>
              </div>

              {/* Fee Name Input */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Fee Name *</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="e.g. 3rd Semester Fee"
                  value={form.fee_name}
                  onChange={(e) => setForm((prev) => ({ ...prev, fee_name: e.target.value }))}
                  required
                />
              </div>

              {/* Amount Input */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Amount (₹) *</label>
                <input
                  type="number"
                  className="input-control"
                  placeholder="e.g. 57500"
                  value={form.amount}
                  onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
                  required
                />
              </div>

              {/* Due Date Picker */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Due Date *</label>
                <input
                  type="date"
                  className="input-control"
                  value={form.due_date}
                  onChange={(e) => setForm((prev) => ({ ...prev, due_date: e.target.value }))}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAddModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Add Config'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
