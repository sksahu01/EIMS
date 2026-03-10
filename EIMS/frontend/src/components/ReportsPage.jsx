import React, { useState } from 'react';
import { FileBarChart2, Download, FileText, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { exportCSV, getDownloadUrl } from '../api';

export default function ReportsPage() {
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  const handleExport = async () => {
    setLoading(true);
    try {
      const data = await exportCSV();
      setResult(data);
      setHistory((h) => [{ ...data, timestamp: new Date().toISOString() }, ...h]);
      toast.success(`✅ Exported ${data.total_exported} resolved tickets!`);
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Export failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const getFilename = (path) => path?.split('\\').pop().split('/').pop();

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      {/* Header Card */}
      <div className="card card-shadow" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 'var(--radius)',
            background: 'rgba(99,102,241,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <FileBarChart2 size={28} color="var(--accent)" />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>
              Resolved Tickets Report
            </h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Export all <strong style={{ color: 'var(--green)' }}>Resolved</strong> incidents
              to a CSV file for management review. The report includes ticket ID, title, priority,
              category, reporter, assignee, timestamps, and resolution notes.
            </p>

            <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
              <button
                className="btn btn-primary btn-lg"
                onClick={handleExport}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                    Generating…
                  </>
                ) : (
                  <>
                    <Download size={16} />
                    Export CSV Report
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Latest Export Result */}
      {result && (
        <div className="card" style={{
          marginBottom: 24,
          borderColor: 'rgba(34,197,94,0.3)',
          background: 'rgba(34,197,94,0.04)',
        }}>
          <div className="flex-center gap-12 mb-16">
            <CheckCircle size={18} color="var(--green)" />
            <span style={{ fontWeight: 600, color: 'var(--green)' }}>Export Successful</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="meta-item">
              <span className="meta-key">Tickets Exported</span>
              <span className="meta-val" style={{ fontSize: 24, color: 'var(--green)' }}>
                {result.total_exported}
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-key">File Name</span>
              <span className="meta-val" style={{ fontSize: 13, wordBreak: 'break-all' }}>
                <FileText size={12} style={{ verticalAlign: 'middle' }} /> {getFilename(result.file_path)}
              </span>
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <a
              href={getDownloadUrl(getFilename(result.file_path))}
              download
              className="btn btn-success"
              style={{ textDecoration: 'none' }}
            >
              <Download size={14} /> Download File
            </a>
          </div>
        </div>
      )}

      {/* Export History */}
      {history.length > 0 && (
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <h4 style={{ fontSize: 14, fontWeight: 600 }}>Export History (this session)</h4>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Filename</th>
                  <th>Tickets</th>
                  <th>Generated</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h, i) => {
                  const fname = getFilename(h.file_path);
                  return (
                    <tr key={i}>
                      <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{fname}</td>
                      <td>
                        <span className="badge badge-resolved">{h.total_exported}</span>
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {new Date(h.timestamp).toLocaleTimeString()}
                      </td>
                      <td>
                        <a
                          href={getDownloadUrl(fname)}
                          download
                          className="btn btn-secondary btn-sm"
                          style={{ textDecoration: 'none' }}
                        >
                          <Download size={12} /> Download
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Info section */}
      <div className="card" style={{ marginTop: 24, background: 'rgba(99,102,241,0.04)', borderColor: 'rgba(99,102,241,0.2)' }}>
        <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>📋 CSV Report Fields</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 6 }}>
          {['ID', 'Title', 'Description', 'Priority', 'Category', 'Status', 'Reporter Name', 'Reporter Email', 'Department', 'Assignee Name', 'Assignee Email', 'Created At', 'Resolved At', 'Resolution Notes', 'SLA Breached'].map((f) => (
            <div key={f} style={{ fontSize: 12, color: 'var(--text-secondary)', padding: '4px 8px', background: 'var(--bg-primary)', borderRadius: 4, border: '1px solid var(--border)' }}>
              {f}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
