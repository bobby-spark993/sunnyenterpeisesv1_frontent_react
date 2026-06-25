import { useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import WaterAnimation from './WaterAnimation';

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 relative">
      <WaterAnimation />
      <Navbar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="ml-0 lg:ml-64 pt-20 px-4 sm:px-6 pb-8 min-h-screen transition-all duration-300">
        {children}
      </main>
    </div>
  );
}
