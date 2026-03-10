import React from 'react';
import { X, Edit3, User, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';

export default function IncidentDetailModal({ incident: inc, onClose, onEdit, onCloseTicket }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 660 }}>
        <div className="modal-header">
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
              Incident #{inc.id}
            </div>
            <h3>{inc.title}</h3>
          </div>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>

        {/* Badges row */}
        <div className="flex-center gap-8 mb-16">
          <PriorityBadge priority={inc.priority} />
          <StatusBadge status={inc.status} />
          {inc.sla_breached && (
            <span className="badge badge-sla"><AlertTriangle size={10} /> SLA Breached</span>
          )}
          <span className="badge" style={{ background: 'rgba(99,102,241,0.1)', color: 'var(--accent)', border: '1px solid rgba(99,102,241,0.2)' }}>
            {inc.category}
          </span>
        </div>

        {/* Description */}
        <div style={{ marginBottom: 20 }}>
          <div className="meta-key" style={{ marginBottom: 6 }}>Description</div>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            {inc.description}
          </p>
        </div>

        <hr className="divider" />

        {/* Meta grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="meta-item">
            <span className="meta-key"><User size={11} style={{ verticalAlign: 'middle' }} /> Reporter</span>
            <span className="meta-val">{inc.reporter?.full_name || '—'}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{inc.reporter?.email}</span>
          </div>
          <div className="meta-item">
            <span className="meta-key">Assignee</span>
            <span className="meta-val">{inc.assignee?.full_name || 'Unassigned'}</span>
            {inc.assignee && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{inc.assignee.email}</span>}
          </div>
          <div className="meta-item">
            <span className="meta-key"><Clock size={11} style={{ verticalAlign: 'middle' }} /> Created</span>
            <span className="meta-val">
              {format(new Date(inc.created_at), 'MMM d, yyyy HH:mm')}
            </span>
          </div>
          <div className="meta-item">
            <span className="meta-key">Last Updated</span>
            <span className="meta-val">
              {format(new Date(inc.updated_at), 'MMM d, yyyy HH:mm')}
            </span>
          </div>
          {inc.resolved_at && (
            <div className="meta-item">
              <span className="meta-key">Resolved At</span>
              <span className="meta-val">{format(new Date(inc.resolved_at), 'MMM d, yyyy HH:mm')}</span>
            </div>
          )}
        </div>

        {inc.resolution_notes && (
          <>
            <hr className="divider" />
            <div>
              <div className="meta-key" style={{ marginBottom: 6 }}>Resolution Notes</div>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                {inc.resolution_notes}
              </p>
            </div>
          </>
        )}

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Dismiss</button>
          {inc.status !== 'Closed' && (
            <button
              className="btn btn-sm"
              style={{ background: 'rgba(100,116,139,0.12)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
              onClick={onCloseTicket}
            >
              <CheckCircle2 size={14} /> Mark Closed
            </button>
          )}
          <button className="btn btn-primary" onClick={onEdit}>
            <Edit3 size={14} /> Edit Incident
          </button>
        </div>
      </div>
    </div>
  );
}
