import { useState, useEffect } from 'react';
import './App.css';
import Register from './pages/Register';
import Login from './pages/Login';
import Resume from './pages/Resume';
import Analyze from './pages/Analyze';
import Applications from './pages/Applications';

function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('login');
  const [activeTab, setActiveTab] = useState('resume');
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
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

  if (checkingSession) return null;

  if (user) {
    return (
      <div>
        {/* Header */}
        <div className="app-header">
          <h1 className="app-title">Job Application Agent</h1>
          <div className="app-header-right">
            <span className="app-user-email">{user.email}</span>
            <button className="btn-logout" onClick={handleLogout}>Log out</button>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs-bar">
          <button
            className={`tab-btn ${activeTab === 'resume' ? 'active' : ''}`}
            onClick={() => setActiveTab('resume')}>
            Resume
          </button>
          <button
            className={`tab-btn ${activeTab === 'analyze' ? 'active' : ''}`}
            onClick={() => setActiveTab('analyze')}>
            Analyze JD
          </button>
          <button
            className={`tab-btn ${activeTab === 'applications' ? 'active' : ''}`}
            onClick={() => setActiveTab('applications')}>
            Applications
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'resume' && <Resume />}
        {activeTab === 'analyze' && <Analyze />}
        {activeTab === 'applications' && <Applications />}
      </div>
    );
  }

  return (
    <div className="auth-page-wrapper">
      <div className="auth-shell">
        <h1 className="app-title" style={{ marginBottom: '24px' }}>
          Job Application Agent
        </h1>
        {view === 'login' ? (
          <>
            <Login onAuthSuccess={handleAuthSuccess} />
            <p className="auth-switch">
              No account?{' '}
              <button className="btn-link" onClick={() => setView('register')}>
                Register
              </button>
            </p>
          </>
        ) : (
          <>
            <Register onAuthSuccess={handleAuthSuccess} />
            <p className="auth-switch">
              Already have an account?{' '}
              <button className="btn-link" onClick={() => setView('login')}>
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
