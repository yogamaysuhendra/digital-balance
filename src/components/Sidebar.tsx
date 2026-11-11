import { Link, useLocation, useNavigate } from 'react-router-dom';
import { logout } from '../services/auth';

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  
  const rawRole = localStorage.getItem('user_role') || 'user';
  const role = rawRole.toUpperCase(); 

  return (
    <aside className="w-64 bg-white border-r border-slate-100 flex flex-col justify-between p-6 min-h-screen">
      <div className="space-y-8">
        {/* Logo / Judul */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-900 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-md">
            DB
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900 text-sm">Digital Balance</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full">
              PERAN: {rawRole}
            </span>
          </div>
        </div>

        {/* Menu Navigasi Berdasarkan Peran */}
        <nav className="space-y-1.5 text-xs font-bold">
          {role === 'ADMIN' ? (
            // MENU LENGKAP KHUSUS ADMIN
            <>
              <Link
                to="/admin-dashboard"
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition ${
                  location.pathname === '/admin-dashboard' 
                    ? 'bg-blue-50 text-blue-900 font-extrabold' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>📊</span> Dashboard Admin
              </Link>
              <Link
                to="/admin-education"
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition ${
                  location.pathname === '/admin-education' 
                    ? 'bg-blue-50 text-blue-900 font-extrabold' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>📚</span> Kelola Edukasi
              </Link>
              <Link
                to="/admin-challenge"
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition ${
                  location.pathname === '/admin-challenge' 
                    ? 'bg-blue-50 text-blue-900 font-extrabold' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>🎯</span> Kelola Tantangan
              </Link>
            </>
          ) : (
            // MENU KHUSUS USER (REMAJA)
            <>
              <Link
                to="/dashboard"
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition ${
                  location.pathname === '/dashboard' 
                    ? 'bg-blue-50 text-blue-900 font-extrabold' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>📊</span> Dashboard
              </Link>
              <Link
                to="/assessment"
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition ${
                  location.pathname === '/assessment' 
                    ? 'bg-blue-50 text-blue-900 font-extrabold' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>📝</span> Asesmen & Log Harian
              </Link>
              <Link
                to="/challenge"
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition ${
                  location.pathname === '/challenge' 
                    ? 'bg-blue-50 text-blue-900 font-extrabold' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>🏆</span> Tantangan
              </Link>
              <Link
                to="/education"
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition ${
                  location.pathname === '/education' 
                    ? 'bg-blue-50 text-blue-900 font-extrabold' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>📖</span> Edukasi
              </Link>
            </>
          )}

          <Link
            to="/profile"
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition ${
              location.pathname === '/profile' 
                ? 'bg-blue-50 text-blue-900 font-extrabold' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span>👤</span> Profil
          </Link>
        </nav>
      </div>

      {/* Tombol Logout */}
      <div className="pt-4 border-t border-slate-100">
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-red-600 hover:bg-red-50 font-bold text-xs transition cursor-pointer"
        >
          <span>🚪</span> Keluar
        </button>
      </div>
    </aside>
  );
}