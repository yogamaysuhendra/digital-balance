import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, ShieldCheck, User } from 'lucide-react';
import { getWeeklyData } from '../utils/storage';

export default function Header() {
  const [userName, setUserName] = useState<string>('');
  const [userRole, setUserRole] = useState<string>('user');
  const [hasOverLimitNotification, setHasOverLimitNotification] = useState<boolean>(false);

  useEffect(() => {
    const updateHeaderState = () => {
      const storedName = localStorage.getItem('user_name') || 'User';
      const storedRole = (localStorage.getItem('user_role') || 'user').toLowerCase();
      setUserName(storedName);
      setUserRole(storedRole);

      // Cek apakah ada hari yang melebihi batas sehat (> 120 menit)
      const weekly = getWeeklyData();
      const hasOver = weekly.some(d => d.totalMinutes > 120);
      setHasOverLimitNotification(hasOver);
    };

    updateHeaderState();
    window.addEventListener('storage', updateHeaderState);
    return () => window.removeEventListener('storage', updateHeaderState);
  }, []);

  const isAdmin = userRole === 'admin';
  const avatarInitial = userName ? userName.charAt(0).toUpperCase() : 'U';

  return (
    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
      <div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Ringkasan Kesehatan Digital</h2>
          <span
            className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
              isAdmin
                ? 'bg-amber-50 text-amber-700 border border-amber-200/60'
                : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
            }`}
          >
            {isAdmin ? (
              <>
                <ShieldCheck className="w-3 h-3 text-amber-600" />
                <span>Admin</span>
              </>
            ) : (
              <>
                <User className="w-3 h-3 text-indigo-600" />
                <span>User</span>
              </>
            )}
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          {isAdmin
            ? 'Panel kendali pengawasan metrik dan manajemen konten Digital Balance.'
            : 'Pantau ritme dan keseimbangan durasi layar harianmu.'}
        </p>
      </div>

      <div className="flex items-center gap-2.5 self-end sm:self-auto">
        {!isAdmin && (
          <Link
            to="/notifications"
            className="relative w-10 h-10 flex items-center justify-center bg-white rounded-xl border border-slate-100 text-slate-600 shadow-[0_2px_8px_rgba(15,23,42,0.04)] hover:text-indigo-600 hover:border-indigo-100 transition-all"
            title="Notifikasi"
            aria-label="Notifikasi"
          >
            <Bell className="w-4 h-4" />
            {hasOverLimitNotification && (
              <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white animate-pulse" />
            )}
          </Link>
        )}
        <Link
          to="/profile"
          className="flex items-center gap-2.5 bg-white px-3 py-1.5 rounded-xl border border-slate-100 shadow-[0_2px_8px_rgba(15,23,42,0.04)] hover:border-indigo-100 transition-all"
        >
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#4F46E5] text-white flex items-center justify-center text-xs font-bold shadow-xs">
            {avatarInitial}
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-semibold text-slate-900 leading-tight">{userName}</span>
            <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">{userRole}</span>
          </div>
        </Link>
      </div>
    </header>
  );
}
