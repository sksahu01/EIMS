import React from 'react';
import {
  LayoutDashboard, Ticket, PlusCircle, Users, FileBarChart2,
  ShieldAlert
} from 'lucide-react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard',       icon: LayoutDashboard },
  { id: 'tickets',   label: 'Incident Feed',   icon: Ticket           },
  { id: 'submit',    label: 'Submit Incident', icon: PlusCircle       },
  { id: 'users',     label: 'Users & Staff',   icon: Users            },
  { id: 'reports',   label: 'Reports',         icon: FileBarChart2    },
];

export default function Sidebar({ active, onNavigate, isOpen }) {
  return (
    <aside className={`sidebar${isOpen ? ' open' : ''}`}>
      <div className="sidebar-logo">
        <div className="logo-icon">
          <div className="shield-icon">
            <ShieldAlert size={20} color="#fff" />
          </div>
          <h1>EIMS</h1>
        </div>
        <div className="logo-subtitle">Incident Management</div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-title">Main Menu</div>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item${active === id ? ' active' : ''}`}
            onClick={() => onNavigate(id)}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Enterprise EIMS</div>
        <div>v1.0.0 — FastAPI + React</div>
      </div>
    </aside>
  );
}
