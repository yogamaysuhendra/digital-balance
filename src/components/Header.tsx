import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Header() {
  const [userName, setUserName] = useState<string>('');

  useEffect(() => {
    // Membaca nama user secara dinamis dari localStorage
    const storedName = localStorage.getItem('user_name') || 'User';
    setUserName(storedName);
  }, []);

  // Inisial avatar otomatis menyesuaikan nama (Huruf pertama)
  const avatarInitial = userName ? userName.charAt(0).toUpperCase() : 'U';

  return (
    <header className="flex justify-between items-center mb-8">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Halo, {userName} 👋</h2>
        <p className="text-xs text-slate-500 mt-0.5">Yuk jaga keseimbangan dunia digitalmu hari ini!</p>
      </div>
      <div className="flex items-center gap-3">
        <Link to="/notifications" className="p-2.5 bg-white rounded-full border border-slate-200 text-sm shadow-sm hover:bg-slate-50">
          🔔
        </Link>
        <Link to="/profile" className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm hover:bg-slate-50">
          <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
            {avatarInitial}
          </div>
          <span className="text-xs font-bold text-slate-700">{userName}</span>
        </Link>
      </div>
    </header>
  );
}