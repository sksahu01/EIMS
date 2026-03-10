import React, { useState, useEffect } from 'react';
import { Sun, Moon, LogOut } from 'lucide-react';
import Sidebar from './components/Sidebar';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import LiveTicketFeed from './components/LiveTicketFeed';
import SubmitIncident from './components/SubmitIncident';
import UsersPage from './components/UsersPage';
import ReportsPage from './components/ReportsPage';

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(
    () => localStorage.getItem('eims-theme') || 'dark'
  );
  const [currentUser, setCurrentUser] = useState(() => {
    const stored = sessionStorage.getItem('eims-user');
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('eims-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  const handleLogin = (user) => {
    sessionStorage.setItem('eims-user', JSON.stringify(user));
    setCurrentUser(user);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('eims-user');
    setCurrentUser(null);
    setPage('dashboard');
  };

  // Show login page when not authenticated
  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} theme={theme} onToggleTheme={toggleTheme} />;
  }

  const userInitials = currentUser.full_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const ROLE_COLOR = { Employee: 'var(--blue)', 'IT Staff': 'var(--green)', Admin: 'var(--purple)' };

  const renderPage = () => {
    switch (page) {
      case 'dashboard':   return <Dashboard onNavigate={setPage} />;
      case 'tickets':     return <LiveTicketFeed />;
      case 'submit':      return <SubmitIncident onSuccess={() => setPage('tickets')} currentUser={currentUser} />;
      case 'users':       return <UsersPage />;
      case 'reports':     return <ReportsPage />;
      default:            return <Dashboard onNavigate={setPage} />;
    }
  };

  const pageMeta = {
    dashboard: { title: 'Dashboard', subtitle: 'Overview of all system activity' },
    tickets:   { title: 'Incident Feed', subtitle: 'Live view of all reported incidents' },
    submit:    { title: 'Submit Incident', subtitle: 'Report a new technical issue' },
    users:     { title: 'Users & Staff', subtitle: 'Manage employees and IT staff' },
    reports:   { title: 'Reports & Export', subtitle: 'Generate and download CSV reports' },
  };

  const meta = pageMeta[page] || pageMeta.dashboard;

  return (
    <div className="app-wrapper">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar
        active={page}
        onNavigate={(p) => { setPage(p); setSidebarOpen(false); }}
        isOpen={sidebarOpen}
      />

      <div className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <h2>{meta.title}</h2>
            <p>{meta.subtitle}</p>
          </div>
          <div className="topbar-actions">
            {/* Mobile hamburger */}
            <button
              className="btn btn-secondary"
              style={{ display: 'none' }}
              onClick={() => setSidebarOpen(!sidebarOpen)}
              id="hamburger"
            >
              ☰
            </button>
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="topbar-user">
              <span className="topbar-user-avatar">{userInitials}</span>
              <div className="topbar-user-info">
                <span className="topbar-user-name">{currentUser.full_name.split(' ')[0]}</span>
                <span className="topbar-user-role" style={{ color: ROLE_COLOR[currentUser.role] }}>
                  {currentUser.role}
                </span>
              </div>
            </div>
            <button
              className="btn btn-secondary"
              onClick={handleLogout}
              title="Sign Out"
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <LogOut size={15} /> Sign Out
            </button>
            <button className="btn btn-primary" onClick={() => setPage('submit')}>
              + New Incident
            </button>
          </div>
        </header>

        <main className="page-content">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
