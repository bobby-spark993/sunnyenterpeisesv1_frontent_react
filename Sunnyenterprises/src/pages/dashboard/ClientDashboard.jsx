import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const statCards = [
  { label: 'My Pumps', value: '4', icon: '⚙️', color: 'from-blue-500 to-blue-600' },
  { label: 'Service Requests', value: '2', icon: '🔧', color: 'from-amber-500 to-orange-600' },
  { label: 'Orders', value: '6', icon: '📦', color: 'from-emerald-500 to-green-600' },
  { label: 'Support Tickets', value: '1', icon: '🎫', color: 'from-purple-500 to-indigo-600' },
];

const recentActivity = [
  { action: 'Service request #SR-1024 resolved', time: '2 hours ago', type: 'success' },
  { action: 'Order #ORD-5678 shipped', time: '1 day ago', type: 'info' },
  { action: 'Pump #PM-3342 maintenance due', time: '3 days ago', type: 'warning' },
  { action: 'New pump PM-9821 registered', time: '1 week ago', type: 'info' },
  { action: 'Invoice #INV-9012 paid', time: '2 weeks ago', type: 'success' },
];

const quickActions = [
  { label: 'Register Pump', icon: '➕', desc: 'Add a new pump to your account' },
  { label: 'Request Service', icon: '🔧', desc: 'Schedule maintenance or repair' },
  { label: 'View Invoices', icon: '📄', desc: 'Download past invoices' },
  { label: 'Contact Support', icon: '💬', desc: 'Get help from our team' },
];

export default function ClientDashboard() {
  const { user } = useAuth();
  const [greeting] = useState(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  });

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {greeting}, {user?.firstName || 'Client'}
        </h1>
        <p className="text-gray-500 dark:text-white/60 mt-1">
          Here's an overview of your account
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className="group p-5 rounded-xl bg-white dark:bg-white/[0.06] dark:backdrop-blur-md dark:border dark:border-white/10 shadow-sm hover:shadow-lg hover:shadow-blue-500/10 dark:hover:shadow-blue-500/5 hover:border-blue-500/30 dark:hover:border-blue-400/20 transition-all duration-300"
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

      {/* Main grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white dark:bg-white/[0.06] dark:backdrop-blur-md dark:border dark:border-white/10 rounded-xl shadow-sm p-6 hover:shadow-lg hover:shadow-blue-500/10 dark:hover:shadow-blue-500/5 hover:border-blue-500/30 dark:hover:border-blue-400/20 transition-all duration-300">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Recent Activity
          </h2>
          <div className="space-y-1">
            {recentActivity.map((item, i) => (
              <div
                key={i}
                className="flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition"
              >
                <span
                  className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${
                    item.type === 'success'
                      ? 'bg-emerald-500'
                      : item.type === 'warning'
                      ? 'bg-amber-500'
                      : 'bg-blue-500'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700 dark:text-white/80 truncate">
                    {item.action}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-white/40">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-white/[0.06] dark:backdrop-blur-md dark:border dark:border-white/10 rounded-xl shadow-sm p-6 hover:shadow-lg hover:shadow-blue-500/10 dark:hover:shadow-blue-500/5 hover:border-blue-500/30 dark:hover:border-blue-400/20 transition-all duration-300">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => (
              <button
                key={action.label}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 dark:border-white/10 hover:border-blue-200 dark:hover:border-blue-500/30 hover:bg-blue-50/50 dark:hover:bg-blue-500/5 transition text-center group"
              >
                <span className="text-xl group-hover:scale-110 transition">{action.icon}</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {action.label}
                </span>
                <span className="text-xs text-gray-400 dark:text-white/40 leading-tight">
                  {action.desc}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Pump Status Overview */}
      <div className="bg-white dark:bg-white/[0.06] dark:backdrop-blur-md dark:border dark:border-white/10 rounded-xl shadow-sm p-6 hover:shadow-lg hover:shadow-blue-500/10 dark:hover:shadow-blue-500/5 hover:border-blue-500/30 dark:hover:border-blue-400/20 transition-all duration-300">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            My Pumps
          </h2>
          <span className="text-xs text-blue-600 dark:text-blue-400 font-medium cursor-pointer hover:underline">
            View all →
          </span>
        </div>
        <div className="overflow-x-auto -mx-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-white/10">
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Model</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Type</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Status</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Installation</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-gray-400 dark:text-white/40 uppercase tracking-wider">Last Service</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {[
                { model: 'SP-5000', type: 'Submersible', status: 'Active', install: 'Jan 2024', service: '2 months ago' },
                { model: 'CP-2000', type: 'Centrifugal', status: 'Active', install: 'Mar 2023', service: '1 month ago' },
                { model: 'JP-1500', type: 'Jet Pump', status: 'Idle', install: 'Aug 2022', service: '6 months ago' },
                { model: 'SP-7500', type: 'Solar Pump', status: 'Active', install: 'Nov 2024', service: '3 weeks ago' },
              ].map((pump) => (
                <tr key={pump.model} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition">
                  <td className="px-6 py-3.5 text-gray-900 dark:text-white font-medium">{pump.model}</td>
                  <td className="px-6 py-3.5 text-gray-500 dark:text-white/60">{pump.type}</td>
                  <td className="px-6 py-3.5">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                      pump.status === 'Active'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                        : 'bg-gray-100 text-gray-600 dark:bg-white/5 dark:text-white/50'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        pump.status === 'Active' ? 'bg-emerald-500' : 'bg-gray-400'
                      }`} />
                      {pump.status}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-gray-500 dark:text-white/60">{pump.install}</td>
                  <td className="px-6 py-3.5 text-right text-gray-500 dark:text-white/60">{pump.service}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
