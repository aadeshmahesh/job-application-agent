import { useState, useEffect } from 'react';
import { apiFetch } from '../api/client';

const STATUSES = ['all', 'saved', 'applied', 'interviewing', 'offer', 'rejected'];

const STATUS_LABELS = {
  saved: 'Saved',
  applied: 'Applied',
  interviewing: 'Interviewing',
  offer: 'Offer',
  rejected: 'Rejected',
};

function scoreBadgeClass(score) {
  if (score >= 75) return 'app-score-badge high';
  if (score >= 50) return 'app-score-badge medium';
  return 'app-score-badge low';
}

function AppCard({ app, onStatusChange }) {
  const [expanded, setExpanded] = useState(false);
  const [updating, setUpdating] = useState(false);

  async function handleStatus(e) {
    const status = e.target.value;
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      await apiFetch(`/api/applications/${app.id}/status`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      onStatusChange(app.id, status);
    } catch (err) {
      console.error('Status update failed:', err);
    } finally {
      setUpdating(false);
    }
  }

  const matched = app.matched_skills || [];
  const missing = app.missing_skills || [];

  return (
    <div className="app-card">
      <div className="app-card-header" onClick={() => setExpanded(!expanded)}>
        <div className="app-card-info">
          <div className="app-card-title">
            {app.role} — {app.company}
          </div>
          <div className="app-card-meta">
            {new Date(app.applied_at).toLocaleDateString('en-US', {
              month: 'short', day: 'numeric', year: 'numeric'
            })}
          </div>
        </div>

        {app.match_score !== null && (
          <span className={scoreBadgeClass(app.match_score)}>
            {app.match_score}%
          </span>
        )}

        <select
          className="status-select"
          value={app.status}
          onChange={handleStatus}
          disabled={updating}
          onClick={e => e.stopPropagation()}
        >
          {STATUSES.filter(s => s !== 'all').map(s => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>

        <span className="app-chevron">{expanded ? '▲' : '▼'}</span>
      </div>

      {expanded && (
        <div className="app-card-body">
          {matched.length > 0 && (
            <div className="app-section">
              <div className="app-section-label">✅ Matched Skills</div>
              <div className="skill-tags">
                {matched.map((s, i) => (
                  <span key={i} className="skill-tag matched">{s}</span>
                ))}
              </div>
            </div>
          )}

          {missing.length > 0 && (
            <div className="app-section">
              <div className="app-section-label">Missing Skills</div>
              <div className="skill-tags">
                {missing.map((s, i) => (
                  <span key={i} className="skill-tag missing">{s}</span>
                ))}
              </div>
            </div>
          )}

          {app.jd_text && (
            <div className="app-section">
              <div className="app-section-label">Job Description</div>
              <div className="resume-preview">
                {app.jd_text.substring(0, 400)}
                {app.jd_text.length > 400 ? '...' : ''}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Applications() {
  const [apps, setApps] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { loadApps(); }, []);

  async function loadApps() {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const data = await apiFetch('/api/applications', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApps(data.applications || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleStatusChange(id, status) {
    setApps(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  }

  const filtered = filter === 'all'
    ? apps
    : apps.filter(a => a.status === filter);

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = s === 'all' ? apps.length : apps.filter(a => a.status === s).length;
    return acc;
  }, {});

  return (
    <div className="apps-shell">
      <div className="apps-header">
        <h2>Applications</h2>
        <span className="apps-count">{apps.length} total</span>
      </div>

      <div className="apps-filters">
        {STATUSES.map(s => (
          <button
            key={s}
            className={`filter-btn ${filter === s ? 'active' : ''}`}
            onClick={() => setFilter(s)}
          >
            {s === 'all' ? `All (${counts.all})` : `${STATUS_LABELS[s]} (${counts[s]})`}
          </button>
        ))}
      </div>

      {error && <div className="analyze-error">{error}</div>}

      {loading ? (
        <div className="analyze-loading">Loading applications...</div>
      ) : filtered.length === 0 ? (
        <div className="apps-empty">
          <div className="apps-empty-icon"></div>
          <div className="apps-empty-title">No applications yet</div>
          <div className="apps-empty-sub">
            Analyze a job description to auto-save your first application
          </div>
        </div>
      ) : (
        filtered.map(app => (
          <AppCard
            key={app.id}
            app={app}
            onStatusChange={handleStatusChange}
          />
        ))
      )}
    </div>
  );
}
