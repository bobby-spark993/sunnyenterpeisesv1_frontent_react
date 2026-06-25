import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();

  const stats = [
    { label: 'Total Users', value: '—', icon: '👥', color: 'from-purple-500 to-indigo-600' },
    { label: 'Active Users', value: '—', icon: '✅', color: 'from-emerald-500 to-green-600' },
    { label: 'Service Requests', value: '—', icon: '🔧', color: 'from-amber-500 to-orange-600' },
    { label: 'System Health', value: 'OK', icon: '🟢', color: 'from-blue-500 to-cyan-600' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Admin Dashboard
        </h1>
        <p className="text-gray-500 dark:text-white/60 mt-1">
          Welcome back, {user?.firstName || 'Admin'}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="p-5 rounded-xl bg-white dark:bg-white/[0.06] dark:backdrop-blur-md dark:border dark:border-white/10 shadow-sm hover:shadow-lg hover:shadow-blue-500/10 dark:hover:shadow-blue-500/5 hover:border-blue-500/30 dark:hover:border-blue-400/20 transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{stat.icon}</span>
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                {stat.value}
              </span>
            </div>
            <p className="text-sm text-gray-500 dark:text-white/60">{stat.label}</p>
            <div className={`mt-3 h-1 rounded-full bg-gradient-to-r ${stat.color} opacity-60`} />
          </div>
        ))}
      </div>
    </div>
  );
}
