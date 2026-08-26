import { useState, useEffect } from 'react';
import './App.css';
import Register from './pages/Register';
import Login    from './pages/Login';
import Resume   from './pages/Resume';
import Analyze  from './pages/Analyze';

function App() {
  const [user,            setUser]            = useState(null);
  const [view,            setView]            = useState('login');
  const [activeTab,       setActiveTab]       = useState('resume');
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    const token      = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (token && storedUser) {
      try { setUser(JSON.parse(storedUser)); }
      catch { localStorage.removeItem('token'); localStorage.removeItem('user'); }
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
    setActiveTab('resume');
  }

  const linkStyle = {
    background: 'none', border: 'none',
    color: 'var(--accent)', cursor: 'pointer',
    textDecoration: 'underline',
    fontFamily: 'var(--font-body)', fontSize: '14px',
  };

  const tabStyle = (active) => ({
    padding: '8px 20px', borderRadius: '6px',
    border: 'none', cursor: 'pointer',
    fontSize: '13px', fontWeight: 600,
    background: active ? '#4F46E5' : 'transparent',
    color:      active ? 'white'   : 'var(--text-muted)',
    transition: 'all 0.15s',
  });

  if (checkingSession) return null;

  if (user) {
    return (
      <div>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', marginBottom: '8px',
          maxWidth: '780px', width: '100%' }}>
          <h1 style={{ fontSize: '22px' }}>Job Application Agent</h1>
          <button onClick={handleLogout} style={linkStyle}>Log out</button>
        </div>

        <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)',
          fontSize: '13px', marginBottom: '16px' }}>
          Logged in as {user.email}
        </p>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '24px',
          background: '#F3F4F6', borderRadius: '8px',
          padding: '4px', width: 'fit-content' }}>
          <button style={tabStyle(activeTab === 'resume')}
            onClick={() => setActiveTab('resume')}>
            📄 Resume
          </button>
          <button style={tabStyle(activeTab === 'analyze')}
            onClick={() => setActiveTab('analyze')}>
            🎯 Analyze JD
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'resume'  && <Resume />}
        {activeTab === 'analyze' && <Analyze />}
      </div>
    );
  }

  return (
    <div className="auth-page-wrapper">
      <div>
        <h1 style={{ marginBottom: '24px' }}>Job Application Agent</h1>
        {view === 'login' ? (
          <>
            <Login onAuthSuccess={handleAuthSuccess} />
            <p style={{ textAlign: 'center', marginTop: '16px',
              color: 'var(--text-muted)', fontSize: '14px' }}>
              No account?{' '}
              <button onClick={() => setView('register')} style={linkStyle}>
                Register
              </button>
            </p>
          </>
        ) : (
          <>
            <Register onAuthSuccess={handleAuthSuccess} />
            <p style={{ textAlign: 'center', marginTop: '16px',
              color: 'var(--text-muted)', fontSize: '14px' }}>
              Already have an account?{' '}
              <button onClick={() => setView('login')} style={linkStyle}>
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
