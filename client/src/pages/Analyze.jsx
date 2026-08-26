import { useState } from 'react';
import { apiFetch } from '../api/client';

// ── Score color ──
function scoreColor(score) {
  if (score >= 75) return '#10B981';
  if (score >= 50) return '#F59E0B';
  return '#EF4444';
}

// ── Score Ring ──
function ScoreRing({ score }) {
  const color = scoreColor(score);
  const radius = 40;
  const circ = 2 * Math.PI * radius;
  const fill = (score / 100) * circ;

  return (
    <div style={{ textAlign: 'center', marginBottom: '24px' }}>
      <svg width="110" height="110" viewBox="0 0 110 110">
        <circle cx="55" cy="55" r={radius} fill="none"
          stroke="#E5E7EB" strokeWidth="10" />
        <circle cx="55" cy="55" r={radius} fill="none"
          stroke={color} strokeWidth="10"
          strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 55 55)" />
        <text x="55" y="55" textAnchor="middle"
          dominantBaseline="middle"
          fontSize="20" fontWeight="800" fill={color}>
          {score}%
        </text>
      </svg>
      <div style={{ fontSize: '13px', fontWeight: 700, color, marginTop: '4px' }}>
        {score >= 75 ? 'Strong Match' : score >= 50 ? 'Partial Match' : 'Weak Match'}
      </div>
    </div>
  );
}

// ── Skill Tag ──
function SkillTag({ skill, type }) {
  const styles = {
    matched: { bg: '#F0FDF4', color: '#166534', border: '#BBF7D0' },
    missing: { bg: '#FEF2F2', color: '#991B1B', border: '#FECACA' },
    improve: { bg: '#FFFBEB', color: '#92400E', border: '#FDE68A' },
    learn: { bg: '#EFF6FF', color: '#1E40AF', border: '#BFDBFE' },
  };
  const s = styles[type] || styles.learn;

  return (
    <span style={{
      fontSize: '12px', padding: '4px 10px', borderRadius: '20px',
      background: s.bg, color: s.color,
      border: `1px solid ${s.border}`,
      fontWeight: 600, display: 'inline-block', margin: '3px',
    }}>
      {skill}
    </span>
  );
}

// ── Section Box ──
function Section({ title, icon, children, color = '#6366F1' }) {
  return (
    <div style={{
      border: `1px solid ${color}20`, borderRadius: '10px',
      padding: '16px', marginBottom: '16px', background: 'white',
    }}>
      <div style={{
        fontSize: '13px', fontWeight: 700, color,
        marginBottom: '10px'
      }}>
        {icon} {title}
      </div>
      {children}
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

      setTimeout(() => setStep('Searching your resume for relevant skills...'), 3000);
      setTimeout(() => setStep('Generating skill gap analysis...'), 6000);
      setTimeout(() => setStep('Preparing recommendations...'), 12000);

      const data = await apiFetch('/api/analyze', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ jd }),
      });

      setResult(data);
      setStep('');
    } catch (err) {
      setError(err.message);
      setStep('');
    } finally {
      setLoading(false);
    }
  }

  // Parse analysis from result
  const analysis = result?.analysis;

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', padding: '0 16px 40px' }}>

      <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '4px' }}>
        Analyze Job Description
      </h2>
      <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
        Paste any job description — the agent will compare it against your resume
        and show you exactly where you match and what to improve.
      </p>

      {/* JD Input */}
      <div style={{
        background: 'white', borderRadius: '12px',
        padding: '16px', marginBottom: '16px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
      }}>
        <label style={{
          fontSize: '12px', fontWeight: 700,
          color: 'var(--text-muted)', textTransform: 'uppercase',
          letterSpacing: '0.05em', display: 'block', marginBottom: '8px'
        }}>
          Job Description
        </label>
        <textarea
          value={jd}
          onChange={e => setJd(e.target.value)}
          rows={10}
          placeholder="Paste the full job description here..."
          style={{
            width: '100%', padding: '12px',
            border: '1px solid #E5E7EB', borderRadius: '8px',
            fontSize: '13px', fontFamily: 'inherit',
            resize: 'vertical', outline: 'none',
            boxSizing: 'border-box'
          }}
        />
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginTop: '10px'
        }}>
          <span style={{ fontSize: '11px', color: '#9CA3AF' }}>
            {jd.length} characters
          </span>
          <button
            onClick={handleAnalyze}
            disabled={loading}
            style={{
              padding: '10px 24px', borderRadius: '8px',
              background: loading ? '#9CA3AF' : '#4F46E5',
              color: 'white', border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '14px', fontWeight: 700,
            }}>
            {loading ? 'Analyzing...' : 'Analyze Match'}
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && step && (
        <div style={{
          background: '#EEF2FF', borderRadius: '10px',
          padding: '16px', marginBottom: '16px',
          fontSize: '13px', color: '#4F46E5'
        }}>
          {step}
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{
          background: '#FEF2F2', borderRadius: '10px',
          padding: '16px', marginBottom: '16px',
          fontSize: '13px', color: '#DC2626',
          border: '1px solid #FECACA'
        }}>
          {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div>
          {/* Score */}
          {analysis?.matchScore !== undefined && (
            <div style={{
              background: 'white', borderRadius: '12px',
              padding: '24px', marginBottom: '16px', textAlign: 'center',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
            }}>
              <ScoreRing score={analysis.matchScore} />
              {analysis.summary && (
                <p style={{
                  fontSize: '14px', color: '#374151',
                  lineHeight: 1.7, maxWidth: '500px', margin: '0 auto'
                }}>
                  {analysis.summary}
                </p>
              )}
            </div>
          )}

          {/* Matched Skills */}
          {analysis?.matchedSkills?.length > 0 && (
            <Section title="Skills You Have" icon="✅" color="#10B981">
              <div>
                {analysis.matchedSkills.map((s, i) => (
                  <SkillTag key={i} skill={s} type="matched" />
                ))}
              </div>
            </Section>
          )}

          {/* Missing Skills */}
          {analysis?.missingSkills?.length > 0 && (
            <Section title="Skills You're Missing" icon="❌" color="#EF4444">
              <div>
                {analysis.missingSkills.map((s, i) => (
                  <SkillTag key={i} skill={s} type="missing" />
                ))}
              </div>
            </Section>
          )}

          {/* Skills to Improve */}
          {analysis?.skillsToImprove?.length > 0 && (
            <Section title="Skills to Improve" icon="⚠️" color="#F59E0B">
              <div>
                {analysis.skillsToImprove.map((s, i) => (
                  <SkillTag key={i} skill={s} type="improve" />
                ))}
              </div>
            </Section>
          )}

          {/* Learning Recommendations */}
          {analysis?.recommendations?.length > 0 && (
            <Section title="What to Learn" icon="📚" color="#6366F1">
              <ul style={{ margin: 0, paddingLeft: '20px' }}>
                {analysis.recommendations.map((r, i) => (
                  <li key={i} style={{
                    fontSize: '13px', color: '#374151',
                    lineHeight: 1.7, marginBottom: '4px'
                  }}>
                    {r}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {/* Overall Assessment */}
          {analysis?.assessment && (
            <Section title="Overall Assessment" icon="" color="#0EA5E9">
              <p style={{
                fontSize: '13px', color: '#374151',
                lineHeight: 1.7, margin: 0
              }}>
                {analysis.assessment}
              </p>
            </Section>
          )}

          {/* Raw answer fallback */}
          {!analysis && result.rawAnswer && (
            <div style={{
              background: 'white', borderRadius: '12px',
              padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
            }}>
              <div style={{
                fontSize: '12px', fontWeight: 700,
                color: '#6B7280', textTransform: 'uppercase',
                marginBottom: '12px'
              }}>
                Analysis
              </div>
              <p style={{
                fontSize: '14px', color: '#374151',
                lineHeight: 1.8, whiteSpace: 'pre-wrap', margin: 0
              }}>
                {result.rawAnswer}
              </p>
            </div>
          )}

          {/* Meta */}
          <div style={{
            fontSize: '11px', color: '#9CA3AF',
            textAlign: 'center', marginTop: '16px'
          }}>
            Tools used: {result.toolsUsed?.join(' → ')} · {result.turns} turns
          </div>
        </div>
      )}
    </div>
  );
}
