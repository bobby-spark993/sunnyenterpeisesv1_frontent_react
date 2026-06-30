import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import Brand from './Brand';
import UserProfilePopup from './UserProfilePopup';

export default function Navbar({ onToggleSidebar = () => {} }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false);
  const [search, setSearch] = useState('');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = search.trim();
    if (q) navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  const navLinks = ['Residential', 'Commercial', 'Industry', 'Agricultural', 'Services', 'Spares', 'Select Your Pump'];

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 shadow-lg dark:shadow-2xl dark:shadow-black/30">
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-blue-800 dark:from-gray-950 dark:via-blue-950 dark:to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 gap-4">
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={onToggleSidebar}
                className="lg:hidden p-2 rounded-lg text-white hover:bg-white/10 transition"
                title="Toggle sidebar"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <Brand variant="navbar" className="text-white" />
            </div>

            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl items-center bg-white/90 backdrop-blur rounded-md overflow-hidden">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="flex-1 px-4 py-2 text-sm text-gray-800 outline-none placeholder:text-gray-400 bg-transparent"
              />
              <button type="submit" className="px-4 py-2 bg-blue-800 text-white hover:bg-blue-700 transition">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="7" strokeWidth={2} />
                  <path strokeLinecap="round" strokeWidth={2} d="M21 21l-4.35-4.35" />
                </svg>
              </button>
            </form>

            <div className="flex items-center gap-4 shrink-0">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition"
                title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDark ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                )}
              </button>

              {!user && (
                <Link
                  to="/login"
                  className="ml-auto text-sm font-medium text-white/90 hover:text-white transition"
                >
                  Sign In
                </Link>
              )}
              {user && (
                <>
                  <div className="relative">
                    <button
                      onClick={() => setShowProfile((prev) => !prev)}
                      className="flex items-center gap-2 text-sm text-white/90 hover:text-white transition"
                    >
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold">
                        {((user.firstName?.[0] || '') + (user.lastName?.[0] || '')).toUpperCase() || '?'}
                      </div>
                      <span className="hidden sm:inline">{user.firstName}</span>
                    </button>
                    {showProfile && (
                      <UserProfilePopup user={user} onClose={() => setShowProfile(false)} />
                    )}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 transition"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-8 h-12 overflow-x-auto">
              <svg className="w-4 h-4 text-blue-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {navLinks.map((link) => (
                <a
                  key={link}
                  href="#"
                  className="text-sm font-medium text-blue-100/80 hover:text-white whitespace-nowrap transition"
                >
                  {link.toUpperCase()}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
