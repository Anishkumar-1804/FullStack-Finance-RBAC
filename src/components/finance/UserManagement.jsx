// ADMIN-only panel: list users, change role/status, create/delete users.
// Calls GET/POST/PATCH/DELETE /api/users endpoints.
import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Edit2, Check, X, ShieldCheck, ToggleLeft, ToggleRight } from 'lucide-react';
import { api } from '../../utils/financeApi';

const ROLES    = ['VIEWER', 'ANALYST', 'ADMIN'];
const STATUSES = ['ACTIVE', 'INACTIVE'];

const EMPTY_FORM = { name: '', email: '', password: '', role: 'VIEWER' };

export default function UserManagement() {
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [saving, setSaving]     = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/users');
      const usersData = res.data?.users || res.users || (Array.isArray(res.data) ? res.data : []);
      setUsers(usersData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function createUser(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/users', form);
      setForm(EMPTY_FORM);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function startEditing(user) {
    setEditingId(user.id);
    setEditForm({ name: user.name, email: user.email, role: user.role });
  }

  async function saveEdit(id) {
    setSaving(true);
    try {
      await api.patch(`/users/${id}`, editForm);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function changeRole(id, role) {
    try {
      await api.patch(`/users/${id}/role`, { role });
      load();
    } catch (err) { alert(err.message); }
  }

  async function toggleStatus(id, current) {
    const status = current === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await api.patch(`/users/${id}/status`, { status });
      load();
    } catch (err) { alert(err.message); }
  }

  async function deleteUser(id) {
    if (!window.confirm('Delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      load();
    } catch (err) { alert(err.message); }
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-gray-500">{users.length} user{users.length !== 1 ? 's' : ''}</p>
        <button
          onClick={() => {
            setShowForm((v) => !v);
            if (editingId) setEditingId(null);
          }}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-pink-600 to-purple-600 text-white text-xs font-semibold rounded-xl hover:opacity-90 transition-opacity min-h-[44px]"
        >
          <Plus className="w-4 h-4" /> {showForm ? 'Cancel' : 'New User'}
        </button>
      </div>

      {/* Create form */}
      {(showForm && !editingId) && (
        <form onSubmit={createUser} className="bg-purple-50 rounded-2xl p-4 mb-4 grid grid-cols-1 sm:grid-cols-2 gap-3 border border-purple-100 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-purple-600 uppercase ml-1">Full Name</label>
            <input required placeholder="Full name" value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-purple-600 uppercase ml-1">Email Address</label>
            <input required type="email" placeholder="Email" value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-purple-600 uppercase ml-1">Password</label>
            <input required type="password" placeholder="Password" value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-purple-600 uppercase ml-1">Initial Role</label>
            <select value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 bg-white transition-all">
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2 flex justify-end pt-2">
            <button type="submit" disabled={saving}
              className="px-8 py-2 bg-gradient-to-r from-pink-600 to-purple-600 text-white text-sm font-bold rounded-xl hover:opacity-90 disabled:opacity-60 shadow-lg shadow-purple-200 transition-all active:scale-95">
              {saving ? 'Creating…' : 'Create User'}
            </button>
          </div>
        </form>
      )}

      {error && <p className="text-rose-600 text-sm mb-3 bg-rose-50 p-2 rounded-lg border border-rose-100">{error}</p>}

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-sm bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50/50 text-[10px] text-gray-400 uppercase tracking-widest border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-left font-bold">User</th>
              <th className="px-6 py-4 text-left font-bold">Role</th>
              <th className="px-6 py-4 text-left font-bold">Status</th>
              <th className="px-6 py-4 text-right font-bold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={4} className="text-center py-20 text-gray-400 font-medium">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-8 h-8 border-4 border-purple-100 border-t-purple-500 rounded-full animate-spin"></div>
                  Loading directory...
                </div>
              </td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={4} className="text-center py-20 text-gray-400">No users found.</td></tr>
            ) : users.map((u) => (
              <tr key={u.id} className={`hover:bg-gray-50/50 transition-colors ${editingId === u.id ? 'bg-purple-50/30' : ''}`}>
                <td className="px-6 py-4">
                  {editingId === u.id ? (
                    <div className="space-y-2">
                      <input 
                        value={editForm.name}
                        onChange={(e) => setEditForm(f => ({...f, name: e.target.value}))}
                        className="w-full border border-purple-200 rounded-lg px-2 py-1 text-sm focus:ring-2 focus:ring-purple-300 outline-none"
                      />
                      <input 
                        value={editForm.email}
                        onChange={(e) => setEditForm(f => ({...f, email: e.target.value}))}
                        className="w-full border border-purple-200 rounded-lg px-2 py-1 text-xs text-gray-500 focus:ring-2 focus:ring-purple-300 outline-none"
                      />
                    </div>
                  ) : (
                    <div>
                      <p className="font-bold text-gray-800">{u.name}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                    </div>
                  )}
                </td>
                <td className="px-6 py-4">
                  <select
                    value={editingId === u.id ? editForm.role : u.role}
                    onChange={(e) => {
                      if (editingId === u.id) {
                        setEditForm(f => ({...f, role: e.target.value}));
                      } else {
                        changeRole(u.id, e.target.value);
                      }
                    }}
                    className={`border rounded-lg px-2 py-1 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-300 bg-white transition-all ${
                      editingId === u.id ? 'border-purple-300' : 'border-gray-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => toggleStatus(u.id, u.status)}
                    className="group relative flex items-center justify-center focus:outline-none"
                    aria-label={`Toggle status for ${u.name}`}
                  >
                    <div className={`w-10 h-5 rounded-full transition-colors duration-300 ease-in-out ${
                      u.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-gray-300'
                    }`}>
                      <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ease-in-out ${
                        u.status === 'ACTIVE' ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                    </div>
                    <span className={`ml-2 text-[10px] font-bold uppercase tracking-tight duration-300 ${
                      u.status === 'ACTIVE' ? 'text-emerald-600' : 'text-gray-400'
                    }`}>
                      {u.status}
                    </span>
                  </button>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    {editingId === u.id ? (
                      <>
                        <button
                          onClick={() => saveEdit(u.id)}
                          disabled={saving}
                          className="p-2 rounded-xl text-emerald-600 hover:bg-emerald-50 transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center border border-emerald-100"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center border border-gray-100"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => startEditing(u)}
                          className="p-2 rounded-xl text-purple-600 hover:bg-purple-50 transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center border border-purple-50"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteUser(u.id)}
                          className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center border border-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

