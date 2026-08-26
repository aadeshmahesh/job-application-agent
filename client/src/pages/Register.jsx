import { useState } from 'react';
import { apiFetch } from '../api/client';

function Register({ onAuthSuccess }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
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
      // Step 1: register the user
      await apiFetch('/api/users/register', {
        method: 'POST',
        body: JSON.stringify(form),
      });

      // Step 2: log them in immediately so they land on the resume page
      const loginData = await apiFetch('/api/users/login', {
        method: 'POST',
        body: JSON.stringify({ email: form.email, password: form.password }),
      });

      onAuthSuccess(loginData);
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
        <h2>Create account</h2>
        <p className="auth-subtitle">Set up access to your job application agent.</p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Name</label>
            <input name="name" placeholder="Mahesh" value={form.name} onChange={handleChange} required />
          </div>
          <div className="field">
            <label>Email</label>
            <input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" name="password" placeholder="••••••••" value={form.password} onChange={handleChange} required />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        {message && <p className={`form-message ${isError ? 'error' : ''}`}>{message}</p>}
      </div>
    </div>
  );
}

export default Register;
