import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const menuConfig = {
  USER: [
    { label: 'Dashboard', icon: '📊', path: '/user/dashboard' },
    { label: 'My Pumps', icon: '⚙️', path: '#' },
    { label: 'Service Requests', icon: '🔧', path: '#' },
    { label: 'Orders', icon: '📦', path: '#' },
  ],
  CLIENT: [
    { label: 'Dashboard', icon: '📊', path: '/client/dashboard' },
    { label: 'My Pumps', icon: '⚙️', path: '#' },
    { label: 'Service Requests', icon: '🔧', path: '#' },
    { label: 'Orders', icon: '📦', path: '#' },
    { label: 'Invoices', icon: '📄', path: '#' },
    { label: 'Support', icon: '🎫', path: '#' },
  ],
  ADMIN: [
    { label: 'Dashboard', icon: '📊', path: '/admin/dashboard' },
    { label: 'Users', icon: '👥', path: '/admin/users' },
    { label: 'Companies', icon: '🏭', path: '/admin/companies' },
    { label: 'Products', icon: '📦', path: '/admin/products' },
    { label: 'Purchases', icon: '🛒', path: '/admin/purchase' },
    { label: 'System Settings', icon: '⚙️', path: '#' },
    { label: 'Analytics', icon: '📈', path: '#' },
  ],
  MANAGER: [
    { label: 'Dashboard', icon: '📊', path: '/manager/dashboard' },
    { label: 'Team', icon: '👥', path: '#' },
    { label: 'Products', icon: '📦', path: '/admin/products' },
    { label: 'Reports', icon: '📄', path: '#' },
  ],
  MODERATOR: [
    { label: 'Dashboard', icon: '📊', path: '/moderator/dashboard' },
    { label: 'Reviews', icon: '⭐', path: '#' },
    { label: 'Reports', icon: '🚩', path: '#' },
    { label: 'Logs', icon: '📋', path: '#' },
  ],
};

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const location = useLocation();
  const items = menuConfig[user?.role] || menuConfig.USER;

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-white/10 overflow-y-auto z-40 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 lg:z-30`}
      >
        <nav className="p-4 space-y-1">
          {items.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.label}
                to={item.path}
                onClick={onClose}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-white/60 dark:hover:bg-white/5'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
