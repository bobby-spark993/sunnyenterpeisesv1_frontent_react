import { useState, useEffect, useCallback } from 'react';
import adminApi from '../../../api/adminApi';

const ROLES = ['USER', 'CLIENT', 'ADMIN', 'MANAGER', 'MODERATOR'];

const initialForm = {
  firstName: '', lastName: '', email: '', password: '', role: 'USER',
};

const tabs = [
  { key: 'active', label: 'Active' },
  { key: 'all', label: 'All Users' },
  { key: 'deleted', label: 'Deleted' },
];

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-xl text-sm font-medium transition-all ${
      type === 'success'
        ? 'bg-emerald-600 text-white'
        : type === 'error'
        ? 'bg-red-600 text-white'
        : 'bg-blue-600 text-white'
    }`}>
      <span>{type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span>
      {message}
    </div>
  );
}

function ConfirmDialog({ title, message, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 w-full max-w-sm">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
        <p className="text-sm text-gray-500 dark:text-white/60 mt-2">{message}</p>
        <div className="flex gap-3 mt-6 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 dark:text-white/70 dark:bg-white/10 dark:hover:bg-white/20 transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:bg-red-400 transition"
          >
            {loading ? 'Processing...' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}

function UserFormModal({ user, onClose, onSave, loading }) {
  const isEdit = !!user;
  const [form, setForm] = useState(
    isEdit
      ? { firstName: user.firstName, lastName: user.lastName, email: user.email, role: user.role, password: '' }
      : { ...initialForm }
  );
  const [errors, setErrors] = useState({});
  const [readOnly, setReadOnly] = useState(true);

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'Required';
    if (!form.lastName.trim()) e.lastName = 'Required';
    if (!form.email.trim()) e.email = 'Required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    if (!isEdit && !form.password) e.password = 'Required';
    else if (!isEdit && form.password.length < 6) e.password = 'Min 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = { ...form };
    if (isEdit && !payload.password) delete payload.password;
    onSave(payload);
  };

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-8">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-white/10">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {isEdit ? 'Edit User' : 'Create User'}
          </h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-white/70 transition">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} autoComplete="off" className="p-6 space-y-4">
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">First Name</label>
              <input type="text" value={form.firstName} onChange={(e) => update('firstName', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-white/5 dark:border-white/20 dark:text-white/90 ${errors.firstName ? 'border-red-400' : 'border-gray-300'}`} />
              {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Last Name</label>
              <input type="text" value={form.lastName} onChange={(e) => update('lastName', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-white/5 dark:border-white/20 dark:text-white/90 ${errors.lastName ? 'border-red-400' : 'border-gray-300'}`} />
              {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Email</label>
            <input type="email" autoComplete="off" readOnly={readOnly} onFocus={() => setReadOnly(false)} value={form.email} onChange={(e) => update('email', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-white/5 dark:border-white/20 dark:text-white/90 ${errors.email ? 'border-red-400' : 'border-gray-300'}`} />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>
          {!isEdit && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Password</label>
              <input type="password" autoComplete="new-password" readOnly={readOnly} onFocus={() => setReadOnly(false)} value={form.password} onChange={(e) => update('password', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition dark:bg-white/5 dark:border-white/20 dark:text-white/90 ${errors.password ? 'border-red-400' : 'border-gray-300'}`} />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-white/70 mb-1">Role</label>
            <select value={form.role} onChange={(e) => update('role', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition bg-gray-50 dark:bg-gray-800 dark:border-white/20 dark:text-white/90">
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading}
              className="flex-1 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition">
              {loading ? 'Saving...' : isEdit ? 'Update User' : 'Create User'}
            </button>
            <button type="button" onClick={onClose}
              className="px-6 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 dark:text-white/70 dark:bg-white/10 dark:hover:bg-white/20 transition">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Pagination({ page, totalPages, totalElements, pageSize, onPageChange }) {
  if (totalPages <= 1) return null;

  const getPages = () => {
    const pages = [];
    const start = Math.max(0, page - 2);
    const end = Math.min(totalPages - 1, page + 2);
    if (start > 0) pages.push(0, '...');
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages - 1) pages.push('...', totalPages - 1);
    return pages;
  };

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-white/5">
      <span className="text-xs text-gray-400 dark:text-white/40">
        {totalElements} user{totalElements !== 1 ? 's' : ''}
      </span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 0}
          className="p-1.5 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:text-white/70 dark:hover:bg-white/5 disabled:opacity-30 disabled:pointer-events-none transition"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        {getPages().map((p, i) =>
          p === '...' ? (
            <span key={`e${i}`} className="px-1 text-xs text-gray-400">…</span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={`min-w-[28px] h-7 text-xs font-medium rounded transition ${
                p === page
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-500 hover:bg-gray-100 dark:text-white/60 dark:hover:bg-white/5'
              }`}
            >
              {p + 1}
            </button>
          )
        )}
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages - 1}
          className="p-1.5 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:text-white/70 dark:hover:bg-white/5 disabled:opacity-30 disabled:pointer-events-none transition"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function Users() {
  const [tab, setTab] = useState('active');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [toast, setToast] = useState(null);

  const PAGE_SIZE = 10;

  const showToast = useCallback((message, type = 'success') => setToast({ message, type }), []);
  const closeToast = useCallback(() => setToast(null), []);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const map = {
        active: () => adminApi.getActive(page, PAGE_SIZE),
        all: () => adminApi.getAll(page, PAGE_SIZE),
        deleted: () => adminApi.getDeleted(page, PAGE_SIZE),
      };
      const res = await map[tab]();
      const data = res.data;
      if (Array.isArray(data)) {
        setUsers(data);
        setTotalPages(1);
        setTotalElements(data.length);
      } else {
        setUsers(data.content || []);
        setTotalPages(data.totalPages || 0);
        setTotalElements(data.totalElements || 0);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  }, [tab, page, showToast]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  useEffect(() => { setPage(0); }, [tab]);

  const handleCreate = async (payload) => {
    setFormLoading(true);
    try {
      await adminApi.create(payload);
      showToast('User created successfully');
      setShowForm(false);
      setPage(0);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create user', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdate = async (payload) => {
    setFormLoading(true);
    try {
      await adminApi.update(editUser.id, payload);
      showToast('User updated successfully');
      setEditUser(null);
      setShowForm(false);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update user', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleSoftDelete = async (id) => {
    setConfirm({ ...confirm, loading: true });
    try {
      await adminApi.softDelete(id);
      showToast('User deactivated');
      setConfirm(null);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to deactivate user', 'error');
      setConfirm(null);
    }
  };

  const handleHardDelete = async (id) => {
    setConfirm({ ...confirm, loading: true });
    try {
      await adminApi.hardDelete(id);
      showToast('User permanently deleted');
      setConfirm(null);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete user', 'error');
      setConfirm(null);
    }
  };

  const handleRestore = async (id) => {
    setConfirm({ ...confirm, loading: true });
    try {
      await adminApi.restore(id);
      showToast('User restored successfully');
      setConfirm(null);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to restore user', 'error');
      setConfirm(null);
    }
  };

  const filtered = users.filter(
    (u) =>
      `${u.firstName} ${u.lastName} ${u.email}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  const roleBadge = (role) => {
    const colors = {
      ADMIN: 'bg-purple-100 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400',
      MANAGER: 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
      MODERATOR: 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
      CLIENT: 'bg-teal-100 text-teal-700 dark:bg-teal-500/10 dark:text-teal-400',
      USER: 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-white/70',
    };
    return colors[role] || colors.USER;
  };

  const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}

      {confirm && (
        <ConfirmDialog
          title={confirm.title}
          message={confirm.message}
          loading={confirm.loading}
          onConfirm={confirm.action}
          onCancel={() => setConfirm(null)}
        />
      )}

      {(showForm || editUser) && (
        <UserFormModal
          user={editUser}
          onClose={() => { setShowForm(false); setEditUser(null); }}
          onSave={editUser ? handleUpdate : handleCreate}
          loading={formLoading}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Management</h1>
          <p className="text-gray-500 dark:text-white/60 text-sm mt-1">
            Manage all registered users
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-lg shadow-blue-500/25 dark:shadow-blue-500/20 transition flex items-center gap-2 self-start"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add User
        </button>
      </div>

      <div className="flex gap-1 bg-gray-100 dark:bg-white/[0.06] rounded-lg p-1 w-fit">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => { setTab(t.key); setSearch(''); }}
            className={`px-4 py-2 text-sm font-medium rounded-md transition ${
              tab === t.key
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-white/60 hover:text-gray-700 dark:hover:text-white/80'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="relative max-w-md">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-white/10 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition bg-white dark:bg-white/[0.06] dark:text-white/90 dark:placeholder-white/40"
        />
      </div>

      <div className="bg-white dark:bg-white/[0.06] dark:backdrop-blur-md dark:border dark:border-white/10 rounded-xl shadow-sm hover:shadow-lg hover:shadow-blue-500/10 dark:hover:shadow-blue-500/5 hover:border-blue-500/30 dark:hover:border-blue-400/20 transition-all duration-300 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-white/10 bg-gray-50/50 dark:bg-white/[0.02]">
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider w-12">#</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Name</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider hidden sm:table-cell">Email</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Role</th>
                <th className="text-left px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider hidden md:table-cell">Created</th>
                <th className="text-right px-4 py-3.5 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-white/40">
                    <div className="flex items-center justify-center gap-2">
                      <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Loading users...
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-white/40">
                    {search ? 'No users match your search.' : 'No users found.'}
                  </td>
                </tr>
              ) : (
                filtered.map((u, i) => (
                  <tr key={u.id || i} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition">
                    <td className="px-4 py-3.5 text-gray-400 dark:text-white/40 text-xs">{page * PAGE_SIZE + i + 1}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {((u.firstName?.[0] || '') + (u.lastName?.[0] || '')).toUpperCase() || '?'}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white text-sm">
                            {[u.firstName, u.lastName].filter(Boolean).join(' ') || 'Unknown'}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-white/40 sm:hidden">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-gray-500 dark:text-white/60 hidden sm:table-cell">{u.email}</td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${roleBadge(u.role)}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-gray-500 dark:text-white/60 text-xs hidden md:table-cell">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        {tab !== 'deleted' ? (
                          <>
                            <button
                              onClick={() => setEditUser(u)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:text-blue-400 dark:hover:bg-blue-500/10 transition"
                              title="Edit"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => setConfirm({
                                title: 'Deactivate User',
                                message: `Are you sure you want to deactivate ${u.firstName} ${u.lastName}?`,
                                action: () => handleSoftDelete(u.id),
                                loading: false,
                              })}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition"
                              title="Deactivate"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                              </svg>
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => setConfirm({
                                title: 'Restore User',
                                message: `Restore ${u.firstName} ${u.lastName}?`,
                                action: () => handleRestore(u.id),
                                loading: false,
                              })}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:text-emerald-400 dark:hover:bg-emerald-500/10 transition"
                              title="Restore"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                              </svg>
                            </button>
                            <button
                              onClick={() => setConfirm({
                                title: 'Permanently Delete',
                                message: `This will permanently delete ${u.firstName} ${u.lastName}. This cannot be undone!`,
                                action: () => handleHardDelete(u.id),
                                loading: false,
                              })}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition"
                              title="Delete permanently"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          page={page}
          totalPages={totalPages}
          totalElements={totalElements}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
