'use client';

import { useState, useEffect } from 'react';
import MentoringModuleTabs from '@/components/MentoringModuleTabs';

export interface MentoringDoc {
  id: string;
  title: string;
  category: 'Academic SOPs' | 'Academic Reports' | 'Behavioral Logs' | 'Action Plans' | 'Meeting Forms';
  filename: string;
  fileSize: string;
  uploadDate: string;
  uploadedBy: string;
  description: string;
  fileType: 'PDF' | 'EXCEL' | 'WORD' | 'IMAGE';
  fileDataUrl?: string;
  contentSummary?: string;
}

const STORAGE_DOCS_KEY = 'mentoring_documents_v1';

// Initial Ready-Made Documents for all types
const READY_MADE_DOCS: MentoringDoc[] = [
  // Academic SOPs
  {
    id: 'DOC-101',
    title: 'University Mentorship Policy & Handbook 2026',
    category: 'Academic SOPs',
    filename: 'Mentoring_Policy_Handbook_2026.pdf',
    fileSize: '2.4 MB',
    uploadDate: '2026-08-01',
    uploadedBy: 'Dean of Student Affairs',
    description: 'Official Standard Operating Procedures (SOP), role definitions, meeting frequencies, and mentor duties.',
    fileType: 'PDF',
    contentSummary: 'SECTION 1: Scope of Mentorship. Every undergraduate student is assigned a dedicated faculty mentor upon admission. Mentors must conduct a minimum of 3 meetings per semester...',
  },
  {
    id: 'DOC-102',
    title: 'Academic Code & Student Regulations SOP',
    category: 'Academic SOPs',
    filename: 'Academic_Integrity_Code_SOP.pdf',
    fileSize: '1.6 MB',
    uploadDate: '2026-07-25',
    uploadedBy: 'Academic Registrar',
    description: 'SOP governing student attendance thresholds, exam eligibility, and grievance mechanisms.',
    fileType: 'PDF',
    contentSummary: 'ATTENDANCE REQUIREMENT: 75% mandatory attendance required for end-semester examinations. Below 60% triggers mandatory guardian consultation...',
  },

  // Academic Reports
  {
    id: 'DOC-201',
    title: 'Semester 6 Mentee Performance Matrix',
    category: 'Academic Reports',
    filename: 'Semester_6_Mentee_Performance_Matrix.xlsx',
    fileSize: '950 KB',
    uploadDate: '2026-08-03',
    uploadedBy: 'ERP Academic Analytics',
    description: 'Comprehensive Excel datasheet mapping student CGPA, SGPA, attendance percentage, and backlog status.',
    fileType: 'EXCEL',
    contentSummary: 'Columns: Student_ID, Roll_No, Name, Department, SGPA_Sem5, CGPA, Attendance_Pct, Backlog_Count, Mentor_Assigned.',
  },
  {
    id: 'DOC-202',
    title: 'Backlog Risk Assessment & Academic Remediation Report',
    category: 'Academic Reports',
    filename: 'Backlog_Risk_Assessment_Summary.pdf',
    fileSize: '1.2 MB',
    uploadDate: '2026-07-30',
    uploadedBy: 'Dr. Anupam Sharma',
    description: 'Detailed risk analysis highlighting students with multiple backlogs requiring remedial classes.',
    fileType: 'PDF',
    contentSummary: 'CRITICAL AUDIT: 9 students identified with >= 2 backlogs. Recommended remedial coaching starting August 15th...',
  },

  // Behavioral Logs
  {
    id: 'DOC-301',
    title: 'Disciplinary & Behavioral Audit Form Template',
    category: 'Behavioral Logs',
    filename: 'Disciplinary_Observation_Template.docx',
    fileSize: '420 KB',
    uploadDate: '2026-08-02',
    uploadedBy: 'Discipline Committee',
    description: 'Official template for logging behavioral observations, classroom attendance anomalies, and conduct notes.',
    fileType: 'WORD',
    contentSummary: 'FORM FIELDS: Student ID, Incident Date, Nature of Behavioral Violation, Mentor Remarks, Recommended Action, Guardian Contacted (Yes/No).',
  },
  {
    id: 'DOC-302',
    title: 'Student Counseling & Conduct Incident Record',
    category: 'Behavioral Logs',
    filename: 'Student_Counseling_Incident_Record.pdf',
    fileSize: '680 KB',
    uploadDate: '2026-07-28',
    uploadedBy: 'University Counselor',
    description: 'Confidential psychological counseling logs and stress management feedback forms.',
    fileType: 'PDF',
    contentSummary: 'CONFIDENTIAL: Summary of monthly student wellness sessions, exam stress management workshops, and peer guidance notes...',
  },

  // Action Plans
  {
    id: 'DOC-401',
    title: 'Mentee Academic Recovery Action Plan Template',
    category: 'Action Plans',
    filename: 'Mentee_Academic_Recovery_Plan_Template.docx',
    fileSize: '510 KB',
    uploadDate: '2026-08-04',
    uploadedBy: 'Prof. Sunita Das',
    description: 'Fillable goal-setting document for students on academic probation or low attendance.',
    fileType: 'WORD',
    contentSummary: 'GOAL SETTING: Milestone 1: Daily attendance verification. Milestone 2: Weekly quiz submission. Target CGPA improvement: +0.5.',
  },
  {
    id: 'DOC-402',
    title: 'Attendance Improvement Commitment Contract',
    category: 'Action Plans',
    filename: 'Attendance_Improvement_Commitment_Contract.pdf',
    fileSize: '340 KB',
    uploadDate: '2026-08-05',
    uploadedBy: 'Academic Registrar',
    description: 'Formal contract signed by mentee and guardian committing to 80%+ attendance before mid-terms.',
    fileType: 'PDF',
    contentSummary: 'UNDERTAKING: I hereby agree to maintain a minimum of 80% attendance in all theory and practical lab sessions for the remaining semester...',
  },

  // Meeting Forms
  {
    id: 'DOC-501',
    title: 'Mentor-Mentee 1-on-1 Session Minutes Form',
    category: 'Meeting Forms',
    filename: 'Mentor_Student_1on1_Meeting_Minutes.pdf',
    fileSize: '280 KB',
    uploadDate: '2026-08-02',
    uploadedBy: 'Dr. Anupam Sharma',
    description: 'Standardized minutes template for recording 1-on-1 mentoring discussion points.',
    fileType: 'PDF',
    contentSummary: 'MEETING MINUTES: Date, Mentee Name, Academic Feedback, Personal Well-being, Action Items, Next Meeting Schedule.',
  },
  {
    id: 'DOC-502',
    title: 'Mentor Allocation & Department Consent Form',
    category: 'Meeting Forms',
    filename: 'Mentor_Allocation_Consent_Form.pdf',
    fileSize: '210 KB',
    uploadDate: '2026-07-20',
    uploadedBy: 'HOD Computer Science',
    description: 'Consent form for mentor transfer or specialized cohort allocation.',
    fileType: 'PDF',
    contentSummary: 'CONSENT: Departmental approval for re-assigning mentee to specialized faculty advisor.',
  },
];

export default function MentoringDocumentsPage() {
  const [documents, setDocuments] = useState<MentoringDoc[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modal States
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedDocPreview, setSelectedDocPreview] = useState<MentoringDoc | null>(null);

  // Upload Form State
  const [uploadForm, setUploadForm] = useState({
    title: '',
    category: 'Academic SOPs' as MentoringDoc['category'],
    description: '',
    uploadedBy: 'Faculty Mentor',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const loadDocuments = () => {
    try {
      const savedDocsStr = localStorage.getItem(STORAGE_DOCS_KEY);
      let customUploaded: MentoringDoc[] = [];
      if (savedDocsStr) {
        try { customUploaded = JSON.parse(savedDocsStr); } catch (e) {}
      }

      // Combine uploaded custom + ready-made docs
      const pool = [...customUploaded, ...READY_MADE_DOCS];
      const uniqueMap = new Map<string, MentoringDoc>();
      pool.forEach((doc) => {
        if (!uniqueMap.has(doc.id)) {
          uniqueMap.set(doc.id, doc);
        }
      });

      setDocuments(Array.from(uniqueMap.values()));
    } catch (err) {
      console.error('Failed to load documents:', err);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Upload Document Handler
  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.title.trim() || !selectedFile) {
      alert('Please enter document title and select a file.');
      return;
    }

    const fileExt = selectedFile.name.split('.').pop()?.toUpperCase() || 'PDF';
    let fileTypeCategory: MentoringDoc['fileType'] = 'PDF';
    if (['XLS', 'XLSX', 'CSV'].includes(fileExt)) fileTypeCategory = 'EXCEL';
    else if (['DOC', 'DOCX'].includes(fileExt)) fileTypeCategory = 'WORD';
    else if (['PNG', 'JPG', 'JPEG'].includes(fileExt)) fileTypeCategory = 'IMAGE';

    const fileSizeFormatted = (selectedFile.size / 1024).toFixed(0) + ' KB';

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;

      const newDoc: MentoringDoc = {
        id: `DOC-${Date.now()}`,
        title: uploadForm.title.trim(),
        category: uploadForm.category,
        filename: selectedFile.name,
        fileSize: fileSizeFormatted,
        uploadDate: new Date().toISOString().split('T')[0],
        uploadedBy: uploadForm.uploadedBy.trim() || 'Faculty Mentor',
        description: uploadForm.description.trim() || 'Uploaded mentoring document file.',
        fileType: fileTypeCategory,
        fileDataUrl: dataUrl,
        contentSummary: `Uploaded Document: ${selectedFile.name} (${fileSizeFormatted}). Category: ${uploadForm.category}. Description: ${uploadForm.description}`,
      };

      try {
        const savedDocsStr = localStorage.getItem(STORAGE_DOCS_KEY);
        const customUploaded: MentoringDoc[] = savedDocsStr ? JSON.parse(savedDocsStr) : [];
        customUploaded.unshift(newDoc);
        localStorage.setItem(STORAGE_DOCS_KEY, JSON.stringify(customUploaded));
      } catch (e) {}

      setDocuments((prev) => [newDoc, ...prev]);
      setUploadModalOpen(false);
      setSelectedFile(null);
      setUploadForm({ title: '', category: 'Academic SOPs', description: '', uploadedBy: 'Faculty Mentor' });
      triggerToast(`✓ Document "${newDoc.title}" uploaded & saved to repository!`);
    };

    reader.readAsDataURL(selectedFile);
  };

  // Delete Document Handler
  const handleDeleteDoc = (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete document "${title}"?`)) return;

    try {
      const savedDocsStr = localStorage.getItem(STORAGE_DOCS_KEY);
      if (savedDocsStr) {
        const customUploaded: MentoringDoc[] = JSON.parse(savedDocsStr);
        const filtered = customUploaded.filter((d) => d.id !== id);
        localStorage.setItem(STORAGE_DOCS_KEY, JSON.stringify(filtered));
      }
    } catch (e) {}

    setDocuments((prev) => prev.filter((d) => d.id !== id));
    triggerToast(`Document "${title}" removed.`);
  };

  // Generate Valid File Blob helper for ready-made PDF/EXCEL/WORD downloads
  const generateValidFileBlob = (doc: MentoringDoc) => {
    if (doc.fileDataUrl) return doc.fileDataUrl;

    const contentText = `UNIVERSITY ERP MENTORING MODULE - OFFICIAL DOCUMENT\nTitle: ${doc.title}\nCategory: ${doc.category}\nUploaded By: ${doc.uploadedBy} on ${doc.uploadDate}\n\nSummary:\n${doc.contentSummary || doc.description}`;

    if (doc.fileType === 'EXCEL' || doc.filename.endsWith('.xlsx') || doc.filename.endsWith('.csv')) {
      const csvContent = `"Document Title","Category","Filename","Uploaded By","Date","Description"\n"${doc.title}","${doc.category}","${doc.filename}","${doc.uploadedBy}","${doc.uploadDate}","${doc.description}"\n\nContent Summary:\n"${doc.contentSummary || doc.description}"`;
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      return URL.createObjectURL(blob);
    }

    if (doc.fileType === 'PDF' || doc.filename.endsWith('.pdf')) {
      const safeTitle = (doc.title || 'Document').replace(/[()\\]/g, '');
      const safeCat = (doc.category || 'Mentoring').replace(/[()\\]/g, '');
      const safeBy = (doc.uploadedBy || 'Faculty').replace(/[()\\]/g, '');
      const safeDesc = (doc.description || 'Description').replace(/[()\\]/g, '').slice(0, 100);

      const pdfData = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length 300 >>
stream
BT
/F1 14 Tf
50 730 Td
(UNIVERSITY ERP - MENTORING MODULE) Tj
/F1 12 Tf
0 -25 Td
(Document: ${safeTitle}) Tj
0 -20 Td
(Category: ${safeCat}) Tj
0 -20 Td
(Uploaded By: ${safeBy} on ${doc.uploadDate}) Tj
0 -30 Td
(Description: ${safeDesc}) Tj
ET
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000244 00000 n 
0000000590 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
660
%%EOF`;

      const blob = new Blob([pdfData], { type: 'application/pdf' });
      return URL.createObjectURL(blob);
    }

    const blob = new Blob([contentText], { type: 'text/plain;charset=utf-8;' });
    return URL.createObjectURL(blob);
  };

  // File Download Handler
  const handleDownloadDoc = (doc: MentoringDoc) => {
    const downloadUrl = generateValidFileBlob(doc);
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = doc.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    if (!doc.fileDataUrl) {
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 5000);
    }
    triggerToast(`Downloaded "${doc.filename}"!`);
  };

  // Filter Documents by Category and Search Term
  const filteredDocs = documents.filter((doc) => {
    const matchesCategory = selectedCategory === 'All' || doc.category === selectedCategory;
    const matchesSearch =
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categoryCounts = {
    All: documents.length,
    'Academic SOPs': documents.filter((d) => d.category === 'Academic SOPs').length,
    'Academic Reports': documents.filter((d) => d.category === 'Academic Reports').length,
    'Behavioral Logs': documents.filter((d) => d.category === 'Behavioral Logs').length,
    'Action Plans': documents.filter((d) => d.category === 'Action Plans').length,
    'Meeting Forms': documents.filter((d) => d.category === 'Meeting Forms').length,
  };

  const getDocTypeBadge = (type: MentoringDoc['fileType']) => {
    switch (type) {
      case 'PDF':
        return <span style={{ background: '#fee2e2', color: '#dc2626', padding: '2px 8px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: 800 }}>PDF</span>;
      case 'EXCEL':
        return <span style={{ background: '#dcfce7', color: '#16a34a', padding: '2px 8px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: 800 }}>XLSX</span>;
      case 'WORD':
        return <span style={{ background: '#dbeafe', color: '#1d4ed8', padding: '2px 8px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: 800 }}>DOCX</span>;
      default:
        return <span style={{ background: '#f1f5f9', color: '#64748b', padding: '2px 8px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: 800 }}>FILE</span>;
    }
  };

  return (
    <div style={{ padding: '24px 32px', background: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>
      {toastMsg && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', background: '#10b981', color: '#fff', padding: '12px 20px', borderRadius: '8px', fontWeight: 700, zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
          ✓ {toastMsg}
        </div>
      )}

      <MentoringModuleTabs />

      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Mentoring Documents Repository ({filteredDocs.length} Documents)
          </h1>
          <div style={{ fontSize: '0.825rem', color: '#64748b' }}>
            Ready-made templates, academic SOPs, progress reports, behavioral logs & action plan PDFs
          </div>
        </div>

        <button
          onClick={() => setUploadModalOpen(true)}
          style={{ background: '#2563eb', color: '#ffffff', border: 'none', padding: '9px 18px', borderRadius: '8px', fontSize: '0.825rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          📤 Upload New Document
        </button>
      </div>

      {/* Category Pills & Search Controls */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', marginBottom: '20px' }}>
        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
          {Object.entries(categoryCounts).map(([cat, count]) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '20px',
                  fontSize: '0.775rem',
                  fontWeight: 700,
                  border: isActive ? '1px solid #2563eb' : '1px solid #cbd5e1',
                  background: isActive ? '#eff6ff' : '#ffffff',
                  color: isActive ? '#2563eb' : '#475569',
                  cursor: 'pointer',
                }}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: '12px', top: '9px', color: '#94a3b8' }}>🔍</span>
          <input
            type="text"
            placeholder="Search document title, filename, or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.825rem', outline: 'none' }}
          />
        </div>
      </div>

      {/* Document Grid Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
        {filteredDocs.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
            No documents found matching category "{selectedCategory}".
          </div>
        ) : (
          filteredDocs.map((doc) => (
            <div
              key={doc.id}
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '14px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 800, background: '#eff6ff', color: '#2563eb', padding: '3px 9px', borderRadius: '10px' }}>
                    {doc.category}
                  </span>
                  {getDocTypeBadge(doc.fileType)}
                </div>

                <h3 style={{ margin: '0 0 6px 0', fontSize: '0.975rem', fontWeight: 800, color: '#0f172a', lineHeight: '1.3' }}>
                  {doc.title}
                </h3>

                <div style={{ fontSize: '0.775rem', color: '#64748b', marginBottom: '8px', lineHeight: '1.4' }}>
                  {doc.description}
                </div>

                <div style={{ fontSize: '0.725rem', color: '#94a3b8', borderTop: '1px solid #f1f5f9', paddingTop: '8px' }}>
                  📄 <strong>{doc.filename}</strong> ({doc.fileSize}) • By {doc.uploadedBy} on {doc.uploadDate}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                <button
                  onClick={() => setSelectedDocPreview(doc)}
                  style={{ flex: 1, padding: '7px', background: '#f8fafc', border: '1px solid #cbd5e1', color: '#0f172a', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  👁️ Preview
                </button>

                <button
                  onClick={() => handleDownloadDoc(doc)}
                  style={{ flex: 1, padding: '7px', background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  ⬇️ Download
                </button>

                <button
                  onClick={() => handleDeleteDoc(doc.id, doc.title)}
                  title="Delete Document"
                  style={{ padding: '7px 10px', background: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* UPLOAD NEW DOCUMENT MODAL */}
      {uploadModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '500px', borderRadius: '16px', padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                📤 Upload New Mentoring Document
              </h3>
              <button onClick={() => setUploadModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleUploadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Document Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Student Academic Recovery Plan 2026"
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Category *</label>
                  <select
                    value={uploadForm.category}
                    onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value as MentoringDoc['category'] })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  >
                    <option value="Academic SOPs">Academic SOPs</option>
                    <option value="Academic Reports">Academic Reports</option>
                    <option value="Behavioral Logs">Behavioral Logs</option>
                    <option value="Action Plans">Action Plans</option>
                    <option value="Meeting Forms">Meeting Forms</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Uploaded By</label>
                  <input
                    type="text"
                    placeholder="Faculty / Mentor Name"
                    value={uploadForm.uploadedBy}
                    onChange={(e) => setUploadForm({ ...uploadForm, uploadedBy: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Description / Notes</label>
                <textarea
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                  placeholder="Summary or purpose of this document..."
                  rows={3}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Select File (PDF, DOCX, XLSX) *</label>
                <input
                  type="file"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) setSelectedFile(e.target.files[0]);
                  }}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#f8fafc' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button type="button" onClick={() => setUploadModalOpen(false)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc' }}>
                  Cancel
                </button>
                <button type="submit" style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}>
                  Upload & Save Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DOCUMENT PREVIEW MODAL */}
      {selectedDocPreview && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#ffffff', width: '100%', maxWidth: '600px', borderRadius: '16px', padding: '24px', maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                  📄 {selectedDocPreview.title}
                </h3>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                  Category: <strong>{selectedDocPreview.category}</strong> • File: {selectedDocPreview.filename} ({selectedDocPreview.fileSize})
                </div>
              </div>
              <button onClick={() => setSelectedDocPreview(null)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '20px', marginBottom: '16px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '8px' }}>
                📌 Document Overview & Summary:
              </div>
              <div style={{ fontSize: '0.85rem', color: '#0f172a', lineHeight: '1.5', whiteSpace: 'pre-line' }}>
                {selectedDocPreview.contentSummary || selectedDocPreview.description}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setSelectedDocPreview(null)}
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: 600 }}
              >
                Close Preview
              </button>
              <button
                onClick={() => {
                  handleDownloadDoc(selectedDocPreview);
                  setSelectedDocPreview(null);
                }}
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}
              >
                ⬇️ Download Document ({selectedDocPreview.fileSize})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
