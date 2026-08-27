import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';

export default function Resume() {
  const [resumeText, setResumeText] = useState('');
  const [savedResume, setSavedResume] = useState('');
  const [sections, setSections] = useState([]);
  const [chunksCount, setChunksCount] = useState(0);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingStep, setSavingStep] = useState('');

  useEffect(() => { loadResume(); }, []);

  async function loadResume() {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const data = await apiFetch('/api/resume', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setResumeText(data.resume || '');
      setSavedResume(data.resume || '');
      setSections(data.sections || []);
      setChunksCount(data.chunksCount || 0);
    } catch (err) {
      setIsError(true);
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!resumeText.trim()) {
      setIsError(true);
      setMessage('Please enter your resume content');
      return;
    }
    setSaving(true);
    setMessage('');
    setSavingStep('Claude splitting resume into sections...');

    try {
      const token = localStorage.getItem('token');
      setTimeout(() => setSavingStep('Voyage AI generating embeddings... (~20s per section)'), 3000);
      setTimeout(() => setSavingStep('Saving to database...'), 10000);

      const data = await apiFetch('/api/resume', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ resume: resumeText }),
      });

      setIsError(false);
      setMessage(data.message || 'Resume saved successfully!');
      setSavedResume(resumeText);
      setSections(data.sections || []);
      setChunksCount(data.chunksCreated || 0);
      setSavingStep('');
    } catch (err) {
      setIsError(true);
      setMessage(err.message);
      setSavingStep('');
    } finally {
      setSaving(false);
    }
  }

  const hasChanges = resumeText !== savedResume;

  return (
    <div className="resume-shell">
      <div className="auth-card">
        <h2>Resume</h2>
        <p className="auth-subtitle">
          Paste your resume. Claude splits it into sections and
          Voyage AI generates embeddings for semantic job matching.
        </p>

        {loading ? (
          <p className="form-message">Loading resume...</p>
        ) : (
          <>
            <div className="field">
              <label>Resume text</label>
              <textarea
                className="resume-textarea"
                value={resumeText}
                onChange={e => setResumeText(e.target.value)}
                rows={16}
                placeholder="Paste your full resume content here..."
              />
            </div>

            <button
              className="btn-primary"
              onClick={handleSave}
              disabled={saving || !hasChanges}>
              {saving ? 'Processing with AI...' : 'Save & Embed Resume'}
            </button>

            {saving && savingStep && (
              <div className="saving-steps">
                <p>{savingStep}</p>
                <p className="saving-note">
                  Voyage AI free tier = 3 RPM · Add payment method to remove limit
                </p>
              </div>
            )}

            {sections.length > 0 && (
              <div className="sections-wrapper">
                <p className="sections-label">{chunksCount} sections embedded</p>
                <div className="sections-tags">
                  {sections.map(s => (
                    <span key={s} className="section-tag">{s}</span>
                  ))}
                </div>
              </div>
            )}

            {savedResume && (
              <>
                <p className="resume-preview-label" style={{ marginTop: '28px' }}>
                  Currently saved
                </p>
                <div className="resume-preview">{savedResume}</div>
              </>
            )}
          </>
        )}

        {message && (
          <p className={`form-message ${isError ? 'error' : ''}`}>{message}</p>
        )}
      </div>
    </div>
  );
}
