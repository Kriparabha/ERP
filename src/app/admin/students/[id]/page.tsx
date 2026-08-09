import { getStudentById } from '@/lib/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PrintButton from '@/components/PrintButton';
import FeeProgress from '@/components/FeeProgress';

interface Props {
  params: Promise<{ id: string }>;
}

export const revalidate = 0;

export default async function AdminStudentProfile({ params }: Props) {
  const { id } = await params;
  const student = await getStudentById(id);

  if (!student) {
    notFound();
  }

  // Format creation date
  const enrollDate = student.created_at
    ? new Date(student.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'N/A';

  return (
    <div className="profile-detail-page">
      <header
        className="page-header"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          marginBottom: '30px',
        }}
      >
        <div>
          <Link
            href="/admin/students"
            className="back-link"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.9rem',
              color: 'var(--text-muted)',
              marginBottom: '12px',
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              style={{ width: '14px', height: '14px' }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            <span>Back to Directory</span>
          </Link>
          <h1>Student Profile</h1>
          <p className="subtitle">Detailed academic credentials and print layout for {student.name}.</p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <Link
            href={`/student?id=${student.id}`}
            className="btn btn-secondary"
            style={{
              padding: '10px 18px',
              fontSize: '0.9rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>👁️ View Student Portal</span>
          </Link>
          <PrintButton />
        </div>
      </header>

      {/* Main Grid: Card & Metadata */}
      <div className="profile-grid">
        {/* Left Column: ID Card (printable-area) */}
        <div className="id-card-section">
          <div className="id-card-wrapper printable-area">
            <div className="id-card">
              <div className="id-card-inner">
                <div className="id-card-header">
                  <h2>University Academy</h2>
                  <p>Student Identity Card</p>
                </div>

                <div className="id-card-avatar-container">
                  {student.photo_url ? (
                    <img src={student.photo_url} alt={student.name} className="id-card-avatar" />
                  ) : (
                    <div className="id-card-avatar-fallback">
                      <span style={{ fontSize: '3rem' }}>👤</span>
                    </div>
                  )}
                </div>

                <div className="id-card-info">
                  <div className="id-card-name">{student.name}</div>
                  <div className="id-card-program">{student.program}</div>
                </div>

                <div className="id-card-fields">
                  <div>
                    <div className="id-card-field-label">Student ID</div>
                    <div
                      className="id-card-field-value"
                      style={{ fontWeight: '700', color: 'var(--primary)' }}
                    >
                      {student.id}
                    </div>
                  </div>
                  <div>
                    <div className="id-card-field-label">Issued</div>
                    <div className="id-card-field-value">{enrollDate}</div>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <div className="id-card-field-label">Contact No</div>
                    <div className="id-card-field-value">{student.contact_number}</div>
                  </div>
                </div>

                <div className="id-card-footer">
                  <span>SYSTEM VALIDATED</span>
                  <span>•</span>
                  <span>SECURE ACCESS</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Full Details */}
        <div
          className="details-section glass-panel"
          style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '24px' }}
        >
          <h2>Registration Details</h2>

          <div className="detail-item">
            <label className="id-card-field-label" style={{ fontSize: '0.75rem' }}>
              Full Name
            </label>
            <div style={{ fontSize: '1.2rem', fontWeight: '600', marginTop: '4px' }}>{student.name}</div>
          </div>

          <div className="detail-item-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="detail-item">
              <label className="id-card-field-label" style={{ fontSize: '0.75rem' }}>
                Student ID
              </label>
              <div style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--primary)', marginTop: '4px' }}>
                {student.id}
              </div>
            </div>
            <div className="detail-item">
              <label className="id-card-field-label" style={{ fontSize: '0.75rem' }}>
                Academic Program
              </label>
              <div style={{ fontSize: '1rem', fontWeight: '600', marginTop: '4px' }}>{student.program}</div>
            </div>
          </div>

          <div className="detail-item-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="detail-item">
              <label className="id-card-field-label" style={{ fontSize: '0.75rem' }}>
                Email Address
              </label>
              <div style={{ fontSize: '1rem', fontWeight: '500', marginTop: '4px', wordBreak: 'break-all' }}>
                {student.email}
              </div>
            </div>
            <div className="detail-item">
              <label className="id-card-field-label" style={{ fontSize: '0.75rem' }}>
                Contact Number
              </label>
              <div style={{ fontSize: '1rem', fontWeight: '500', marginTop: '4px' }}>
                {student.contact_number}
              </div>
            </div>
          </div>

          <div className="detail-item">
            <label className="id-card-field-label" style={{ fontSize: '0.75rem' }}>
              Residential Address
            </label>
            <div
              style={{
                fontSize: '1rem',
                fontWeight: '400',
                color: 'var(--text-muted)',
                marginTop: '4px',
                lineHeight: '1.5',
              }}
            >
              {student.address}
            </div>
          </div>

          <div className="detail-item">
            <label className="id-card-field-label" style={{ fontSize: '0.75rem' }}>
              Enrolled On
            </label>
            <div style={{ fontSize: '1rem', fontWeight: '500', marginTop: '4px' }}>{enrollDate}</div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '30px' }}>
        <FeeProgress
          studentId={student.id}
          studentProgram={student.program}
          initialFees={{
            fee_application: student.fee_application || false,
            fee_admission: student.fee_admission || false,
            fee_sem1: student.fee_sem1 || false,
            fee_sem2: student.fee_sem2 || false,
            fee_sem3: student.fee_sem3 || false,
            fee_sem4: student.fee_sem4 || false,
            fee_sem5: student.fee_sem5 || false,
            fee_sem6: student.fee_sem6 || false,
            fee_sem7: student.fee_sem7 || false,
            fee_sem8: student.fee_sem8 || false,
          }}
          isAdmin={true}
        />
      </div>
    </div>
  );
}
