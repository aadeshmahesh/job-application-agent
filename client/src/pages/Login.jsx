import { useState } from 'react';
import { apiFetch } from '../api/client';

function Login({ onAuthSuccess }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const data = await apiFetch('/api/users/login', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      onAuthSuccess(data);
    } catch (err) {
      setIsError(true);
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="status-pill">
        <span className="status-dot"></span>
        Agent online
      </div>
      <div className="auth-card">
        <h2>Log in</h2>
        <p className="auth-subtitle">Access your job application agent.</p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Email</label>
            <input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" name="password" placeholder="••••••••" value={form.password} onChange={handleChange} required />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>
        {message && <p className={`form-message ${isError ? 'error' : ''}`}>{message}</p>}
      </div>
    </div>
  );
}

export default Login;
