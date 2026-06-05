import { useChatLog } from '../hooks/useChatLog';
import './AdminPage.css';

const LANG_CLASS = { en: 'badge--en', te: 'badge--te', hi: 'badge--hi' };

export default function AdminPage() {
  const { logs, refresh } = useChatLog();

  const langCounts = logs.reduce((acc, l) => {
    acc[l.language] = (acc[l.language] || 0) + 1;
    return acc;
  }, {});

  const faqHits  = logs.filter(l => l.bot_reply.length < 200).length;
  const aiHits   = logs.length - faqHits;

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1 className="admin-title">Admin Dashboard</h1>
        <p className="admin-sub">Real-time conversation analytics and log viewer</p>
      </div>

      {/* ── Stat cards ── */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-label">Total Conversations</div>
          <div className="stat-card-num">{logs.length}</div>
          <div className="stat-card-sub">This session</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">FAQ Hits</div>
          <div className="stat-card-num">{faqHits}</div>
          <div className="stat-card-sub">Answered from FAQ DB</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">AI Responses</div>
          <div className="stat-card-num">{aiHits}</div>
          <div className="stat-card-sub">Answered by Claude</div>
        </div>
        {Object.entries(langCounts).map(([lang, count]) => (
          <div className="stat-card" key={lang}>
            <div className="stat-card-label">Language · {lang.toUpperCase()}</div>
            <div className="stat-card-num">{count}</div>
            <div className="stat-card-sub">queries in {lang}</div>
          </div>
        ))}
      </div>

      {/* ── Log table ── */}
      <div className="log-toolbar">
        <h2 className="log-title">Conversation Logs ({logs.length})</h2>
        <button className="btn-primary" onClick={refresh}>🔄 Refresh</button>
      </div>

      <div className="table-wrap">
        {logs.length === 0 ? (
          <div className="table-empty">
            No conversations yet. <strong>Go to the Chat tab</strong> and ask something to see logs here.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>User Message</th>
                <th>Bot Reply</th>
                <th>Lang</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id}>
                  <td className="td-id">{log.id}</td>
                  <td className="td-msg">{log.user_message}</td>
                  <td className="td-reply">
                    {log.bot_reply.length > 110
                      ? log.bot_reply.slice(0, 110) + '…'
                      : log.bot_reply}
                  </td>
                  <td>
                    <span className={`lang-badge ${LANG_CLASS[log.language] || 'badge--other'}`}>
                      {log.language}
                    </span>
                  </td>
                  <td className="td-time">{log.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
