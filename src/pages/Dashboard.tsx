import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { getWeeklyData, formatMinutes } from '../utils/storage';

export default function Dashboard() {
  const storedRole = localStorage.getItem('user_role') || 'user';
  const isAdmin = storedRole.toLowerCase() === 'admin';

  const weeklyData = getWeeklyData();

  const [selectedDay, setSelectedDay] = useState<string>(weeklyData[0]?.date || 'Senin');
  const [streakCount, setStreakCount] = useState<number>(0);

  // State untuk Mood Harian User
  const todayKey = `user_daily_mood_${new Date().toISOString().slice(0, 10)}`;
  const [currentMood, setCurrentMood] = useState<string>(() => {
    return localStorage.getItem(todayKey) || '';
  });

  const handleSelectMood = (moodText: string) => {
    setCurrentMood(moodText);
    localStorage.setItem(todayKey, moodText);
  };

  // Sinkronkan hari yang sedang dipilih ke localStorage agar bisa dibaca di halaman Notifikasi
  useEffect(() => {
    if (!isAdmin) {
      const activeDay = weeklyData.find(d => d.date.toLowerCase() === selectedDay.toLowerCase()) || weeklyData[0];
      if (activeDay) {
        localStorage.setItem('active_day_name', activeDay.date);
        localStorage.setItem('active_day_minutes', activeDay.totalMinutes.toString());
      }
    }
  }, [selectedDay, weeklyData, isAdmin]);

  // Logika Streak Harian: 0 hari (redup) saat pertama kali/reset, nambah +1 (menyala) jika login esok harinya
  useEffect(() => {
    if (!isAdmin) {
      const todayStr = new Date().toISOString().slice(0, 10);
      const lastLoginDate = localStorage.getItem('last_login_date');
      let currentStreak = Number(localStorage.getItem('user_streak') || 0);

      if (!lastLoginDate) {
        localStorage.setItem('user_streak', '0');
        localStorage.setItem('last_login_date', todayStr);
        currentStreak = 0;
      } else if (lastLoginDate !== todayStr) {
        const lastDate = new Date(lastLoginDate);
        const todayDate = new Date(todayStr);
        const diffTime = todayDate.getTime() - lastDate.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          currentStreak += 1;
        } else if (diffDays > 1) {
          currentStreak = 0;
        }
        
        localStorage.setItem('user_streak', currentStreak.toString());
        localStorage.setItem('last_login_date', todayStr);
      }
      setStreakCount(currentStreak);
    }
  }, [isAdmin]);

  const activeDayData = weeklyData.find(d => d.date.toLowerCase() === selectedDay.toLowerCase()) || weeklyData[0];
  const totalWeeklyMinutes = weeklyData.reduce((acc, curr) => acc + curr.totalMinutes, 0);
  const averageDailyMinutes = weeklyData.length > 0 ? Math.round(totalWeeklyMinutes / weeklyData.length) : 0;
  const HEALTHY_LIMIT_MINUTES = 120;
  const isDayOverLimit = activeDayData.totalMinutes > HEALTHY_LIMIT_MINUTES;

  const totalApps = weeklyData.reduce(
    (acc, curr) => {
      acc.tiktok += curr.apps.tiktok || 0;
      acc.instagram += curr.apps.instagram || 0;
      acc.youtube += curr.apps.youtube || 0;
      acc.game += curr.apps.game || 0;
      acc.whatsapp += curr.apps.whatsapp || 0;
      acc.others += curr.apps.others || 0;
      return acc;
    },
    { tiktok: 0, instagram: 0, youtube: 0, game: 0, whatsapp: 0, others: 0 }
  );

  // -------------------------------------------------------------
  // TAMPILAN DASHBOARD ADMIN
  // -------------------------------------------------------------
  if (isAdmin) {
    const savedRecords = JSON.parse(localStorage.getItem('all_user_assessments') || '[]');
    const userRecords = savedRecords;

    const handleDownloadExcel = () => {
      if (userRecords.length === 0) {
        alert('Belum ada data responden untuk diunduh.');
        return;
      }
      const headers = ['ID,Nama Pengguna,Tanggal Pretest,Skor & Kategori,Total Screen Time,Status Harian,No Telepon\n'];
      const rows = userRecords.map((item: any) => 
        `${item.id},"${item.name}",${item.date},"${item.score}","${item.totalWeekly}","${item.status}",${item.phone}`
      ).join('\n');
      
      const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `laporan_pretest_pengguna_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    return (
      <div className="min-h-screen bg-[#f4f7fe] flex font-sans text-slate-800">
        <Sidebar />
        <main className="flex-1 p-8 overflow-y-auto">
          <Header />

          <div className="mb-6 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Halo, Administrator 🛠️</h1>
              <p className="text-xs text-slate-500 mt-1">Panel pengawasan data pretest dan hasil asesmen pengguna yang terintegrasi secara real-time.</p>
            </div>
            
            <button
              onClick={handleDownloadExcel}
              className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-2xl shadow-md transition flex items-center gap-2 cursor-pointer"
            >
              <span>📊</span> Download Data Excel (CSV)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase">Total Responden Masuk</span>
                <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{userRecords.length} Pengguna</h3>
              </div>
              <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-2xl flex items-center justify-center text-xl font-bold">📝</div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase">Risiko Tinggi / Over Limit</span>
                <h3 className="text-2xl font-extrabold text-red-600 mt-1">
                  {userRecords.filter((r: any) => r.status.includes('Over')).length} Pengguna
                </h3>
              </div>
              <div className="w-12 h-12 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center text-xl font-bold">⚠️</div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase">Kategori Normal / Sehat</span>
                <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">
                  {userRecords.filter((r: any) => r.status.includes('Sehat')).length} Pengguna
                </h3>
              </div>
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-xl font-bold">✅</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="font-bold text-slate-900 text-sm">Data Hasil Pretest & Asesmen Pengguna</h3>
              <p className="text-xs text-slate-400 mt-0.5">Hanya menampilkan data riwayat dari akun user yang telah melakukan asesmen</p>
            </div>

            <div className="overflow-x-auto">
              {userRecords.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs font-semibold">
                  Belum ada data responden atau user yang melakukan asesmen/pretest.
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-100 uppercase text-[10px] font-bold">
                      <th className="py-3 px-4">No</th>
                      <th className="py-3 px-4">Nama Pengguna</th>
                      <th className="py-3 px-4">Tanggal Pretest</th>
                      <th className="py-3 px-4">Skor & Kategori</th>
                      <th className="py-3 px-4">Total Screen Time</th>
                      <th className="py-3 px-4">Status Harian</th>
                      <th className="py-3 px-4">Kontak</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 font-semibold text-slate-700">
                    {userRecords.map((user: any, idx: number) => (
                      <tr key={user.id || idx} className="hover:bg-slate-50/50 transition">
                        <td className="py-3 px-4 text-slate-400">{idx + 1}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">{user.name}</td>
                        <td className="py-3 px-4 text-slate-500">{user.date}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                            user.score?.includes('Tinggi') ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                          }`}>
                            {user.score}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-blue-900 font-extrabold">{user.totalWeekly}</td>
                        <td className="py-3 px-4">
                          <span className={`font-bold ${user.status?.includes('Over') ? 'text-red-600' : 'text-emerald-600'}`}>
                            {user.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500">{user.phone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // -------------------------------------------------------------
  // TAMPILAN DASHBOARD USER
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#f4f7fe] flex font-sans text-slate-800 relative">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <Header />

        {activeDayData.totalMinutes > 0 && isDayOverLimit && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🚨</span>
              <div>
                <h4 className="text-xs font-bold text-red-900">Notifikasi Otomatis: Batas Sehat Terlampaui!</h4>
                <p className="text-[11px] text-red-700 mt-0.5">
                  Durasi gadget hari {activeDayData.date} ({formatMinutes(activeDayData.totalMinutes)}) melewati standar sehat remaja (2 jam / 120 menit).
                </p>
              </div>
            </div>
            <a href="/assessment" className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-sm transition">
              Atur Log →
            </a>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          <div className="lg:col-span-8 space-y-6">
            
            <div className="bg-gradient-to-r from-[#0e2a47] to-blue-900 p-8 rounded-3xl text-white shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <span className="text-xs text-blue-200 font-bold uppercase tracking-wider">Total Screen Time Minggu Ini</span>
                  <h2 className="text-3xl font-extrabold mt-1">{formatMinutes(totalWeeklyMinutes)}</h2>
                </div>
                <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-2xl backdrop-blur-md">📱</div>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-white/10 text-xs">
                <span className="text-blue-200">Rata-rata harian: <strong className="text-white">{formatMinutes(averageDailyMinutes)}</strong></span>
                <a href="/assessment" className="font-bold text-amber-300 hover:underline">Perbarui Log Harian →</a>
              </div>
            </div>

            {/* Grafik Batang Interaktif */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-slate-900 text-sm">Grafik Screen Time (Senin - Minggu)</h3>
                <span className="text-[10px] font-extrabold bg-blue-50 text-blue-700 px-3 py-1 rounded-full">💡 Klik Batang Grafik</span>
              </div>
              <p className="text-xs text-slate-400 mb-4">Pilih hari di bawah untuk menampilkan rincian detail durasinya.</p>
              
              <div className="grid grid-cols-7 gap-3 items-end h-44 pt-6 pb-2 border-b border-slate-100">
                {weeklyData.map((d, idx) => {
                  const isSelected = selectedDay.toLowerCase() === d.date.toLowerCase();
                  const isOver = d.totalMinutes > 120;
                  const heightPercent = d.totalMinutes > 0 ? Math.min(Math.round((d.totalMinutes / 300) * 100), 100) : 0;
                  
                  return (
                    <div 
                      key={idx} 
                      onClick={() => setSelectedDay(d.date)}
                      className={`flex flex-col items-center gap-2 h-full justify-end group cursor-pointer p-2 rounded-2xl transition-all ${
                        isSelected ? 'bg-blue-50/80 border border-blue-200 shadow-sm' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-[9px] font-bold text-slate-500">{formatMinutes(d.totalMinutes)}</span>
                      <div className="w-full max-w-[36px] bg-slate-100 rounded-xl h-full flex items-end overflow-hidden p-0.5">
                        <div className={`w-full rounded-lg transition-all duration-500 ${isOver ? 'bg-red-500' : isSelected ? 'bg-blue-700' : 'bg-blue-500'}`} style={{ height: `${heightPercent}%` }}></div>
                      </div>
                      <span className={`text-xs font-bold ${isSelected ? 'text-blue-900 underline' : 'text-slate-700'}`}>{d.date.slice(0, 3)}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Kotak Detail Harian */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-900 text-sm">Rincian Durasi Hari: <strong className="text-blue-900">{activeDayData.date}</strong></h3>
                <span className={`text-xs font-bold px-3 py-1.5 rounded-xl border ${activeDayData.totalMinutes > 120 ? 'bg-red-50 text-red-700 border-red-100' : 'bg-blue-50 text-blue-800 border-blue-100'}`}>
                  Total: {formatMinutes(activeDayData.totalMinutes)}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pt-1">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 block text-[10px] font-bold">🎵 TikTok</span>
                  <span className="font-extrabold text-slate-900 mt-1 block">{formatMinutes(activeDayData.apps.tiktok)}</span>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 block text-[10px] font-bold">📸 Instagram</span>
                  <span className="font-extrabold text-slate-900 mt-1 block">{formatMinutes(activeDayData.apps.instagram)}</span>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 block text-[10px] font-bold">▶️ YouTube</span>
                  <span className="font-extrabold text-slate-900 mt-1 block">{formatMinutes(activeDayData.apps.youtube)}</span>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 block text-[10px] font-bold">🎮 Game</span>
                  <span className="font-extrabold text-slate-900 mt-1 block">{formatMinutes(activeDayData.apps.game)}</span>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 block text-[10px] font-bold">💬 WhatsApp</span>
                  <span className="font-extrabold text-slate-900 mt-1 block">{formatMinutes(activeDayData.apps.whatsapp)}</span>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-slate-400 block text-[10px] font-bold">••• Lainnya</span>
                  <span className="font-extrabold text-slate-900 mt-1 block">{formatMinutes(activeDayData.apps.others)}</span>
                </div>
              </div>
            </div>

          </div>

          {/* Kolom Kanan */}
          <div className="lg:col-span-4 space-y-6">
            <div className={`p-6 rounded-3xl text-white shadow-sm flex items-center justify-between transition-all duration-300 ${
              streakCount > 0 
                ? 'bg-gradient-to-br from-amber-500 to-orange-600 shadow-orange-500/20 shadow-lg' 
                : 'bg-slate-400 opacity-90'
            }`}>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full">
                  {streakCount > 0 ? '🔥 Streak Konsistensi' : '💤 Streak Belum Menyala'}
                </span>
                <h3 className="text-3xl font-extrabold mt-3">{streakCount} Hari</h3>
                <p className="text-xs text-white/90 mt-1">
                  {streakCount > 0 
                    ? 'Pertahankan agar api terus menyala besok!' 
                    : 'Login lagi besok untuk menyalakan api streakmu!'}
                </p>
              </div>
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl backdrop-blur-md shadow-inner transition-all ${
                streakCount > 0 ? 'bg-white/20 scale-105 animate-pulse' : 'bg-black/10 opacity-60 grayscale'
              }`}>
                ⚡
              </div>
            </div>

            {/* Widget Mood Harian User */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-900 text-sm">💭 Bagaimana Mood-mu Hari Ini?</h3>
              </div>

              {currentMood ? (
                <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl text-center space-y-1">
                  <p className="text-xs text-slate-500 font-semibold">Mood yang kamu pilih hari ini:</p>
                  <p className="text-sm font-extrabold text-blue-900">{currentMood}</p>
                  <button 
                    onClick={() => { setCurrentMood(''); localStorage.removeItem(todayKey); }}
                    className="text-[10px] text-blue-600 hover:underline pt-1 block mx-auto font-bold cursor-pointer"
                  >
                    Ganti Mood
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-5 gap-2 text-center">
                  <button onClick={() => handleSelectMood('🌟 Sangat Produktif')} className="p-3 bg-slate-50 hover:bg-amber-50 hover:border-amber-200 border border-slate-100 rounded-2xl transition flex flex-col items-center gap-1 cursor-pointer">
                    <span className="text-xl">🌟</span>
                    <span className="text-[9px] font-bold text-slate-600">Hebat</span>
                  </button>
                  <button onClick={() => handleSelectMood('😊 Tenang & Bahagia')} className="p-3 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 border border-slate-100 rounded-2xl transition flex flex-col items-center gap-1 cursor-pointer">
                    <span className="text-xl">😊</span>
                    <span className="text-[9px] font-bold text-slate-600">Senang</span>
                  </button>
                  <button onClick={() => handleSelectMood('😐 Biasa Saja')} className="p-3 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 border border-slate-100 rounded-2xl transition flex flex-col items-center gap-1 cursor-pointer">
                    <span className="text-xl">😐</span>
                    <span className="text-[9px] font-bold text-slate-600">Biasa</span>
                  </button>
                  <button onClick={() => handleSelectMood('🔋 Lelah / Capek')} className="p-3 bg-slate-50 hover:bg-purple-50 hover:border-purple-200 border border-slate-100 rounded-2xl transition flex flex-col items-center gap-1 cursor-pointer">
                    <span className="text-xl">🔋</span>
                    <span className="text-[9px] font-bold text-slate-600">Lelah</span>
                  </button>
                  <button onClick={() => handleSelectMood('🌧️ Stres / Overwhelmed')} className="p-3 bg-slate-50 hover:bg-red-50 hover:border-red-200 border border-slate-100 rounded-2xl transition flex flex-col items-center gap-1 cursor-pointer">
                    <span className="text-xl">🌧️</span>
                    <span className="text-[9px] font-bold text-slate-600">Stres</span>
                  </button>
                </div>
              )}
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 text-sm">Akumulasi Mingguan Aplikasi</h3>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-2xl">
                  <span className="font-bold text-slate-700">🎵 TikTok</span>
                  <span className="font-extrabold text-blue-900">{formatMinutes(totalApps.tiktok)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-2xl">
                  <span className="font-bold text-slate-700">📸 Instagram</span>
                  <span className="font-extrabold text-blue-900">{formatMinutes(totalApps.instagram)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-2xl">
                  <span className="font-bold text-slate-700">▶️ YouTube</span>
                  <span className="font-extrabold text-blue-900">{formatMinutes(totalApps.youtube)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-2xl">
                  <span className="font-bold text-slate-700">🎮 Game</span>
                  <span className="font-extrabold text-blue-900">{formatMinutes(totalApps.game)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-2xl">
                  <span className="font-bold text-slate-700">💬 WhatsApp</span>
                  <span className="font-extrabold text-blue-900">{formatMinutes(totalApps.whatsapp)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-2xl">
                  <span className="font-bold text-slate-700">••• Lainnya</span>
                  <span className="font-extrabold text-blue-900">{formatMinutes(totalApps.others)}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}