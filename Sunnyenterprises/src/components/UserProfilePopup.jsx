import { useEffect, useRef, useState, useCallback } from 'react';
import api from '../api/axiosConfig';

// ── Constants ──────────────────────────────────────────────────────────────────
const PHOTO_BASE_URL   = 'http://localhost:8080/uploads/profile-photos';
const INITIAL_FORM     = { currentPassword: '', newPassword: '', confirmPassword: '' };
const INITIAL_VISIBILITY = { current: false, newPwd: false, confirm: false };

// ── Helpers ────────────────────────────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr);
  return (
    d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
     .replace(',', '') +
    ', ' +
    d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
  );
};

const getInitials = (firstName, lastName) =>
  ((firstName?.[0] || '') + (lastName?.[0] || '')).toUpperCase() || '?';

const buildPhotoUrl = (photoUrl) =>
  photoUrl ? `${PHOTO_BASE_URL}/${photoUrl}` : null;

// ── Eye Icon ───────────────────────────────────────────────────────────────────
const EyeIcon = ({ visible }) =>
  visible ? (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    </svg>
  ) : (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );

// ── Password Input ─────────────────────────────────────────────────────────────
const PasswordInput = ({ placeholder, value, onChange, visible, onToggle }) => (
  <div className="relative">
    <input
      type={visible ? 'text' : 'password'}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:bg-white/5 dark:border-white/20 dark:text-white/90 dark:placeholder-white/40 transition pr-8"
    />
    <button
      type="button"
      onClick={onToggle}
      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-white/50 dark:hover:text-white/80"
    >
      <EyeIcon visible={visible} />
    </button>
  </div>
);

// ── Info Row ───────────────────────────────────────────────────────────────────
const InfoRow = ({ label, value }) => (
  <div>
    <p className="text-xs text-gray-400 dark:text-white/40">{label}</p>
    <p className="text-gray-700 dark:text-white/80 break-words">{value}</p>
  </div>
);

// ── Camera Overlay ─────────────────────────────────────────────────────────────
const CameraOverlay = ({ loading }) => (
  <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
    {loading ? (
      <svg className="w-5 h-5 text-white animate-spin" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
    ) : (
      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    )}
  </div>
);

// ── Main Component ─────────────────────────────────────────────────────────────
export default function UserProfilePopup({ user, onClose }) {
  const popupRef    = useRef(null);
  const fileInputRef = useRef(null);

  const [showForm,      setShowForm]      = useState(false);
  const [form,          setForm]          = useState(INITIAL_FORM);
  const [visibility,    setVisibility]    = useState(INITIAL_VISIBILITY);
  const [error,         setError]         = useState('');
  const [success,       setSuccess]       = useState('');
  const [loading,       setLoading]       = useState(false);
  const [photoLoading,  setPhotoLoading]  = useState(false);
  const [photoError,    setPhotoError]    = useState('');

  // ── Close handlers ───────────────────────────────────────────────────────────
  useEffect(() => {
    const onClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) onClose();
    };
    const onEscape = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown',   onEscape);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown',   onEscape);
    };
  }, [onClose]);

  // ── Derived values ───────────────────────────────────────────────────────────
  const initials = getInitials(user.firstName, user.lastName);
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'User';
  const photoUrl = buildPhotoUrl(user.photoUrl);

  // ── Helpers ──────────────────────────────────────────────────────────────────
  const resetForm = useCallback(() => {
    setForm(INITIAL_FORM);
    setVisibility(INITIAL_VISIBILITY);
    setError('');
    setSuccess('');
  }, []);

  const toggleVisibility = (field) =>
    setVisibility((prev) => ({ ...prev, [field]: !prev[field] }));

  const updateForm = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  // ── Photo upload ─────────────────────────────────────────────────────────────
  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    setPhotoLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      await api.put('/user/profile/photo', formData);
      setSuccess('Photo updated!');
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      setPhotoError(err.response?.data?.message || 'Photo upload failed');
    } finally {
      setPhotoLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // ── Change password ───────────────────────────────────────────────────────────
  const handleSave = async () => {
    setError('');
    setSuccess('');

    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      setError('All fields are required');
      return;
    }
    if (form.newPassword.length < 6) {
      setError('New password must be at least 6 characters');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await api.put('/user/change-password', {
        currentPassword: form.currentPassword,
        newPassword:     form.newPassword,
        confirmPassword: form.confirmPassword,
      });
      setSuccess('Password changed successfully');
      resetForm();
      setTimeout(() => setShowForm(false), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div ref={popupRef} className="absolute right-0 top-full mt-2 z-50 w-72">
      <div className="bg-white rounded-xl shadow-2xl border border-gray-100 p-5 dark:bg-gray-800/95 dark:backdrop-blur-xl dark:border-white/10">

        {/* ── Header ── */}
        <div className="flex items-start gap-3 mb-4 pb-4 border-b border-gray-100 dark:border-white/10">

          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="block rounded-full overflow-hidden focus:outline-none group"
              title="Change profile photo"
            >
              {photoUrl ? (
                <img src={photoUrl} alt={fullName} className="w-12 h-12 rounded-full object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                  {initials}
                </div>
              )}
              <CameraOverlay loading={photoLoading} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </div>

          {/* Name + Role */}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900 dark:text-white truncate">{fullName}</p>
            <span className="inline-block mt-0.5 px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300">
              {user.role}
            </span>
          </div>

          {/* Password toggle */}
          <button
            onClick={() => { setShowForm((p) => !p); resetForm(); }}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:text-white/40 dark:hover:text-white/70 dark:hover:bg-white/10 transition flex-shrink-0"
            title="Change Password"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
        </div>

        {/* ── Status messages ── */}
        {photoError && <p className="text-xs text-red-500 mb-2">{photoError}</p>}
        {success    && <p className="text-xs text-green-500 mb-2">{success}</p>}

        {/* ── User info ── */}
        <div className="space-y-3 text-sm">
          <InfoRow label="Email"           value={user.email} />
          <InfoRow label="Last Login"      value={formatDate(user.lastLoginAt)} />
          <InfoRow label="Account Created" value={formatDate(user.createdAt)} />
        </div>

        {/* ── Change Password Form ── */}
        {showForm && (
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/10 space-y-3">
            <p className="text-xs font-semibold text-gray-500 dark:text-white/60 uppercase tracking-wide">
              Change Password
            </p>

            <PasswordInput
              placeholder="Current password"
              value={form.currentPassword}
              onChange={(e) => updateForm('currentPassword', e.target.value)}
              visible={visibility.current}
              onToggle={() => toggleVisibility('current')}
            />
            <PasswordInput
              placeholder="New password"
              value={form.newPassword}
              onChange={(e) => updateForm('newPassword', e.target.value)}
              visible={visibility.newPwd}
              onToggle={() => toggleVisibility('newPwd')}
            />
            <PasswordInput
              placeholder="Confirm new password"
              value={form.confirmPassword}
              onChange={(e) => updateForm('confirmPassword', e.target.value)}
              visible={visibility.confirm}
              onToggle={() => toggleVisibility('confirm')}
            />

            {error && <p className="text-xs text-red-500">{error}</p>}

            <div className="flex gap-2">
              <button
                onClick={handleSave}
                disabled={loading}
                className="flex-1 px-3 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition"
              >
                {loading ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => { setShowForm(false); resetForm(); }}
                className="px-3 py-2 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 dark:text-white/70 dark:bg-white/10 dark:hover:bg-white/20 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}