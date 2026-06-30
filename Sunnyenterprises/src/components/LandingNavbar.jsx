import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Brand from './Brand';
import UserProfilePopup from './UserProfilePopup';

const NAV_LINKS = [
  { label: 'Home', href: '#hero' },
  { label: 'Products', href: '#products' },
  { label: 'Services', href: '#features' },
  { label: 'Contact', href: '#contact' },
];

export default function LandingNavbar({ onToggleSidebar = () => {} }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMobile = () => setMobileOpen(false);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl shadow-lg dark:shadow-black/30'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 md:h-20">
            <div className="flex items-center gap-2">
              {user && (
                <button
                  onClick={onToggleSidebar}
                  className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-white/60 dark:hover:bg-white/10 transition"
                  title="Toggle sidebar"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              )}
              <a href={user ? undefined : '#hero'} className="flex-shrink-0">
                <Brand variant="navbar" className={scrolled ? 'text-gray-800 dark:text-white' : 'text-white'} />
              </a>
            </div>

            {!user && (
              <div className="hidden md:flex items-center gap-8">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="text-sm font-medium text-gray-700 hover:text-blue-600 dark:text-white/70 dark:hover:text-blue-400 transition"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-white/60 dark:hover:bg-white/10 transition"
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

            {user ? (
              <>
                <div className="relative">
                  <button
                    onClick={() => setShowProfile((prev) => !prev)}
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 dark:text-white/70 dark:hover:text-white transition"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                      {((user.firstName?.[0] || '') + (user.lastName?.[0] || '')).toUpperCase() || '?'}
                    </div>
                    <span className="hidden sm:inline">{user.firstName}</span>
                  </button>
                  {showProfile && (
                    <UserProfilePopup user={user} onClose={() => setShowProfile(false)} />
                  )}
                </div>
                <button onClick={async () => { await logout(); navigate('/login'); }} className="px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 transition">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex px-4 py-2 text-sm font-medium text-gray-700 dark:text-white/80 hover:text-blue-600 dark:hover:text-blue-400 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="hidden sm:inline-flex px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-lg shadow-blue-500/25 dark:shadow-blue-500/20 transition"
                >
                  Get Started
                </Link>
              </>
            )}

            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-white/60 dark:hover:bg-white/10 transition"
              title="Toggle menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border-t border-gray-200 dark:border-white/10 shadow-lg">
          <div className="px-4 py-4 space-y-3">
            {!user ? (
              <>
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={closeMobile}
                    className="block px-4 py-2.5 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 dark:text-white/70 dark:hover:text-blue-400 dark:hover:bg-white/5 rounded-lg transition"
                  >
                    {link.label}
                  </a>
                ))}
                <hr className="border-gray-200 dark:border-white/10" />
                <Link
                  to="/login"
                  onClick={closeMobile}
                  className="block px-4 py-2.5 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50 dark:text-white/70 dark:hover:text-blue-400 dark:hover:bg-white/5 rounded-lg transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={closeMobile}
                  className="block px-4 py-2.5 text-sm font-medium text-center text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition"
                >
                  Get Started
                </Link>
              </>
            ) : null}
          </div>
        </div>
      )}
    </nav>
  );
}
