'use client';

import { useState, useEffect, useRef } from 'react';

interface ValidationError {
  rowIndex: number;
  field: string;
  message: string;
}

interface ImportHistoryRecord {
  id: string;
  filename: string;
  imported_at: string;
  record_count: number;
  status: string;
}

export default function DataEntry() {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<{ headers: string[]; rows: any[] } | null>(null);
  const [validationResult, setValidationResult] = useState<{ valid: boolean; errors: ValidationError[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [importHistory, setImportHistory] = useState<ImportHistoryRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // The required header keys
  const requiredHeaders = [
    'full_name', 'enrollment_number', 'program_code', 'batch_name', 'current_semester',
    'email', 'phone', 'program_id', 'batch_id', 'date_of_birth', 'gender', 'address',
    'city', 'state', 'pincode', 'permanent_address', 'permanent_city', 'permanent_state',
    'permanent_pincode', 'religion', 'specially_abled', 'caste', 'phone_number',
    'whatsapp_number', 'father_name', 'mother_name', 'father_phone', 'mother_phone',
    'father_occupation', 'mother_occupation', 'blood_group', 'family_annual_income',
    'photo', 'district_imp', 'admission_id_imp', 'application_id_imp'
  ];

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch('/api/import-history');
      const data = await res.json();
      if (data.success) {
        setImportHistory(data.history || []);
      }
    } catch (err) {
      console.error('Failed to load import history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setParsedData(null);
    setValidationResult(null);
    const files = e.target.files;
    if (files && files.length > 0) {
      const selectedFile = files[0];
      if (!selectedFile.name.endsWith('.csv') && !selectedFile.name.endsWith('.tsv') && !selectedFile.name.endsWith('.txt')) {
        setErrorMsg('Please upload a valid CSV, TSV or TXT file.');
        setFile(null);
        return;
      }
      setFile(selectedFile);
      readAndParseFile(selectedFile);
    }
  };

  const readAndParseFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      try {
        const parsed = parseCSV(text);
        if (parsed.headers.length === 0 || parsed.rows.length === 0) {
          setErrorMsg('The uploaded file is empty or formatted incorrectly.');
          return;
        }
        setParsedData(parsed);
      } catch (err: any) {
        setErrorMsg('Error parsing file: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  const parseCSV = (text: string): { headers: string[]; rows: any[] } => {
    const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length === 0) return { headers: [], rows: [] };

    // Detect delimiter: tab or comma
    const firstLine = lines[0];
    const commaCount = (firstLine.match(/,/g) || []).length;
    const tabCount = (firstLine.match(/\t/g) || []).length;
    const delimiter = tabCount > commaCount ? '\t' : ',';

    const splitLine = (line: string) => {
      const result: string[] = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === delimiter && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current.trim());
      return result;
    };

    const headers = splitLine(lines[0]).map(h => h.replace(/['"]/g, '').toLowerCase().trim());
    const rows = lines.slice(1).map(line => {
      const values = splitLine(line);
      const obj: any = {};
      headers.forEach((header, index) => {
        let val = values[index] || '';
        val = val.replace(/^"|"$/g, '').trim();
        obj[header] = val;
      });
      return obj;
    });

    return { headers, rows };
  };

  const handleValidate = async () => {
    if (!parsedData) return;
    setValidating(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/students/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows: parsedData.rows }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Validation failed');
      
      setValidationResult({
        valid: data.valid,
        errors: data.errors || []
      });

      if (data.valid) {
        setSuccessMsg('Data validation successful! Ready to import.');
      } else {
        setErrorMsg('Data validation failed. Please check the errors below.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred during validation.');
    } finally {
      setValidating(false);
    }
  };

  const handleImport = async () => {
    if (!parsedData || !validationResult || !validationResult.valid) return;
    setImporting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/students/bulk-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rows: parsedData.rows,
          filename: file?.name || 'imported_file.csv'
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Import failed');

      let msg = `Successfully imported ${data.importedCount} student records into the database!`;
      if (data.skippedCount > 0) {
        msg += ` (${data.skippedCount} duplicate records skipped)`;
      }
      setSuccessMsg(msg);
      // Reset upload state
      setFile(null);
      setParsedData(null);
      setValidationResult(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      // Reload history
      fetchHistory();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred during import.');
    } finally {
      setImporting(false);
    }
  };

  const checkHeaderMatchStatus = (header: string) => {
    if (!parsedData) return 'missing';
    return parsedData.headers.includes(header) ? 'matched' : 'missing';
  };

  const matchedCount = requiredHeaders.filter(h => checkHeaderMatchStatus(h) === 'matched').length;

  return (
    <div className="directory-container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <header className="page-header" style={{ marginBottom: '24px' }}>
        <div>
          <h1>Bulk Data Entry</h1>
          <p className="subtitle">Import student records directly from CSV or tab-separated systems.</p>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        
        {/* Upload & Parse Box */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>📤</span> Upload Import File
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
            Supports CSV (comma delimited) or TSV (tab delimited) formats containing standard student details.
          </p>

          <div 
            style={{
              border: '2px dashed var(--card-border)',
              borderRadius: '12px',
              padding: '40px 20px',
              textAlign: 'center',
              cursor: 'pointer',
              background: 'rgba(255, 255, 255, 0.02)',
              marginBottom: '20px',
              transition: 'border-color 0.2s',
            }}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                const selectedFile = e.dataTransfer.files[0];
                setFile(selectedFile);
                readAndParseFile(selectedFile);
              }
            }}
          >
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📄</div>
            {file ? (
              <div>
                <strong style={{ color: 'var(--primary)', display: 'block', wordBreak: 'break-all' }}>{file.name}</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {(file.size / 1024).toFixed(2)} KB • Drag or click to change
                </span>
              </div>
            ) : (
              <div>
                <strong style={{ display: 'block' }}>Drag & drop your CSV file here</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  or click to select file from system
                </span>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              style={{ display: 'none' }} 
              accept=".csv,.tsv,.txt"
            />
          </div>

          {parsedData && (
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '16px', borderRadius: '8px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem' }}>
                <span>Parsed Rows:</span>
                <strong style={{ color: 'var(--primary)' }}>{parsedData.rows.length} records</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span>Header Columns:</span>
                <strong>
                  {matchedCount} / {requiredHeaders.length} Matched
                </strong>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="error-message" style={{ marginBottom: '20px', padding: '12px 16px', borderRadius: '8px' }}>
              ⚠️ {errorMsg}
            </div>
          )}

          {successMsg && (
            <div style={{ color: '#34d399', background: 'rgba(52, 211, 153, 0.1)', border: '1px solid rgba(52, 211, 153, 0.2)', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px' }}>
              ✅ {successMsg}
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              className="btn btn-secondary"
              style={{ flex: 1 }}
              onClick={handleValidate}
              disabled={!parsedData || validating || importing}
            >
              {validating ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <div className="spinner" style={{ width: '16px', height: '16px' }} />
                  <span>Validating...</span>
                </div>
              ) : 'Validate'}
            </button>
            <button 
              className="btn btn-primary"
              style={{ flex: 1 }}
              onClick={handleImport}
              disabled={!validationResult?.valid || importing || validating}
            >
              {importing ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <div className="spinner" style={{ width: '16px', height: '16px', borderLeftColor: '#fff' }} />
                  <span>Importing...</span>
                </div>
              ) : 'Submit Import'}
            </button>
          </div>
        </div>

        {/* Header Alignment Dashboard */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>📋</span> CSV Headers Mapping
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>
            We look for the exact header keys listed below to register your students automatically:
          </p>

          <div style={{ flex: 1, maxHeight: '310px', overflowY: 'auto', border: '1px solid var(--card-border)', borderRadius: '8px', padding: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px', fontSize: '0.85rem' }}>
              {requiredHeaders.map((header) => {
                const matchStatus = checkHeaderMatchStatus(header);
                return (
                  <div 
                    key={header} 
                    style={{ 
                      padding: '6px 8px', 
                      background: 'rgba(255, 255, 255, 0.02)', 
                      borderRadius: '4px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      gridColumn: '1 / -1',
                      alignItems: 'center'
                    }}
                  >
                    <code style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{header}</code>
                    <span 
                      style={{ 
                        fontSize: '0.75rem', 
                        padding: '2px 8px', 
                        borderRadius: '10px',
                        background: matchStatus === 'matched' ? 'rgba(52, 211, 153, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                        color: matchStatus === 'matched' ? '#34d399' : '#fca5a5'
                      }}
                    >
                      {matchStatus === 'matched' ? 'Matched' : 'Missing'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Validation Failure Details */}
      {validationResult && validationResult.errors.length > 0 && (
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px' }}>
          <h3 style={{ color: '#f87171', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>❌</span> Validation Log ({validationResult.errors.length} Errors Found)
          </h3>
          <div className="table-container" style={{ maxHeight: '300px', overflowY: 'auto' }}>
            <table className="glass-table">
              <thead>
                <tr>
                  <th style={{ width: '100px' }}>Row Index</th>
                  <th style={{ width: '150px' }}>Field Context</th>
                  <th>Error Description</th>
                </tr>
              </thead>
              <tbody>
                {validationResult.errors.map((err, index) => (
                  <tr key={index}>
                    <td style={{ fontWeight: 'bold' }}>Row {err.rowIndex}</td>
                    <td><span className="badge badge-info">{err.field}</span></td>
                    <td style={{ color: '#fca5a5' }}>{err.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Import History Table */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>🕒</span> Import History logs
          </h3>
          <button 
            className="btn btn-secondary btn-sm" 
            onClick={fetchHistory} 
            disabled={historyLoading}
          >
            {historyLoading ? 'Refreshing...' : 'Refresh Logs'}
          </button>
        </div>

        {historyLoading && importHistory.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            <div className="spinner" style={{ width: '24px', height: '24px', margin: '0 auto 12px' }} />
            Loading upload logs...
          </div>
        ) : importHistory.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', border: '1px dashed var(--card-border)', borderRadius: '8px' }}>
            No bulk imports recorded yet. Upload a CSV to get started.
          </div>
        ) : (
          <div className="table-container">
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Import ID</th>
                  <th>File Name</th>
                  <th>Records Count</th>
                  <th>Imported Date</th>
                  <th style={{ textAlign: 'right' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {importHistory.map((h) => (
                  <tr key={h.id}>
                    <td style={{ fontWeight: 'bold' }}>{h.id}</td>
                    <td>{h.filename}</td>
                    <td style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{h.record_count} students</td>
                    <td>{new Date(h.imported_at).toLocaleString()}</td>
                    <td style={{ textAlign: 'right' }}>
                      <span 
                        className={`badge ${
                          h.status === 'Success' ? 'badge-success' : 'badge-info'
                        }`}
                        style={{
                          background: h.status === 'Success' ? 'rgba(52, 211, 153, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                          color: h.status === 'Success' ? '#34d399' : '#fbbf24',
                          border: h.status === 'Success' ? '1px solid rgba(52, 211, 153, 0.2)' : '1px solid rgba(245, 158, 11, 0.2)'
                        }}
                      >
                        {h.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
