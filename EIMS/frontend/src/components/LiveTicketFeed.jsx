import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw, Search, Trash2, Edit3, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getIncidents, deleteIncident, getUsers, updateIncident } from '../api';
import { formatDistanceToNow, format } from 'date-fns';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';
import IncidentDetailModal from './IncidentDetailModal';
import EditIncidentModal from './EditIncidentModal';

const PRIORITY_COLORS = { High: '#ef4444', Medium: '#eab308', Low: '#22c55e' };

export default function LiveTicketFeed() {
  const [incidents, setIncidents] = useState([]);
  const [users, setUsers]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState({ status: '', priority: '' });
  const [search, setSearch]       = useState('');
  const [selected, setSelected]   = useState(null);
  const [editing, setEditing]     = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [inc, u] = await Promise.all([getIncidents(), getUsers()]);
      setIncidents(inc);
      setUsers(u);
    } catch {
      toast.error('Failed to load incidents. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 15000); // live refresh every 15s
    return () => clearInterval(id);
  }, [load]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this incident?')) return;
    try {
      await deleteIncident(id);
      setIncidents((p) => p.filter((i) => i.id !== id));
      toast.success('Incident deleted.');
    } catch {
      toast.error('Failed to delete incident.');
    }
  };

  const handleClose = async (inc) => {
    if (inc.status === 'Closed') return;
    if (!window.confirm(`Close ticket #${inc.id} "${inc.title}"?\nThis marks it as Closed and cannot be reopened from here.`)) return;
    try {
      const updated = await updateIncident(inc.id, { status: 'Closed' });
      setIncidents((p) => p.map((i) => (i.id === inc.id ? updated : i)));
      if (selected?.id === inc.id) setSelected(updated);
      toast.success(`🔒 Ticket #${inc.id} closed.`);
    } catch (e) {
      toast.error(e?.response?.data?.detail || 'Failed to close ticket.');
    }
  };

  const handleSave = async (id, data) => {
    try {
      const updated = await updateIncident(id, data);
      setIncidents((p) => p.map((i) => (i.id === id ? updated : i)));
      toast.success('Incident updated!');
      setEditing(null);
    } catch (e) {
      toast.error(e?.response?.data?.detail || 'Update failed.');
    }
  };

  const filtered = incidents.filter((inc) => {
    const matchStatus   = !filter.status   || inc.status   === filter.status;
    const matchPriority = !filter.priority || inc.priority === filter.priority;
    const matchSearch   = !search || inc.title.toLowerCase().includes(search.toLowerCase()) ||
                          inc.description.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchPriority && matchSearch;
  });

  return (
    <div>
      {/* Header */}
      <div className="feed-header">
        <div className="flex-center gap-12">
          <h3 className="section-title" style={{ margin: 0 }}>Incident Feed</h3>
          <span className="live-dot">LIVE</span>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            {filtered.length} ticket{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={load} disabled={loading}>
          <RefreshCw size={13} style={loading ? { animation: 'spin 0.7s linear infinite' } : {}} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="search-input-wrap">
          <Search size={14} />
          <input
            className="search-input"
            placeholder="Search incidents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="filter-select" value={filter.status} onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))}>
          <option value="">All Statuses</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>
        <select className="filter-select" value={filter.priority} onChange={(e) => setFilter((f) => ({ ...f, priority: e.target.value }))}>
          <option value="">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        {(filter.status || filter.priority || search) && (
          <button className="btn btn-secondary btn-sm" onClick={() => { setFilter({ status: '', priority: '' }); setSearch(''); }}>
            Clear
          </button>
        )}
      </div>

      {/* Ticket List */}
      {loading && incidents.length === 0 ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <Search size={40} />
          <h4>No incidents found</h4>
          <p>Try adjusting your filters or submit a new incident.</p>
        </div>
      ) : (
        filtered.map((inc) => (
          <div
            key={inc.id}
            className="ticket-card"
            style={{ '--priority-color': PRIORITY_COLORS[inc.priority] }}
            onClick={() => setSelected(inc)}
          >
            <div className="ticket-top">
              <div>
                <div className="ticket-title">#{inc.id} — {inc.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                  {inc.description.slice(0, 100)}{inc.description.length > 100 ? '…' : ''}
                </div>
              </div>
              <div className="ticket-badges" onClick={(e) => e.stopPropagation()}>
                {inc.sla_breached && <span className="badge badge-sla">⚠ SLA</span>}
                <PriorityBadge priority={inc.priority} />
                <StatusBadge status={inc.status} />
                {inc.status !== 'Closed' && (
                  <button
                    className="btn btn-sm"
                    title="Mark as Closed"
                    style={{ background: 'rgba(100,116,139,0.12)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
                    onClick={(e) => { e.stopPropagation(); handleClose(inc); }}
                  >
                    <CheckCircle2 size={13} /> Close
                  </button>
                )}
                <button
                  className="btn btn-secondary btn-sm"
                  title="Edit"
                  onClick={(e) => { e.stopPropagation(); setEditing(inc); }}
                >
                  <Edit3 size={13} />
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  title="Delete"
                  onClick={(e) => { e.stopPropagation(); handleDelete(inc.id); }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
            <div className="ticket-meta">
              <span>📂 {inc.category}</span>
              <span>👤 {inc.reporter?.full_name || '—'}</span>
              {inc.assignee && <span>🔧 {inc.assignee.full_name}</span>}
              <span>🕐 {formatDistanceToNow(new Date(inc.created_at), { addSuffix: true })}</span>
            </div>
          </div>
        ))
      )}

      {/* Modals */}
      {selected && (
        <IncidentDetailModal
          incident={selected}
          onClose={() => setSelected(null)}
          onEdit={() => { setEditing(selected); setSelected(null); }}
          onCloseTicket={() => handleClose(selected)}
        />
      )}
      {editing && (
        <EditIncidentModal
          incident={editing}
          users={users}
          onClose={() => setEditing(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
