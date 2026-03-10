import React, { useState } from 'react';
import { X } from 'lucide-react';

const STATUS_OPTIONS = ['Open', 'In Progress', 'Resolved', 'Closed'];
const PRIORITY_OPTIONS = ['Low', 'Medium', 'High'];
const CATEGORIES = ['General IT', 'Network', 'Hardware', 'Software', 'Email', 'Database', 'Security', 'Onboarding', 'Other'];

export default function EditIncidentModal({ incident, users, onClose, onSave }) {
  const [form, setForm] = useState({
    title:            incident.title,
    description:      incident.description,
    priority:         incident.priority,
    status:           incident.status,
    category:         incident.category || 'General IT',
    assignee_id:      incident.assignee_id || '',
    resolution_notes: incident.resolution_notes || '',
  });
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form };
    if (payload.assignee_id === '') delete payload.assignee_id;
    else payload.assignee_id = Number(payload.assignee_id);
    await onSave(incident.id, payload);
    setSaving(false);
  };

  const itStaff = users.filter((u) => u.role === 'IT Staff' || u.role === 'Admin');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Edit Incident #{incident.id}</h3>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Title <span className="required">*</span></label>
            <input className="form-input" value={form.title} onChange={(e) => set('title', e.target.value)} required minLength={5} />
          </div>

          <div className="form-group">
            <label className="form-label">Description <span className="required">*</span></label>
            <textarea className="form-textarea" value={form.description} onChange={(e) => set('description', e.target.value)} required minLength={10} />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-select" value={form.priority} onChange={(e) => set('priority', e.target.value)}>
                {PRIORITY_OPTIONS.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={(e) => set('status', e.target.value)}>
                {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={(e) => set('category', e.target.value)}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Assign To</label>
              <select className="form-select" value={form.assignee_id} onChange={(e) => set('assignee_id', e.target.value)}>
                <option value="">Unassigned</option>
                {itStaff.map((u) => (
                  <option key={u.id} value={u.id}>{u.full_name} ({u.role})</option>
                ))}
              </select>
            </div>
          </div>

          {(form.status === 'Resolved' || form.status === 'Closed') && (
            <div className="form-group">
              <label className="form-label">Resolution Notes</label>
              <textarea className="form-textarea" placeholder="Describe how the issue was resolved..." value={form.resolution_notes} onChange={(e) => set('resolution_notes', e.target.value)} />
            </div>
          )}

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
