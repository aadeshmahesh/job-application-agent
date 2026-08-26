import { useState, useEffect } from 'react';
import './App.css';
import Register from './pages/Register';
import Login from './pages/Login';
import Resume from './pages/Resume';

function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('login'); // 'login' | 'register'
  const [checkingSession, setCheckingSession] = useState(true);

  // On app load, check if a session already exists in localStorage
  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setCheckingSession(false);
  }, []);

  function handleAuthSuccess(data) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setView('login');
  }

  const linkButtonStyle = {
    background: 'none',
    border: 'none',
    color: 'var(--accent)',
    cursor: 'pointer',
    textDecoration: 'underline',
    fontFamily: 'var(--font-body)',
    fontSize: '14px',
  };

  // Avoid a flash of the login screen while we check localStorage
  if (checkingSession) {
    return null;
  }

  // Logged in — show resume view
  if (user) {
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', maxWidth: '780px', width: '100%' }}>
          <h1 style={{ fontSize: '22px' }}>Job Application Agent</h1>
          <button onClick={handleLogout} style={linkButtonStyle}>
            Log out
          </button>
        </div>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '13px', marginBottom: '16px' }}>
          Logged in as {user.email}
        </p>
        <Resume />
      </div>
    );
  }

  // Logged out — show login or register
  return (
    <div className="auth-page-wrapper">
      <div>
        <h1 style={{ marginBottom: '24px' }}>Job Application Agent</h1>
        {view === 'login' ? (
          <>
            <Login onAuthSuccess={handleAuthSuccess} />
            <p style={{ textAlign: 'center', marginTop: '16px', color: 'var(--text-muted)', fontSize: '14px' }}>
              No account?{' '}
              <button onClick={() => setView('register')} style={linkButtonStyle}>
                Register
              </button>
            </p>
          </>
        ) : (
          <>
            <Register onAuthSuccess={handleAuthSuccess} />
            <p style={{ textAlign: 'center', marginTop: '16px', color: 'var(--text-muted)', fontSize: '14px' }}>
              Already have an account?{' '}
              <button onClick={() => setView('login')} style={linkButtonStyle}>
                Log in
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
