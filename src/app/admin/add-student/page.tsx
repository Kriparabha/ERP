'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AddStudentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [programs, setPrograms] = useState<string[]>([
    'Computer Science & Engineering',
    'Business Administration',
    'Mechanical Engineering',
    'Electrical & Electronics Engineering',
    'Information Technology',
    'Biomedical Science',
    'Fine Arts',
    'Data Science & Analytics',
  ]);

  const [formData, setFormData] = useState({
    id: '',
    name: '',
    email: '',
    contact_number: '',
    address: '',
    program: 'Computer Science & Engineering',
    password: '',
  });

  useEffect(() => {
    fetch('/api/courses')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.courses) && data.courses.length > 0) {
          const list = data.courses.map((c: any) => c.name);
          setPrograms(list);
          setFormData(prev => ({ ...prev, program: list[0] }));
        }
      })
      .catch(err => console.error('Failed to load courses dynamically:', err));
  }, []);

  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    const uploadData = new FormData();
    uploadData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: uploadData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload photo');
      }
      setPhotoUrl(data.url);
    } catch (err: any) {
      setError(err.message || 'Failed to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          photo_url: photoUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to register student');
      }

      setSuccess(`Student "${formData.name}" registered successfully! Redirecting...`);
      setTimeout(() => {
        router.push('/admin/students');
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Error occurred while saving student details.');
      setLoading(false);
    }
  };

  return (
    <div className="add-student-container">
      <header className="page-header">
        <h1>Register New Student</h1>
        <p className="subtitle">Fill out the student's personal, academic details, and upload their photo.</p>
      </header>

      <form onSubmit={handleSubmit} className="add-student-form glass-panel">
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <div className="form-sections">
          {/* Left Column: Form Details */}
          <div className="form-details">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Student ID (Required)</label>
                <input
                  type="text"
                  name="id"
                  className="input-control"
                  placeholder="e.g. STU-2026-001"
                  value={formData.id}
                  onChange={handleInputChange}
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Full Name (Required)</label>
                <input
                  type="text"
                  name="name"
                  className="input-control"
                  placeholder="e.g. John Doe"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Email Address (Required)</label>
                <input
                  type="email"
                  name="email"
                  className="input-control"
                  placeholder="e.g. john.doe@university.edu"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Contact Number (Required)</label>
                <input
                  type="text"
                  name="contact_number"
                  className="input-control"
                  placeholder="e.g. +1234567890"
                  value={formData.contact_number}
                  onChange={handleInputChange}
                  required
                  disabled={loading}
                />
                <small className="help-text">This will serve as the student's default portal password.</small>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Academic Program</label>
                <select
                  name="program"
                  className="input-control"
                  value={formData.program}
                  onChange={handleInputChange}
                  disabled={loading}
                >
                  {programs.map((prog) => (
                    <option key={prog} value={prog}>
                      {prog}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Custom Password (Optional)</label>
                <input
                  type="password"
                  name="password"
                  className="input-control"
                  placeholder="Leave blank to use Contact Number"
                  value={formData.password}
                  onChange={handleInputChange}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Physical Address (Required)</label>
              <textarea
                name="address"
                className="input-control textarea-control"
                placeholder="Enter complete physical address..."
                rows={3}
                value={formData.address}
                onChange={handleInputChange}
                required
                disabled={loading}
              />
            </div>
          </div>

          {/* Right Column: Photo Upload */}
          <div className="form-photo-upload">
            <label className="form-label" style={{ marginBottom: '12px', display: 'block', textAlign: 'center' }}>
              Student Profile Photo
            </label>
            <div className="dropzone-container" style={{ width: '100%', minHeight: '220px' }}>
              {photoUrl ? (
                <>
                  <img src={photoUrl} alt="Preview" className="dropzone-preview" />
                  <p style={{ fontSize: '0.8rem', color: 'var(--success)', marginTop: '8px' }}>
                    Photo uploaded successfully!
                  </p>
                  <label htmlFor="file-input" className="btn btn-secondary btn-sm" style={{ marginTop: '10px' }}>
                    Change Photo
                  </label>
                </>
              ) : (
                <>
                  <div className="upload-placeholder-icon">📷</div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '80%' }}>
                    JPEG, PNG, or WebP (Max 5MB)
                  </p>
                  <label htmlFor="file-input" className="btn btn-secondary btn-sm" style={{ marginTop: '10px' }}>
                    {uploading ? 'Uploading...' : 'Upload Image'}
                  </label>
                </>
              )}
              <input
                id="file-input"
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
                disabled={uploading || loading}
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => router.push('/admin/students')}
            disabled={loading}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading || uploading}>
            {loading ? (
              <>
                <div className="spinner" style={{ width: '18px', height: '18px', marginRight: '8px' }} />
                <span>Registering student...</span>
              </>
            ) : (
              <span>Register Student</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
