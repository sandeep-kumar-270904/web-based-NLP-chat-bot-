import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { usePDFs } from '../hooks/usePDFs';
import './AdminPage.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

const LANG_CLASS = { en: 'badge--en', te: 'badge--te', hi: 'badge--hi' };
const PROVIDER_STYLE = {
  gemini:  { bg: '#e8f0fe', color: '#1a73e8' },
  claude:  { bg: '#fef9e7', color: '#92400e' },
  chatgpt: { bg: '#e6f4f1', color: '#0d7a5f' },
  faq:     { bg: '#fde8e8', color: '#8B1A1A' },
  error:   { bg: '#fee2e2', color: '#dc2626' },
};

// ── Login screen ──────────────────────────────────────────────────────────────
function LoginForm({ onLogin, error, loading }) {
  const [uname, setUname] = useState('');
  const [pwd,   setPwd]   = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(uname, pwd);
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-icon">🔐</div>
        <h2 className="login-title">Admin Login</h2>
        <p className="login-sub">ANITS Campus Dashboard</p>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="field">
            <label>Username</label>
            <input value={uname} onChange={e => setUname(e.target.value)} placeholder="admin" required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={pwd} onChange={e => setPwd(e.target.value)} placeholder="••••••••" required />
          </div>
          {error && <div className="login-error">⚠ {error}</div>}
          <button type="submit" className="btn-primary login-btn" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
        <p className="login-hint">Default: admin / anits2025 (set in backend .env)</p>
      </div>
    </div>
  );
}

// ── PDF manager tab ───────────────────────────────────────────────────────────
function PDFManager({ authHeaders }) {
  const { pdfs, uploading, loadingList, error, successMsg, fetchPDFs, uploadPDF, deletePDF } = usePDFs(authHeaders);

  useEffect(() => { fetchPDFs(); }, [fetchPDFs]);

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) uploadPDF(file);
  };

  const handleFileInput = (e) => {
    const file = e.target.files[0];
    if (file) uploadPDF(file);
    e.target.value = '';
  };

  return (
    <div className="pdf-manager">
      <h3 className="tab-subtitle">Upload College Documents</h3>
      <p className="tab-desc">PDFs uploaded here are automatically injected into the AI's context — so the chatbot can answer questions from circulars, timetables, and notices.</p>

      {/* Drop zone */}
      <div
        className={`drop-zone ${uploading ? 'uploading' : ''}`}
        onDrop={handleDrop}
        onDragOver={e => e.preventDefault()}
        onClick={() => document.getElementById('pdf-input').click()}
      >
        <input id="pdf-input" type="file" accept=".pdf" style={{ display: 'none' }} onChange={handleFileInput} />
        <div className="drop-icon">📄</div>
        {uploading
          ? <div>Extracting text…</div>
          : <div>Drop a PDF here or <strong>click to browse</strong><br /><small>Max 20 MB · PDF only</small></div>
        }
      </div>

      {error      && <div className="msg-error">⚠ {error}</div>}
      {successMsg && <div className="msg-success">{successMsg}</div>}

      {/* PDF list */}
      <div className="pdf-list">
        {loadingList ? <div className="loading-text">Loading documents…</div>
          : pdfs.length === 0
            ? <div className="empty-text">No documents uploaded yet.</div>
            : pdfs.map(doc => (
              <div className="pdf-row" key={doc.id}>
                <div className="pdf-icon">📋</div>
                <div className="pdf-info">
                  <div className="pdf-name">{doc.original_name}</div>
                  <div className="pdf-meta">{doc.page_count} pages · uploaded {new Date(doc.created_at).toLocaleDateString()} by {doc.uploaded_by}</div>
                </div>
                <button className="delete-btn" onClick={() => deletePDF(doc.id)} title="Delete">🗑</button>
              </div>
            ))
        }
      </div>
    </div>
  );
}

// ── Main AdminPage ────────────────────────────────────────────────────────────
export default function AdminPage() {
  const { token, username, login, logout, error: authError, loading: authLoading, authHeaders, isLoggedIn } = useAuth();
  const [activeTab, setActiveTab] = useState('logs');
  const [logs, setLogs]   = useState([]);
  const [stats, setStats] = useState(null);
  const [fetching, setFetching] = useState(false);
  const [backendOnline, setBackendOnline] = useState(null);

  // Check backend health on mount
  useEffect(() => {
    fetch(`${BACKEND_URL}/api/health`)
      .then(r => setBackendOnline(r.ok))
      .catch(() => setBackendOnline(false));
  }, []);

  const fetchLogs = useCallback(async () => {
    if (!token) return;
    setFetching(true);
    try {
      const [logsRes, statsRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/logs?limit=200`, { headers: authHeaders }),
        fetch(`${BACKEND_URL}/api/stats`, { headers: authHeaders }),
      ]);
      if (logsRes.ok)  setLogs(await logsRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
    } catch { /* silent */ }
    finally { setFetching(false); }
  }, [token, authHeaders]);

  useEffect(() => {
    if (isLoggedIn) fetchLogs();
  }, [isLoggedIn, fetchLogs]);

  if (!isLoggedIn) {
    return <LoginForm onLogin={login} error={authError} loading={authLoading} />;
  }

  return (
    <div className="admin-page">
      {/* Header */}
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Admin Dashboard</h1>
          <p className="admin-sub">
            Logged in as <strong>{username}</strong>
            {backendOnline === true  && <span className="online-badge">● Backend Online</span>}
            {backendOnline === false && <span className="offline-badge">● Backend Offline (using local logs)</span>}
          </p>
        </div>
        <button className="btn-outline logout-btn" onClick={logout}>Sign Out</button>
      </div>

      {/* Stat cards */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-card-label">Total Conversations</div>
            <div className="stat-card-num">{stats.total}</div>
            <div className="stat-card-sub">Stored in DB</div>
          </div>
          {Object.entries(stats.by_provider || {}).map(([p, count]) => {
            const s = PROVIDER_STYLE[p] || PROVIDER_STYLE.error;
            return (
              <div className="stat-card" key={p} style={{ borderTop: `3px solid ${s.color}` }}>
                <div className="stat-card-label">{p.toUpperCase()}</div>
                <div className="stat-card-num" style={{ color: s.color }}>{count}</div>
                <div className="stat-card-sub">{Math.round(count / stats.total * 100)}% of total</div>
              </div>
            );
          })}
          {Object.entries(stats.by_language || {}).map(([lang, count]) => (
            <div className="stat-card" key={lang}>
              <div className="stat-card-label">Lang · {lang.toUpperCase()}</div>
              <div className="stat-card-num">{count}</div>
              <div className="stat-card-sub">queries</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="tab-bar">
        {[['logs', '💬 Conversation Logs'], ['pdfs', '📄 PDF Documents']].map(([id, label]) => (
          <button key={id} className={`tab-btn${activeTab === id ? ' active' : ''}`} onClick={() => setActiveTab(id)}>
            {label}
          </button>
        ))}
        <button className="tab-btn refresh-btn" onClick={fetchLogs} disabled={fetching}>
          {fetching ? '…' : '🔄 Refresh'}
        </button>
      </div>

      {/* Tab: Logs */}
      {activeTab === 'logs' && (
        <div className="table-wrap">
          {logs.length === 0 ? (
            <div className="table-empty">No conversations yet. Go chat to see logs here.</div>
          ) : (
            <table>
              <thead>
                <tr><th>#</th><th>User Message</th><th>Bot Reply</th><th>Provider</th><th>Lang</th><th>Time</th></tr>
              </thead>
              <tbody>
                {logs.map(log => {
                  const ps = PROVIDER_STYLE[log.provider] || PROVIDER_STYLE.error;
                  return (
                    <tr key={log.id}>
                      <td className="td-id">{log.id}</td>
                      <td className="td-msg">{log.user_message}</td>
                      <td className="td-reply">{log.bot_reply.length > 110 ? log.bot_reply.slice(0, 110) + '…' : log.bot_reply}</td>
                      <td><span className="provider-tag" style={{ background: ps.bg, color: ps.color }}>{log.provider}</span></td>
                      <td><span className={`lang-badge ${LANG_CLASS[log.language] || 'badge--other'}`}>{log.language}</span></td>
                      <td className="td-time">{log.created_at ? new Date(log.created_at).toLocaleString() : log.timestamp}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Tab: PDFs */}
      {activeTab === 'pdfs' && (
        backendOnline === false
          ? <div className="msg-error" style={{ margin: '24px 0' }}>⚠ Backend is offline. Start the Flask server to manage PDFs.</div>
          : <PDFManager authHeaders={authHeaders} />
      )}
    </div>
  );
}
