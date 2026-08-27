import { useState } from 'react';
import { apiFetch } from '../api/client';

function ScoreRing({ score }) {
  const color = score >= 75 ? '#5FBF77' : score >= 50 ? '#F59E0B' : '#E5606D';
  const radius = 40;
  const circ = 2 * Math.PI * radius;
  const fill = (score / 100) * circ;
  const label = score >= 75 ? 'Strong Match' : score >= 50 ? 'Partial Match' : 'Weak Match';

  return (
    <div className="score-wrapper">
      <svg width="110" height="110" viewBox="0 0 110 110">
        <circle cx="55" cy="55" r={radius} fill="none" stroke="var(--border)" strokeWidth="10" />
        <circle cx="55" cy="55" r={radius} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={`${fill} ${circ}`} strokeLinecap="round"
          transform="rotate(-90 55 55)" />
        <text x="55" y="55" textAnchor="middle" dominantBaseline="middle"
          fontSize="20" fontWeight="800" fill={color}>{score}%</text>
      </svg>
      <div style={{ fontSize: '13px', fontWeight: 700, color, marginTop: '4px' }}>{label}</div>
    </div>
  );
}

export default function Analyze() {
  const [jd, setJd] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [step, setStep] = useState('');

  async function handleAnalyze() {
    if (!jd.trim() || jd.trim().length < 50) {
      setError('Please paste a complete job description (min 50 characters)');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    setStep('Agent analyzing job description...');

    try {
      const token = localStorage.getItem('token');
      const t1 = setTimeout(() => setStep('🔍 Searching your resume for relevant skills...'), 3000);
      const t2 = setTimeout(() => setStep('📊 Generating skill gap analysis...'), 7000);
      const t3 = setTimeout(() => setStep('💾 Auto-saving application...'), 13000);

      const data = await apiFetch('/api/analyze', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ jd }),
      });

      clearTimeout(t1); clearTimeout(t2); clearTimeout(t3);
      setResult(data);
      setStep('');
    } catch (err) {
      setError(err.message);
      setStep('');
    } finally {
      setLoading(false);
    }
  }

  const a = result?.analysis;

  return (
    <div className="analyze-shell">
      <div className="analyze-header">
        <h2>Analyze Job Description</h2>
        <p className="analyze-subtitle">
          Paste any job description — the agent compares it against your resume
          and shows exactly where you match and what to improve.
          Analysis is auto-saved to your applications tracker.
        </p>
      </div>

      <div className="analyze-input-card">
        <label className="analyze-input-label">Job Description</label>
        <textarea
          className="analyze-textarea"
          value={jd}
          onChange={e => setJd(e.target.value)}
          rows={10}
          placeholder="Paste the full job description here..."
        />
        <div className="analyze-input-footer">
          <span className="analyze-char-count">{jd.length} characters</span>
          <button className="btn-analyze" onClick={handleAnalyze} disabled={loading}>
            {loading ? 'Analyzing...' : 'Analyze Match'}
          </button>
        </div>
      </div>

      {loading && step && (
        <div className="analyze-loading">{step}</div>
      )}

      {error && (
        <div className="analyze-error">{error}</div>
      )}

      {result && (
        <div>
          {a?.matchScore !== undefined && (
            <>
              <ScoreRing score={a.matchScore} />
              {a.summary && <p className="score-summary">{a.summary}</p>}
            </>
          )}

          {a?.matchedSkills?.length > 0 && (
            <div className="result-section">
              <div className="result-section-title matched">Skills You Have</div>
              <div className="skill-tags">
                {a.matchedSkills.map((s, i) => (
                  <span key={i} className="skill-tag matched">{s}</span>
                ))}
              </div>
            </div>
          )}

          {a?.missingSkills?.length > 0 && (
            <div className="result-section">
              <div className="result-section-title missing">Skills You Are Missing</div>
              <div className="skill-tags">
                {a.missingSkills.map((s, i) => (
                  <span key={i} className="skill-tag missing">{s}</span>
                ))}
              </div>
            </div>
          )}

          {a?.skillsToImprove?.length > 0 && (
            <div className="result-section">
              <div className="result-section-title improve">Skills to Improve</div>
              <div className="skill-tags">
                {a.skillsToImprove.map((s, i) => (
                  <span key={i} className="skill-tag improve">{s}</span>
                ))}
              </div>
            </div>
          )}

          {a?.recommendations?.length > 0 && (
            <div className="result-section">
              <div className="result-section-title learn">What to Learn</div>
              <ul className="recommendations-list">
                {a.recommendations.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          {a?.assessment && (
            <div className="result-section">
              <div className="result-section-title assess">Overall Assessment</div>
              <p className="assess-text">{a.assessment}</p>
            </div>
          )}

          {!a && result.rawAnswer && (
            <div className="raw-answer">
              <div className="raw-answer-label">Analysis</div>
              <p className="raw-answer-text">{result.rawAnswer}</p>
            </div>
          )}

          {result.applicationId && (
            <div className="form-message" style={{ marginTop: '12px' }}>
              Auto-saved to applications tracker (ID: {result.applicationId})
            </div>
          )}

          <div className="analyze-meta">
            Tools: {result.toolsUsed?.join(' → ')} · {result.turns} turns
          </div>
        </div>
      )}
    </div>
  );
}
