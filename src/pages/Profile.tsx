import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

export default function Profile() {
  const userName = localStorage.getItem('user_name') || 'Nayla Novianda';
  const userRole = localStorage.getItem('user_role') || 'user';
  const isAdmin = userRole.toLowerCase() === 'admin';
  
  const [totalXP, setTotalXP] = useState(0);

  useEffect(() => {
    const fetchXP = () => {
      const savedXP = localStorage.getItem('user_total_xp');
      if (savedXP) {
        setTotalXP(Number(savedXP));
      } else {
        localStorage.setItem('user_total_xp', '0');
        setTotalXP(0);
      }
    };

    fetchXP();

    // Mendengarkan pembaruan XP secara real-time dari halaman lain (seperti Challenge)
    window.addEventListener('digital-balance-xp-updated', fetchXP);
    window.addEventListener('storage', fetchXP);

    return () => {
      window.removeEventListener('digital-balance-xp-updated', fetchXP);
      window.removeEventListener('storage', fetchXP);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#f4f7fe] flex font-sans text-slate-800">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <Header />

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Profil Pengguna</h1>
          <p className="text-xs text-slate-500 mt-1">Kelola informasi akun dan lihat pencapaian poin keseimbangan digital Anda.</p>
        </div>

        {/* Jika Admin, tata letak grid disesuaikan agar kotak profil tertata rapi */}
        <div className={`grid grid-cols-1 ${isAdmin ? 'lg:grid-cols-1' : 'lg:grid-cols-12'} gap-6`}>
          
          {/* Informasi Akun */}
          <div className={`${isAdmin ? 'max-w-md' : 'lg:col-span-4'} bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center h-fit`}>
            <div className="w-20 h-20 bg-blue-900 text-white text-2xl font-extrabold rounded-full mx-auto flex items-center justify-center mb-4 shadow-md">
              {userName.slice(0, 2).toUpperCase()}
            </div>
            <h2 className="font-bold text-slate-900 text-lg">{userName}</h2>
            <p className="text-xs text-slate-400 mt-0.5">Mahasiswa / Pengguna Aktif</p>
            
            <div className="mt-4 inline-block px-3 py-1 bg-blue-50 text-blue-700 font-extrabold text-[10px] rounded-full uppercase">
              Peran: {userRole}
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100 text-left space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold">Status Pre-Test:</span>
                <span className="font-bold text-emerald-600">Selesai</span>
              </div>
            </div>
          </div>

          {/* Pencapaian Poin XP & Badge Penghargaan (Hanya muncul jika BUKAN admin) */}
          {!isAdmin && (
            <div className="lg:col-span-8 space-y-6">
              
              {/* Kartu Total XP */}
              <div className="bg-gradient-to-r from-[#0e2a47] to-blue-900 p-8 rounded-3xl text-white shadow-sm flex flex-col justify-between">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <span className="text-xs text-blue-200 font-bold uppercase tracking-wider">Total Pencapaian</span>
                    <h3 className="text-3xl font-extrabold mt-1">{totalXP} XP</h3>
                  </div>
                  <span className="text-4xl">⭐</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Poin XP ini dikumpulkan dari keberhasilan Anda menyelesaikan berbagai tantangan keseimbangan digital. Terus tingkatkan kebiasaan sehat Anda!
                </p>
              </div>

              {/* Galeri Badge Penghargaan */}
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-900 text-sm mb-4">🏅 Galeri Badge & Penghargaan</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center">
                    <span className="text-3xl mb-2">🌙</span>
                    <h4 className="font-bold text-slate-900 text-xs">Tidur Nyenyak</h4>
                    <p className="text-[10px] text-slate-400 mt-1">Selesai Tantangan No Phone Before Sleep</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center">
                    <span className="text-3xl mb-2">🏃‍♂️</span>
                    <h4 className="font-bold text-slate-900 text-xs">Tubuh Bugar</h4>
                    <p className="text-[10px] text-slate-400 mt-1">Selesai Tantangan Move Your Body</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center opacity-50">
                    <span className="text-3xl mb-2">🔒</span>
                    <h4 className="font-bold text-slate-900 text-xs">Digital Master</h4>
                    <p className="text-[10px] text-slate-400 mt-1">Segera Terbuka (Streak 7 Hari)</p>
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>
      </main>
    </div>
  );
}