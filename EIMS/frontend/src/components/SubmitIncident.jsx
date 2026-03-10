import React, { useState, useEffect } from 'react';
import { SendHorizonal, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { createIncident } from '../api';

const CATEGORIES = ['General IT', 'Network', 'Hardware', 'Software', 'Email', 'Database', 'Security', 'Onboarding', 'Other'];

const INITIAL = {
  title: '', description: '', priority: 'Medium', category: 'General IT', reporter_id: '',
};

export default function SubmitIncident({ onSuccess, currentUser }) {
  const [form, setForm]       = useState(() => ({
    ...INITIAL,
    reporter_id: currentUser?.id ?? '',
  }));
  const [errors, setErrors]   = useState({});
  const [submitting, setSub]  = useState(false);

  // Keep reporter_id in sync if currentUser changes (e.g. after re-login)
  useEffect(() => {
    if (currentUser?.id) {
      setForm((f) => ({ ...f, reporter_id: currentUser.id }));
    }
  }, [currentUser]);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim() || form.title.length < 5)        e.title       = 'Title must be at least 5 characters.';
    if (!form.description.trim() || form.description.length < 10) e.description = 'Description must be at least 10 characters.';
    if (!form.reporter_id)                                   e.reporter_id = 'Please select a reporter.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSub(true);
    try {
      await createIncident({ ...form, reporter_id: Number(form.reporter_id) });
      toast.success('🎫 Incident submitted successfully!');
      setForm(INITIAL);
      onSuccess?.();
    } catch (err) {
      const msg = err?.response?.data?.detail;
      if (Array.isArray(msg)) {
        const fieldErrors = {};
        msg.forEach((e) => {
          const field = e.loc?.[e.loc.length - 1];
          if (field) fieldErrors[field] = e.msg;
        });
        setErrors(fieldErrors);
      } else if (typeof msg === 'string') {
        toast.error(msg);
      } else {
        // Network / CORS / unknown error — log for debugging
        console.error('Incident submit error:', err);
        toast.error(`Submission failed: ${err?.message || 'Unknown error'}. Check the console for details.`);
      }
    } finally {
      setSub(false);
    }
  };

  const priorityColors = { Low: '#22c55e', Medium: '#eab308', High: '#ef4444' };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      <div className="card card-shadow">
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>
            <SendHorizonal size={18} style={{ verticalAlign: 'middle', marginRight: 8 }} />
            Report an Incident
          </h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Fill out the form below to submit a technical issue to the IT team.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div className="form-group">
            <label className="form-label">Issue Title <span className="required">*</span></label>
            <input
              className="form-input"
              placeholder="e.g. Cannot connect to VPN"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              maxLength={300}
            />
            {errors.title && <span className="form-error"><AlertCircle size={11} /> {errors.title}</span>}
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Description <span className="required">*</span></label>
            <textarea
              className="form-textarea"
              placeholder="Describe the issue in detail – include error messages, steps to reproduce, etc."
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              rows={5}
            />
            {errors.description && <span className="form-error"><AlertCircle size={11} /> {errors.description}</span>}
          </div>

          {/* Priority & Category */}
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Priority <span className="required">*</span></label>
              <select className="form-select" value={form.priority} onChange={(e) => set('priority', e.target.value)}>
                {['Low', 'Medium', 'High'].map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              {/* Priority hint */}
              <div style={{ fontSize: 12, color: priorityColors[form.priority], marginTop: 4, fontWeight: 500 }}>
                {form.priority === 'High' && '⚠ SLA monitoring will activate immediately (30 min threshold)'}
                {form.priority === 'Medium' && '⏱ SLA threshold: 4 hours'}
                {form.priority === 'Low' && '✓ SLA threshold: 24 hours'}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={(e) => set('category', e.target.value)}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Reporter — auto-filled from logged-in user */}
          <div className="form-group">
            <label className="form-label">Reporter (You)</label>
            <input
              className="form-input"
              readOnly
              value={
                currentUser
                  ? `${currentUser.full_name} · ${currentUser.department}`
                  : 'Unknown'
              }
              style={{ opacity: 0.75, cursor: 'not-allowed' }}
            />
          </div>

          {/* Submit */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setForm(INITIAL)}>
              Reset
            </button>
            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              <SendHorizonal size={16} />
              {submitting ? 'Submitting…' : 'Submit Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
