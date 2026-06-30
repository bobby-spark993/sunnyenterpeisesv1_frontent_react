import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Brand from '../components/Brand';
import WaterAnimation from '../components/WaterAnimation';

const ROLES = ['USER', 'CLIENT', 'MANAGER', 'MODERATOR'];

export default function Register() {
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'USER',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  if (isAuthenticated() && user) {
    const redirectMap = {
      ADMIN: '/admin/dashboard',
      MANAGER: '/manager/dashboard',
      MODERATOR: '/moderator/dashboard',
      USER: '/user/dashboard',
    };
    return <Navigate to={redirectMap[user.role] || '/user/dashboard'} replace />;
  }

  const validate = () => {
    const errs = {};
    if (!form.firstName.trim()) errs.firstName = 'First name is required';
    if (!form.lastName.trim()) errs.lastName = 'Last name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email format';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (!form.role) errs.role = 'Role is required';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Only JPEG, PNG and WEBP files are allowed');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be under 5MB');
      return;
    }
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      };
      const formData = new FormData();
      formData.append('data', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
      if (photo) {
        formData.append('photo', photo);
      }
      console.log('Register payload:', payload);
      await register(formData);
      setForm({ firstName: '', lastName: '', email: '', password: '', role: 'USER' });
      if (photoPreview) URL.revokeObjectURL(photoPreview);
      setPhoto(null);
      setPhotoPreview(null);
      navigate('/login');
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      const serverErrors = err.response?.data?.errors;
      let msg = serverMsg;
      if (!msg && serverErrors) {
        msg = Object.values(serverErrors).flat().join(', ');
      }
      if (!msg) {
        msg = err.response
          ? `Server error (${err.response.status})`
          : 'Cannot reach the server. Make sure the backend is running on port 8080.';
      }
      console.log('Registration error details:', err.response?.data);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 px-4 py-8">
      <WaterAnimation />
      <div className="relative z-10 w-full max-w-md">
        <Brand variant="page" subtitle="Create your account" />

        <div className="bg-white/70 backdrop-blur-xl rounded-xl shadow-lg p-8 border border-white/30 dark:bg-white/[0.08] dark:backdrop-blur-xl dark:border dark:border-white/10 dark:shadow-2xl dark:shadow-black/30">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-white/70">First Name</label>
                <input
                  type="text"
                  value={form.firstName}
                  onChange={(e) => updateField('firstName', e.target.value)}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-gray-50 dark:bg-white/5 dark:border-white/20 dark:text-white/90 dark:placeholder-white/40 ${
                    fieldErrors.firstName ? 'border-red-400 dark:border-red-400' : 'border-gray-300'
                  }`}
                  placeholder="John"
                />
                {fieldErrors.firstName && <p className="text-red-500 text-xs mt-1">{fieldErrors.firstName}</p>}
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-white/70">Last Name</label>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={(e) => updateField('lastName', e.target.value)}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-gray-50 dark:bg-white/5 dark:border-white/20 dark:text-white/90 dark:placeholder-white/40 ${
                    fieldErrors.lastName ? 'border-red-400 dark:border-red-400' : 'border-gray-300'
                  }`}
                  placeholder="Doe"
                />
                {fieldErrors.lastName && <p className="text-red-500 text-xs mt-1">{fieldErrors.lastName}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-white/70">Email</label>
                <input
                  type="email"
                  autoComplete="off"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-gray-50 dark:bg-white/5 dark:border-white/20 dark:text-white/90 dark:placeholder-white/40 ${
                  fieldErrors.email ? 'border-red-400 dark:border-red-400' : 'border-gray-300'
                }`}
                placeholder="john@example.com"
              />
              {fieldErrors.email && <p className="text-red-500 text-xs mt-1">{fieldErrors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-white/70">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition pr-10 dark:bg-white/5 dark:border-white/20 dark:text-white/90 dark:placeholder-white/40 ${
                    fieldErrors.password ? 'border-red-400 dark:border-red-400' : 'border-gray-300'
                  }`}
                  placeholder="Min. 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:text-white/50 dark:hover:text-white/80"
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              {fieldErrors.password && <p className="text-red-500 text-xs mt-1">{fieldErrors.password}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-white/70">Role</label>
              <select
                value={form.role}
                onChange={(e) => updateField('role', e.target.value)}
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-gray-50 dark:bg-gray-800 dark:border-white/20 dark:text-white/90 ${
                  fieldErrors.role ? 'border-red-400 dark:border-red-400' : 'border-gray-300'
                }`}
              >
                {ROLES.map((role) => (
                  <option key={role} value={role} className="dark:bg-gray-800 dark:text-white/90">{role}</option>
                ))}
              </select>
              {fieldErrors.role && <p className="text-red-500 text-xs mt-1">{fieldErrors.role}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-white/70">Profile Photo</label>
              <label className="flex items-center gap-4 p-4 border-2 border-dashed border-gray-300 dark:border-white/20 rounded-lg cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 transition group">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
                <div className="w-14 h-14 rounded-full flex-shrink-0 overflow-hidden bg-gray-100 dark:bg-white/5 flex items-center justify-center">
                  {photoPreview ? (
                    <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <svg className="w-6 h-6 text-gray-400 dark:text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-700 dark:text-white/70 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                    {photo ? photo.name : 'Choose a photo'}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-white/40 mt-0.5">JPEG, PNG, WEBP &middot; max 5MB</p>
                </div>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6 dark:text-white/60">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 hover:text-blue-800 font-medium dark:text-blue-400 dark:hover:text-blue-300">
              Sign in
            </Link>
          </p>
          <div className="text-center mt-3">
            <Link to="/" className="text-xs text-gray-400 hover:text-blue-600 dark:text-white/40 dark:hover:text-blue-400 transition">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
