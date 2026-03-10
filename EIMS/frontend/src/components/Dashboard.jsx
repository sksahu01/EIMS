import React, { useEffect, useState, useCallback } from 'react';
import {
  Ticket, AlertTriangle, CheckCircle2, Clock, TrendingUp, RefreshCw
} from 'lucide-react';
import { getDashboardStats, getIncidents } from '../api';
import { formatDistanceToNow } from 'date-fns';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';

const STAT_CONFIG = [
  { key: 'total_incidents',       label: 'Total Incidents', icon: Ticket,        color: '#6366f1', bg: 'rgba(99,102,241,0.12)' },
  { key: 'open_incidents',        label: 'Open',            icon: AlertTriangle, color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
  { key: 'in_progress_incidents', label: 'In Progress',     icon: Clock,         color: '#f97316', bg: 'rgba(249,115,22,0.12)' },
  { key: 'resolved_incidents',    label: 'Resolved',        icon: CheckCircle2,  color: '#22c55e', bg: 'rgba(34,197,94,0.12)'  },
  { key: 'high_priority_open',    label: 'High Priority',   icon: AlertTriangle, color: '#ef4444', bg: 'rgba(239,68,68,0.12)'  },
  { key: 'sla_breached_count',    label: 'SLA Breached',    icon: TrendingUp,    color: '#a855f7', bg: 'rgba(168,85,247,0.12)' },
];

export default function Dashboard({ onNavigate }) {
  const [stats, setStats]     = useState(null);
  const [recent, setRecent]   = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, r] = await Promise.all([
        getDashboardStats(),
        getIncidents({ limit: 6 }),
      ]);
      setStats(s);
      setRecent(r);
    } catch {
      // backend not available yet
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 30000); // auto-refresh every 30s
    return () => clearInterval(id);
  }, [load]);

  return (
    <div>
      {/* Stats */}
      <div className="flex-between mb-16" style={{ flexWrap: 'wrap', gap: 12 }}>
        <h3 className="section-title" style={{ margin: 0 }}>
          <TrendingUp size={18} /> Live Statistics
        </h3>
        <button className="btn btn-secondary btn-sm" onClick={load} disabled={loading}>
          <RefreshCw size={13} style={loading ? { animation: 'spin 0.7s linear infinite' } : {}} />
          Refresh
        </button>
      </div>

      {loading && !stats ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : (
        <>
          <div className="stat-grid">
            {STAT_CONFIG.map(({ key, label, icon: Icon, color, bg }) => (
              <div
                className="stat-card"
                key={key}
                style={{ '--stat-color': color, '--stat-bg': bg }}
              >
                <div className="stat-icon">
                  <Icon size={18} color={color} />
                </div>
                <div className="stat-value">{stats?.[key] ?? '–'}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>

          {/* SLA Alert Banner */}
          {stats?.sla_breached_count > 0 && (
            <div style={{
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 'var(--radius)',
              padding: '14px 20px',
              display: 'flex', alignItems: 'center', gap: 12,
              marginBottom: 24
            }}>
              <AlertTriangle size={20} color="#ef4444" />
              <div>
                <div style={{ fontWeight: 600, color: '#ef4444', fontSize: 14 }}>
                  SLA Breach Alert — {stats.sla_breached_count} ticket{stats.sla_breached_count > 1 ? 's' : ''} exceeded response time
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  High-priority incidents require immediate attention. Check the Incident Feed for details.
                </div>
              </div>
              <button className="btn btn-danger btn-sm" style={{ marginLeft: 'auto' }} onClick={() => onNavigate('tickets')}>
                View Now
              </button>
            </div>
          )}

          {/* Recent Incidents */}
          <div className="section-title">
            <Ticket size={16} /> Recent Incidents
          </div>
          <div className="card" style={{ padding: 0 }}>
            {recent.length === 0 ? (
              <div className="empty-state">
                <Ticket size={40} />
                <h4>No incidents yet</h4>
                <p>Submit an incident to get started.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Title</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Reporter</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((inc) => (
                      <tr key={inc.id}>
                        <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>#{inc.id}</td>
                        <td className="td-title">
                          {inc.title}
                          <small>{inc.category}</small>
                        </td>
                        <td><PriorityBadge priority={inc.priority} /></td>
                        <td><StatusBadge status={inc.status} /></td>
                        <td>{inc.reporter?.full_name || '—'}</td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                          {formatDistanceToNow(new Date(inc.created_at), { addSuffix: true })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div style={{ marginTop: 12, textAlign: 'right' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('tickets')}>
              View All Incidents →
            </button>
          </div>
        </>
      )}
    </div>
  );
}
