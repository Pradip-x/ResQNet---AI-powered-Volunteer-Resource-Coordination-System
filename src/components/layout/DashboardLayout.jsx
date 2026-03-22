import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';

const adminLinks = [
  { label: 'Dashboard', path: '/admin', icon: '📊' },
  { label: 'Requests', path: '/admin/requests', icon: '📋' },
  { label: 'Map View', path: '/admin/map', icon: '🗺️' },
  { label: 'Analytics', path: '/admin/analytics', icon: '📈' },
];

const volunteerLinks = [
  { label: 'Dashboard', path: '/volunteer', icon: '🏠' },
  { label: 'Available Tasks', path: '/volunteer/tasks', icon: '✋' },
  { label: 'My Tasks', path: '/volunteer/my-tasks', icon: '📌' },
];

export default function DashboardLayout({ children }) {
  const { userProfile, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // simulation of Loading state for demopurpose
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  // ho gya lol
  const Skeleton = ({ className }) => (
    <div className={`relative overflow-hidden bg-white/5 rounded-lg ${className}`}>
      <div className="absolute inset-0 animate-shimmer bg-linear-to-r from-transparent via-white/10 to-transparent" />
    </div>
  );

  const links = userProfile?.role === 'admin' ? adminLinks : volunteerLinks;
  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen gradient-bg text-white flex">

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <motion.aside
        animate={{ width: collapsed ? 80 : 260 }}
        className={`fixed lg:static inset-y-0 left-0 z-50 glass-strong flex flex-col transition-all duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          {!collapsed && (
            <h1
              className="text-xl font-bold gradient-text cursor-pointer"
              onClick={() => navigate('/')}
            >
              ResQNet
            </h1>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-sm opacity-70 hover:opacity-100"
          >
            {collapsed ? '➡️' : '⬅️'}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {links.map((link) => (
            <motion.button
              whileHover={{ scale: 1.03 }}
              key={link.path}
              onClick={() => {
                navigate(link.path);
                setSidebarOpen(false);
              }}
              className={`relative w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
                isActive(link.path)
                  ? 'bg-primary-500/20 text-primary-300'
                  : 'text-dark-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {isActive(link.path) && (
                <motion.div
                  layoutId="activeIndicator"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary-400 rounded-full"
                />
              )}

              <span className="text-lg">{link.icon}</span>
              {!collapsed && link.label}
            </motion.button>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10">
          <div
            className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 cursor-pointer"
            onClick={() => setUserMenuOpen(!userMenuOpen)}
          >
            <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-sm font-bold">
              {(userProfile?.email || 'U')[0].toUpperCase()}
            </div>
            {!collapsed && (
              <div className="flex-1">
                <p className="text-sm truncate">{userProfile?.email}</p>
                <p className="text-xs text-dark-400 capitalize">
                  {userProfile?.role}
                </p>
              </div>
            )}
          </div>

          <AnimatePresence>
            {userMenuOpen && !collapsed && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="mt-2 bg-white/5 rounded-xl p-2"
              >
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-white/10 rounded-lg"
                >
                  Sign Out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.aside>

      <div className="flex-1 flex flex-col min-h-screen">

        <header className="sticky top-0 z-30 glass-strong border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden">
              ☰
            </button>

            <h2 className="text-lg font-semibold">
              {links.find((l) => isActive(l.path))?.label || 'Dashboard'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={toggleTheme}
              className="p-2 rounded-xl hover:bg-white/10"
            >
              <motion.span
                key={dark ? 'sun' : 'moon'}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
              >
                {dark ? '☀️' : '🌙'}
              </motion.span>
            </motion.button>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              {/* Pradip  */}
              {loading ? (
                <div className="space-y-6">
                  <Skeleton className="h-8 w-1/3" />
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                  </div>
                  <Skeleton className="h-64 w-full" />
                </div>
              ) : (
                children
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}