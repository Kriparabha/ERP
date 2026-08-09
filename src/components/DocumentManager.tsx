'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface DocumentInfo {
  id: string;
  title: string;
  filename: string;
  file_url: string;
  uploaded_by: string;
  uploaded_at: string;
  file_size?: number;
  student_id?: string | null;
}

interface Props {
  studentId: string;
  isAdmin: boolean;
  isProfileCompleted?: boolean;
}

export default function DocumentManager({ studentId, isAdmin, isProfileCompleted }: Props) {
  const router = useRouter();
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/documents?studentId=${studentId}`);
      if (!res.ok) throw new Error('Failed to fetch documents');
      const data = await res.json();
      if (data.success) {
        setDocuments(data.documents);
      }
    } catch (err: any) {
      console.error(err);
      setError('Could not load documents.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [studentId]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      const nameLower = selectedFile.name.toLowerCase();
      const allowedExts = ['.pdf', '.jpg', '.jpeg', '.png', '.webp'];
      const isAllowed = allowedExts.some(ext => nameLower.endsWith(ext));

      if (!isAllowed) {
        setError('Only PDF, JPG, JPEG, PNG, and WEBP files are allowed.');
        setFile(null);
        return;
      }
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError('File size exceeds the maximum 5MB limit.');
        setFile(null);
        return;
      }
      setError(null);
      setFile(selectedFile);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim()) {
      setError('Please enter a document title and select a valid file (PDF/JPG/PNG max 5MB).');
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title.trim());
    formData.append('studentId', studentId);

    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload document');
      }

      setSuccess('Document uploaded successfully!');
      setTitle('');
      setFile(null);

      const fileInput = document.getElementById('doc-file-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      fetchDocuments();
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'An error occurred during document upload.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string, docTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${docTitle}"?`)) return;

    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`/api/documents?id=${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete document');
      }

      setSuccess(`"${docTitle}" deleted.`);
      fetchDocuments();
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'An error occurred during deletion.');
    }
  };

  const formatBytes = (bytes?: number) => {
    if (bytes === undefined || bytes === null) return 'Unknown size';
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {error && (
        <div style={{ padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', borderRadius: '10px', fontSize: '0.85rem' }}>
          ⚠️ {error}
        </div>
      )}
      {success && (
        <div style={{ padding: '12px 16px', background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#16a34a', borderRadius: '10px', fontSize: '0.85rem' }}>
          ✅ {success}
        </div>
      )}

      {/* Upload Form Box */}
      <form
        onSubmit={handleUpload}
        style={{
          background: '#f8fafc',
          border: '1px dashed #cbd5e1',
          padding: '24px',
          borderRadius: '16px',
        }}
      >
        <h4 style={{ margin: '0 0 16px 0', fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>📤</span> Upload New Document / Marksheet <span style={{ color: '#dc2626', fontSize: '0.8rem' }}>(Mandatory)</span>
        </h4>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
              Document Name / Type *
            </label>
            <select
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              disabled={uploading}
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.9rem', color: '#0f172a', background: '#ffffff' }}
            >
              <option value="">-- Select Document Category --</option>
              <option value="Class 10 Marksheet">Class 10 Marksheet</option>
              <option value="Class 12 Marksheet">Class 12 Marksheet</option>
              <option value="Graduation Marksheet / Degree">Graduation Marksheet / Degree</option>
              <option value="Identity Proof (Aadhaar / Voter / Passport)">Identity Proof (Aadhaar / Voter / Passport)</option>
              <option value="Caste / Category Certificate">Caste / Category Certificate</option>
              <option value="Other Certificate">Other Certificate</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
              Select File (PDF, JPG, JPEG, PNG, WEBP - Max 5MB) *
            </label>
            <input
              type="file"
              id="doc-file-input"
              accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*"
              onChange={handleFileChange}
              required
              disabled={uploading}
              style={{ width: '100%', padding: '8px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.85rem', background: '#ffffff' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
            Supported formats: PDF, JPG, JPEG, PNG, WEBP • Max File Size: <strong>5 MB</strong>
          </span>
          <button
            type="submit"
            disabled={uploading || !file || !title.trim()}
            style={{
              padding: '10px 20px',
              borderRadius: '10px',
              background: uploading || !file || !title.trim() ? '#cbd5e1' : '#2563eb',
              color: '#ffffff',
              border: 'none',
              fontWeight: 700,
              fontSize: '0.875rem',
              cursor: uploading || !file || !title.trim() ? 'not-allowed' : 'pointer',
            }}
          >
            {uploading ? 'Uploading File...' : 'Upload Document'}
          </button>
        </div>
      </form>

      {/* Uploaded Documents List Table */}
      {loading ? (
        <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
          Loading uploaded documents...
        </div>
      ) : documents.length === 0 ? (
        <div style={{ padding: '24px', textAlign: 'center', background: '#fff7ed', border: '1px dashed #fdba74', borderRadius: '12px', color: '#c2410c', fontSize: '0.85rem' }}>
          ⚠️ No documents uploaded yet. Document upload is <strong>mandatory</strong> to process your admission application.
        </div>
      ) : (
        <div style={{ border: '1px solid #e2e8f0', borderRadius: '14px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <th style={{ padding: '12px 16px' }}>Document</th>
                <th style={{ padding: '12px 16px' }}>File Size</th>
                <th style={{ padding: '12px 16px' }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 700, color: '#0f172a' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '1.2rem' }}>
                        {doc.filename.toLowerCase().endsWith('.pdf') ? '📄' : '🖼️'}
                      </span>
                      <div>
                        <div>{doc.title}</div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 400, color: '#64748b' }}>{doc.filename}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#64748b' }}>
                    {formatBytes(doc.file_size)}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ display: 'inline-flex', padding: '4px 10px', borderRadius: '12px', background: '#dcfce7', color: '#16a34a', fontWeight: 700, fontSize: '0.75rem' }}>
                      Available
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                      <a
                        href={doc.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          padding: '6px 12px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          background: '#ffffff',
                          color: '#334155',
                          textDecoration: 'none',
                          fontWeight: 600,
                          fontSize: '0.775rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        👁 View
                      </a>
                      <a
                        href={doc.file_url}
                        download={doc.filename}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '8px',
                          background: '#2563eb',
                          color: '#ffffff',
                          textDecoration: 'none',
                          fontWeight: 600,
                          fontSize: '0.775rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        📥 Download
                      </a>
                      {isAdmin && (
                        <button
                          onClick={() => handleDelete(doc.id, doc.title)}
                          style={{
                            padding: '6px 10px',
                            borderRadius: '8px',
                            background: '#fef2f2',
                            border: '1px solid #fecaca',
                            color: '#dc2626',
                            fontWeight: 600,
                            fontSize: '0.775rem',
                            cursor: 'pointer',
                          }}
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
