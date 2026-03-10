import React, { useState, useEffect } from 'react';
import { Users, PlusCircle, X, Shield, Briefcase, Pencil, UserX, UserCheck, Eye, EyeOff, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { getUsers, createUser, updateUser, deactivateUser } from '../api';
import { TEST_USERS } from '../data/testUsers';

const BLANK   = { username: '', email: '', full_name: '', department: 'Engineering', role: 'Employee', password: '' };
const DEPTS   = ['Engineering', 'Finance', 'HR', 'IT', 'Marketing', 'Operations', 'Sales', 'Other'];
const ROLES   = ['Employee', 'IT Staff', 'Admin'];
const RC      = { Employee: 'var(--blue)', 'IT Staff': 'var(--green)', Admin: 'var(--purple)' };

function initials(name) {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

/* Merge TEST_USERS (local login data) with API users.
   TEST_USERS take precedence for matching IDs; extra API users are appended. */
function mergeUsers(apiUsers) {
  const testIds = new Set(TEST_USERS.map(u => u.id));
  const apiMap  = Object.fromEntries(apiUsers.map(u => [u.id, u]));

  const merged = TEST_USERS.map(tu => ({
    ...tu,
    // pull is_active from API if the record exists there
    is_active: apiMap[tu.id]?.is_active ?? tu.is_active,
  }));

  // append API users not in TEST_USERS
  for (const au of apiUsers) {
    if (!testIds.has(au.id)) merged.push(au);
  }
  return merged;
}

export default function UsersPage() {
  const [users,       setUsers]       = useState(() => TEST_USERS);
  const [loading,     setLoading]     = useState(true);
  const [showCreate,  setShowCreate]  = useState(false);
  const [editTarget,  setEditTarget]  = useState(null);   // user object being edited
  const [form,        setForm]        = useState(BLANK);
  const [saving,      setSaving]      = useState(false);
  const [showPwd,     setShowPwd]     = useState({});     // { [userId]: bool }

  /* ── Load & merge ─────────────────────────────────────────────────────── */
  const load = async () => {
    setLoading(true);
    try {
      const apiUsers = await getUsers();
      setUsers(mergeUsers(apiUsers));
    } catch {
      // API unreachable — still show TEST_USERS
      setUsers(TEST_USERS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const field = (k, v) => setForm(f => ({ ...f, [k]: v }));

  /* ── Open edit modal ──────────────────────────────────────────────────── */
  const openEdit = (u) => {
    setEditTarget(u);
    setForm({
      full_name:  u.full_name,
      username:   u.username,
      email:      u.email,
      department: u.department,
      role:       u.role,
      password:   u.password || '',
    });
  };

  const closeEdit = () => { setEditTarget(null); setForm(BLANK); };

  /* ── Save edit ────────────────────────────────────────────────────────── */
  const handleEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Try backend PATCH (may differ if DB has different record)
      try {
        await updateUser(editTarget.id, {
          full_name:  form.full_name,
          email:      form.email,
          department: form.department,
          role:       form.role,
        });
      } catch (_) { /* silently skip if backend id doesn't match */ }

      // Always update local state (keeps UI in sync with login data)
      setUsers(prev => prev.map(u =>
        u.id === editTarget.id
          ? { ...u, ...form }
          : u
      ));
      toast.success(`✏️ "${form.full_name}" updated.`);
      closeEdit();
    } finally {
      setSaving(false);
    }
  };

  /* ── Create new user ─────────────────────────────────────────────────── */
  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const u = await createUser({
        full_name:  form.full_name,
        username:   form.username,
        email:      form.email,
        department: form.department,
        role:       form.role,
      });
      setUsers(prev => [...prev, { ...u, password: form.password }]);
      toast.success(`✅ User "${u.full_name}" created!`);
      setShowCreate(false);
      setForm(BLANK);
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Failed to create user.');
    } finally {
      setSaving(false);
    }
  };

  /* ── Toggle active ───────────────────────────────────────────────────── */
  const toggleActive = async (u) => {
    try {
      if (u.is_active) {
        await deactivateUser(u.id);
        toast.success(`🔒 ${u.full_name} deactivated.`);
      } else {
        await updateUser(u.id, { is_active: true });
        toast.success(`✅ ${u.full_name} reactivated.`);
      }
    } catch (_) { /* backend id mismatch ok — still update UI */ }
    setUsers(prev => prev.map(x => x.id === u.id ? { ...x, is_active: !x.is_active } : x));
  };

  const togglePwd = (id) => setShowPwd(p => ({ ...p, [id]: !p[id] }));

  /* ── Render ──────────────────────────────────────────────────────────── */
  return (
    <div>
      {/* Header row */}
      <div className="flex-between mb-16" style={{ flexWrap: 'wrap', gap: 12 }}>
        <h3 className="section-title" style={{ margin: 0 }}>
          <Users size={18} /> Users & Staff
          <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 400 }}>
            &nbsp;({users.length})
          </span>
        </h3>
        <button className="btn btn-primary" onClick={() => { setShowCreate(true); setForm(BLANK); }}>
          <PlusCircle size={15} /> Add User
        </button>
      </div>

      {loading ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Password</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    {/* Avatar + Name */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{
                          width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                          background: 'linear-gradient(135deg, var(--accent), #818cf8)',
                          color: '#fff', fontSize: 11, fontWeight: 700,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          {initials(u.full_name)}
                        </span>
                        <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>
                          {u.full_name}
                        </span>
                      </div>
                    </td>

                    {/* Username */}
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)', fontSize: 13 }}>
                      @{u.username}
                    </td>

                    {/* Email */}
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{u.email}</td>

                    {/* Password (masked, revealable) */}
                    <td>
                      {u.password ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <code style={{
                            fontSize: 12, background: 'var(--bg-primary)',
                            padding: '2px 6px', borderRadius: 4,
                            color: 'var(--text-secondary)', letterSpacing: showPwd[u.id] ? 0 : 2,
                          }}>
                            {showPwd[u.id] ? u.password : '••••••••'}
                          </code>
                          <button
                            onClick={() => togglePwd(u.id)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer',
                              color: 'var(--text-muted)', padding: 0, display: 'flex' }}
                            title={showPwd[u.id] ? 'Hide' : 'Reveal'}
                          >
                            {showPwd[u.id] ? <EyeOff size={13} /> : <Eye size={13} />}
                          </button>
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>
                      )}
                    </td>

                    {/* Department */}
                    <td>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        <Briefcase size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        {u.department}
                      </span>
                    </td>

                    {/* Role */}
                    <td>
                      <span className="badge" style={{
                        background: `${RC[u.role] || 'var(--accent)'}18`,
                        color: RC[u.role] || 'var(--accent)',
                        border: `1px solid ${RC[u.role] || 'var(--accent)'}40`,
                      }}>
                        {u.role === 'Admin' && <Shield size={9} />} {u.role}
                      </span>
                    </td>

                    {/* Status */}
                    <td>
                      <span className={`badge ${u.is_active ? 'badge-resolved' : 'badge-closed'}`}>
                        {u.is_active ? '● Active' : '○ Inactive'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '5px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
                          onClick={() => openEdit(u)}
                          title="Edit user"
                        >
                          <Pencil size={12} /> Edit
                        </button>
                        <button
                          className="btn btn-secondary"
                          style={{
                            padding: '5px 10px', fontSize: 12,
                            display: 'flex', alignItems: 'center', gap: 4,
                            color: u.is_active ? 'var(--red)' : 'var(--green)',
                            borderColor: u.is_active ? 'var(--red)' : 'var(--green)',
                          }}
                          onClick={() => toggleActive(u)}
                          title={u.is_active ? 'Deactivate' : 'Reactivate'}
                        >
                          {u.is_active ? <UserX size={12} /> : <UserCheck size={12} />}
                          {u.is_active ? 'Deactivate' : 'Reactivate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Edit User Modal ─────────────────────────────────────────────── */}
      {editTarget && (
        <div className="modal-overlay" onClick={closeEdit}>
          <div className="modal" style={{ maxWidth: 520 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Pencil size={17} /> Edit User
                <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 400 }}>
                  — {editTarget.full_name}
                </span>
              </h3>
              <button className="modal-close" onClick={closeEdit}><X size={20} /></button>
            </div>

            <form onSubmit={handleEdit}>
              {/* Avatar preview */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 0 16px' }}>
                <span style={{
                  width: 48, height: 48, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--accent), #818cf8)',
                  color: '#fff', fontSize: 16, fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {initials(form.full_name || editTarget.full_name)}
                </span>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
                    {form.full_name || editTarget.full_name}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    @{form.username || editTarget.username}
                  </div>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Full Name <span className="required">*</span></label>
                  <input className="form-input" value={form.full_name}
                    onChange={e => field('full_name', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input className="form-input" value={form.username}
                    onChange={e => field('username', e.target.value)}
                    style={{ color: 'var(--text-muted)' }} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email <span className="required">*</span></label>
                <input className="form-input" type="email" value={form.email}
                  onChange={e => field('email', e.target.value)} required />
              </div>

              {/* Password field */}
              <div className="form-group" style={{ position: 'relative' }}>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <KeyRound size={13} /> Login Password
                </label>
                <input
                  className="form-input"
                  type={showPwd['edit'] ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => field('password', e.target.value)}
                  placeholder="Leave unchanged to keep current password"
                  style={{ paddingRight: 40 }}
                />
                <button type="button"
                  style={{ position: 'absolute', right: 12, bottom: 11, background: 'none',
                    border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}
                  onClick={() => togglePwd('edit')}
                >
                  {showPwd['edit'] ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select className="form-select" value={form.department}
                    onChange={e => field('department', e.target.value)}>
                    {DEPTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="form-select" value={form.role}
                    onChange={e => field('role', e.target.value)}>
                    {ROLES.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeEdit}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : '✓ Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Create User Modal ───────────────────────────────────────────── */}
      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal" style={{ maxWidth: 520 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3><PlusCircle size={17} /> Add New User</h3>
              <button className="modal-close" onClick={() => setShowCreate(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Full Name <span className="required">*</span></label>
                  <input className="form-input" value={form.full_name}
                    onChange={e => field('full_name', e.target.value)} required placeholder="Jane Doe" />
                </div>
                <div className="form-group">
                  <label className="form-label">Username <span className="required">*</span></label>
                  <input className="form-input" value={form.username}
                    onChange={e => field('username', e.target.value)} required minLength={3} placeholder="jane.doe" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Email <span className="required">*</span></label>
                <input className="form-input" type="email" value={form.email}
                  onChange={e => field('email', e.target.value)} required placeholder="jane@company.com" />
              </div>
              <div className="form-group" style={{ position: 'relative' }}>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <KeyRound size={13} /> Password
                </label>
                <input
                  className="form-input"
                  type={showPwd['new'] ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => field('password', e.target.value)}
                  placeholder="Set login password"
                  style={{ paddingRight: 40 }}
                />
                <button type="button"
                  style={{ position: 'absolute', right: 12, bottom: 11, background: 'none',
                    border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}
                  onClick={() => togglePwd('new')}
                >
                  {showPwd['new'] ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select className="form-select" value={form.department}
                    onChange={e => field('department', e.target.value)}>
                    {DEPTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="form-select" value={form.role}
                    onChange={e => field('role', e.target.value)}>
                    {ROLES.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Creating…' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
