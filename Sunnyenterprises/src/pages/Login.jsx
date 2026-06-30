import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Brand from '../components/Brand';
import WaterAnimation from '../components/WaterAnimation';

export default function Login() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [readOnly, setReadOnly] = useState(true);

  if (isAuthenticated() && user) {
    const redirectMap = {
      ADMIN: '/admin/dashboard',
      MANAGER: '/manager/dashboard',
      MODERATOR: '/moderator/dashboard',
      CLIENT: '/client/dashboard',
      USER: '/user/dashboard',
    };
    return <Navigate to={redirectMap[user.role] || '/user/dashboard'} replace />;
  }

  const validate = () => {
    const errs = {};
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email format';
    if (!form.password) errs.password = 'Password is required';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      setForm({ email: '', password: '' });
      const redirectMap = {
        ADMIN: '/admin/dashboard',
        MANAGER: '/manager/dashboard',
        MODERATOR: '/moderator/dashboard',
        CLIENT: '/client/dashboard',
        USER: '/user/dashboard',
      };
      navigate(redirectMap[data.role] || '/user/dashboard', { replace: true });
    } catch (err) {
      let msg = err.response?.data?.message;
      if (!msg) {
        msg = err.response
          ? `Server error (${err.response.status})`
          : 'Cannot reach the server. Make sure the backend is running on port 8080.';
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 px-4">
      <WaterAnimation />
      <div className="relative z-10 w-full max-w-md">
        <Brand variant="page" subtitle="Sign in to your account" />

        <div className="bg-white/70 backdrop-blur-xl rounded-xl shadow-lg p-8 border border-white/30 dark:bg-white/[0.08] dark:backdrop-blur-xl dark:border dark:border-white/10 dark:shadow-2xl dark:shadow-black/30">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 dark:text-white/70">Email</label>
              <input
                type="email"
                autoComplete="off"
                readOnly={readOnly}
                onFocus={() => setReadOnly(false)}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                id="login-email"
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
                  readOnly={readOnly}
                  onFocus={() => setReadOnly(false)}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  id="login-password"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition pr-10 dark:bg-white/5 dark:border-white/20 dark:text-white/90 dark:placeholder-white/40 ${
                    fieldErrors.password ? 'border-red-400 dark:border-red-400' : 'border-gray-300'
                  }`}
                  placeholder="Enter your password"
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

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6 dark:text-white/60">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 hover:text-blue-800 font-medium dark:text-blue-400 dark:hover:text-blue-300">
              Register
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
