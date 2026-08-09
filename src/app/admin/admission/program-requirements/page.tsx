'use client';

export default function ProgramRequirementsPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '4px' }}>Program Requirements</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Configure admission criteria, required documents, and eligibility thresholds by program.</p>
      </div>

      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
        <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '16px' }}>⚙️</span>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '8px' }}>Eligibility & Criteria Setup</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto' }}>
          Define documents checklist and cut-off scores required for enrollment. This settings board is currently blank.
        </p>
      </div>
    </div>
  );
}
