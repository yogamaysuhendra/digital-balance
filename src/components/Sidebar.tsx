import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { logout } from '../services/auth';
import BrandLogo from './BrandLogo';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ClipboardCheck,
  Trophy,
  BookOpen,
  User,
  ShieldCheck,
  LogOut,
  FolderKanban,
  Target,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  // State collapse dengan persistensi localStorage
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('sidebar_collapsed') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('sidebar_collapsed', isCollapsed ? 'true' : 'false');
  }, [isCollapsed]);
  
  const rawRole = localStorage.getItem('user_role') || 'user';
  const role = rawRole.toUpperCase(); 

  const adminNavItems = [
    { to: '/admin-dashboard', icon: LayoutDashboard, label: 'Dashboard Admin' },
    { to: '/admin-education', icon: FolderKanban, label: 'Kelola Edukasi' },
    { to: '/admin-challenge', icon: Target, label: 'Kelola Tantangan' },
    { to: '/profile', icon: User, label: 'Profil' },
  ];

  const userNavItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/assessment', icon: ClipboardCheck, label: 'Asesmen & Log' },
    { to: '/challenge', icon: Trophy, label: 'Tantangan' },
    { to: '/education', icon: BookOpen, label: 'Edukasi' },
    { to: '/profile', icon: User, label: 'Profil' },
  ];

  const navItems = role === 'ADMIN' ? adminNavItems : userNavItems;

  return (
    <>
      {/* SIDEBAR DESKTOP DENGAN FITUR COLLAPSE & ANIMASI FRAMER MOTION */}
      <motion.aside
        initial={false}
        animate={{ width: isCollapsed ? 80 : 256 }}
        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
        className="hidden lg:flex relative bg-white border-r border-slate-200/80 flex-col justify-between p-4 min-h-screen sticky top-0 h-screen select-none shadow-[4px_0_24px_rgba(15,23,42,0.02)] shrink-0 z-30"
      >
        {/* Tombol Toggle Collapse di Tepi Kanan Bagian Atas */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => setIsCollapsed(!isCollapsed)}
          aria-label={isCollapsed ? 'Perlebar Sidebar' : 'Sisipkan Sidebar'}
          title={isCollapsed ? 'Perlebar Sidebar' : 'Sisipkan Sidebar'}
          className="absolute -right-3.5 top-7 z-40 w-7 h-7 rounded-full bg-white border border-slate-200 shadow-sm text-slate-600 hover:text-indigo-600 flex items-center justify-center cursor-pointer transition-colors"
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </motion.button>

        <div className="space-y-6">
          {/* Brand Logo & Role Pill */}
          <div className="space-y-2">
            <div className={`flex ${isCollapsed ? 'justify-center' : 'items-center'} transition-all`}>
              <BrandLogo size="md" showText={!isCollapsed} />
            </div>

            <AnimatePresence initial={false}>
              {!isCollapsed && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="pl-1 overflow-hidden"
                >
                  <span
                    className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                      role === 'ADMIN'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200/60'
                        : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                    }`}
                  >
                    {role === 'ADMIN' ? (
                      <>
                        <ShieldCheck className="w-3 h-3" />
                        <span>Mode Admin</span>
                      </>
                    ) : (
                      <>
                        <User className="w-3 h-3" />
                        <span>Mode User</span>
                      </>
                    )}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Navigasi Desktop Pil Modern dengan LayoutId */}
          <nav className="space-y-1.5 text-xs font-medium" aria-label="Menu navigasi utama">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="relative block group"
                >
                  <motion.div
                    whileHover={{ x: isCollapsed ? 0 : 4 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    className={`relative z-10 flex items-center ${
                      isCollapsed ? 'justify-center px-2 py-3' : 'gap-3 px-3.5 py-2.5'
                    } rounded-xl transition-colors duration-150 ${
                      isActive
                        ? 'text-indigo-600 font-bold'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="sidebar-active-nav"
                        className="absolute inset-0 bg-indigo-50 border border-indigo-100/70 rounded-xl -z-10 shadow-xs"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                    <Icon className={`w-5 h-5 shrink-0 transition-colors ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                    
                    {!isCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}

                    {/* Tooltip melayang saat mode collapsed di-hover */}
                    {isCollapsed && (
                      <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900/95 text-white text-[11px] font-medium rounded-lg shadow-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 z-50 flex items-center gap-1.5">
                        <span>{item.label}</span>
                        <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-900/95" />
                      </div>
                    )}
                  </motion.div>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Tombol Logout Desktop */}
        <div className="pt-4 border-t border-slate-100">
          <div className="relative group">
            <motion.button
              whileHover={{ scale: 1.02, x: isCollapsed ? 0 : 2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                logout();
                navigate('/login');
              }}
              aria-label="Keluar Sesi"
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center px-2 py-3' : 'gap-3 px-3.5 py-2.5'
              } rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer`}
            >
              <LogOut className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span>Keluar Sesi</span>}
            </motion.button>

            {/* Tooltip Logout saat mode collapsed */}
            {isCollapsed && (
              <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-2.5 py-1.5 bg-rose-900/95 text-white text-[11px] font-medium rounded-lg shadow-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 z-50 flex items-center gap-1.5">
                <span>Keluar Sesi</span>
                <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-rose-900/95" />
              </div>
            )}
          </div>
        </div>
      </motion.aside>

      {/* BOTTOM BAR / MOBILE DRAWER (< lg) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200/80 z-40 px-3 py-2 flex justify-around items-center shadow-[0_-4px_16px_rgba(15,23,42,0.06)]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="relative flex flex-col items-center gap-1 py-1 px-3"
            >
              <motion.div
                whileTap={{ scale: 0.85 }}
                className="relative flex flex-col items-center"
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active-nav-mobile"
                    className="absolute -inset-1.5 bg-indigo-50 rounded-xl -z-10"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon className={`w-5 h-5 transition-colors ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span className={`text-[10px] tracking-tight ${isActive ? 'text-indigo-600 font-bold' : 'text-slate-500 font-medium'}`}>
                  {item.label}
                </span>
              </motion.div>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
