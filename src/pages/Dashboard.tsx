import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { getWeeklyData, formatMinutes, type DailyUsage } from '../utils/storage';
import { getUserDashboard } from '../services/api';
import { getCurrentUser } from '../services/auth';
import { motion } from 'framer-motion';
import AnimatedCounter from '../components/AnimatedCounter';
import {
  Clock,
  TrendingDown,
  Calendar,
  Flame,
  Sparkles,
  Smile,
  Meh,
  BatteryLow,
  CloudRain,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Download,
  Users,
  CheckCircle2,
  PieChart as PieChartIcon
} from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const storedRole = localStorage.getItem('user_role') || 'user';
  const isAdmin = storedRole.toLowerCase() === 'admin';

  const [weeklyData, setWeeklyData] = useState<DailyUsage[]>(() => getWeeklyData());
  const [latestSas, setLatestSas] = useState<any | null>(null);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!isAdmin && currentUser?.id) {
      getUserDashboard(currentUser.id)
        .then((res) => {
          const sasData = res?.latest_sas ?? res?.data?.latest_sas ?? null;
          setLatestSas(sasData);

          if (sasData === null) {
            localStorage.removeItem('has_completed_pretest');
            navigate('/pre-test', { replace: true });
            return;
          } else {
            localStorage.setItem('has_completed_pretest', 'true');
          }

          const logs = res?.weekly_logs || res?.data?.weekly_logs || res?.logs;
          if (Array.isArray(logs) && logs.length > 0) {
            setWeeklyData((prev) =>
              prev.map((dayItem) => {
                const matched = logs.find(
                  (l: any) =>
                    String(l.day_name || l.date || '').toLowerCase() === dayItem.date.toLowerCase()
                );
                if (matched) {
                  const mins =
                    typeof matched.totalMinutes === 'number'
                      ? matched.totalMinutes
                      : Math.round(Number(matched.duration_hours || 0) * 60);
                  return { ...dayItem, totalMinutes: mins };
                }
                return dayItem;
              })
            );
          }
        })
        .catch((err) => {
          console.error('Gagal memuat dashboard user dari server:', err);
        });
    }
  }, [isAdmin, navigate]);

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

  // Logika Streak Harian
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

  const activeDayData = weeklyData.find(d => d.date.toLowerCase() === selectedDay.toLowerCase()) || weeklyData[0] || { date: 'Senin', totalMinutes: 0 };
  const totalWeeklyMinutes = weeklyData.reduce((acc, curr) => acc + curr.totalMinutes, 0);
  
  const daysRecordedCount = weeklyData.filter(d => d.totalMinutes > 0).length;
  const averageDailyMinutes = daysRecordedCount > 0 ? Math.round(totalWeeklyMinutes / weeklyData.length) : 0;
  
  const HEALTHY_LIMIT_MINUTES = 120;
  const isDayOverLimit = activeDayData.totalMinutes > HEALTHY_LIMIT_MINUTES;

  // Persentase lingkaran gauge batas sehat (radius 40, circumference ~251.2)
  const percentLimit = activeDayData.totalMinutes > 0
    ? Math.min(Math.round((activeDayData.totalMinutes / HEALTHY_LIMIT_MINUTES) * 100), 100)
    : 0;
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (percentLimit / 100) * circumference;

  // Data Perhitungan untuk Diagram Donat / Pie Chart Mingguan
  const daysWith2Hours = weeklyData.filter(d => d.totalMinutes > 0 && d.totalMinutes <= 120).length;
  const daysWith4Hours = weeklyData.filter(d => d.totalMinutes > 120).length;
  const totalDaysFilled = daysWith2Hours + daysWith4Hours;

  const percent2Hours = totalDaysFilled > 0 ? Math.round((daysWith2Hours / totalDaysFilled) * 100) : 0;
  const percent4Hours = totalDaysFilled > 0 ? Math.round((daysWith4Hours / totalDaysFilled) * 100) : 0;
  const percent0Hours = totalDaysFilled === 0 ? 100 : Math.max(0, 100 - percent2Hours - percent4Hours);

  // SVG Donut Chart Slices (radius 60, circumference ~376.99)
  const pieCircumference = 2 * Math.PI * 60;
  const stroke2Hours = (percent2Hours / 100) * pieCircumference;
  const stroke4Hours = (percent4Hours / 100) * pieCircumference;
  const stroke0Hours = (percent0Hours / 100) * pieCircumference;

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
      <div className="min-h-screen bg-[#F5F7FB] flex font-sans text-slate-900">
        <Sidebar />
        <main className="flex-1 p-4 sm:p-6 md:p-8 pb-24 md:pb-8 overflow-y-auto">
          <Header />

          {/* Banner Sapaan Admin */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-6 p-6 sm:p-8 bg-white border border-slate-100 rounded-2xl shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Panel Pengawasan Terpadu</span>
              </span>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Pusat Data Administrator</h1>
              <p className="text-xs text-slate-500 mt-1 max-w-xl">
                Pantau riwayat hasil pretest, kategori kecanduan gadget, dan rekaman durasi harian (2 Jam / 4 Jam) seluruh pengguna secara real-time.
              </p>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleDownloadExcel}
              className="px-4 py-2.5 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV (Excel)</span>
            </motion.button>
          </motion.div>

          {/* Grid Kartu Metrik Admin Berikon Pastel */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-8">
            {[
              { label: 'Total Responden', count: userRecords.length, sub: 'Akun terdaftar', icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
              { label: 'Risiko Tinggi / Over Limit', count: userRecords.filter((r: any) => r.status?.includes('Over') || r.score?.includes('Tinggi')).length, sub: 'Perlu perhatian', icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-50' },
              { label: 'Kategori Normal / Sehat', count: userRecords.filter((r: any) => r.status?.includes('Sehat') || r.score?.includes('Normal')).length, sub: 'Kondisi seimbang', icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            ].map((metric, i) => {
              const Icon = metric.icon;
              return (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.1 }}
                  whileHover={{ y: -3 }}
                  className="bg-white p-6 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{metric.label}</span>
                    <h3 className={`text-3xl font-extrabold mt-1.5 ${metric.color}`}>
                      <AnimatedCounter value={metric.count} />
                    </h3>
                    <span className={`text-[11px] font-medium ${metric.color}`}>{metric.sub}</span>
                  </div>
                  <div className={`w-12 h-12 ${metric.bg} ${metric.color} rounded-xl flex items-center justify-center`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Tabel Data Pretest Ber-Badge Pil */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white p-6 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] space-y-4"
          >
            <div className="border-b border-slate-100 pb-4">
              <h3 className="font-bold text-slate-900 text-sm">Data Hasil Pretest & Asesmen Pengguna</h3>
              <p className="text-xs text-slate-500 mt-0.5">Riwayat hasil kuesioner dan data total durasi penggunaan layar dari akun pengguna</p>
            </div>

            <div className="overflow-x-auto">
              {userRecords.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs font-semibold">
                  Belum ada data responden atau pengguna yang menyelesaikan pretest.
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-100 uppercase text-[10px] font-bold bg-slate-50/70">
                      <th className="py-3 px-4 rounded-l-xl">No</th>
                      <th className="py-3 px-4">Nama Pengguna</th>
                      <th className="py-3 px-4">Tanggal Pretest</th>
                      <th className="py-3 px-4">Skor & Kategori</th>
                      <th className="py-3 px-4">Total Screen Time</th>
                      <th className="py-3 px-4">Status Harian</th>
                      <th className="py-3 px-4 rounded-r-xl">Kontak</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                    {userRecords.map((user: any, idx: number) => {
                      const isHigh = user.score?.includes('Tinggi') || user.status?.includes('Over');
                      return (
                        <motion.tr
                          key={user.id || idx}
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: idx * 0.04 }}
                          whileHover={{ backgroundColor: 'rgba(248, 250, 252, 0.8)' }}
                          className="transition-colors"
                        >
                          <td className="py-3.5 px-4 text-slate-400">{idx + 1}</td>
                          <td className="py-3.5 px-4 font-bold text-slate-900">{user.name}</td>
                          <td className="py-3.5 px-4 text-slate-500">{user.date}</td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              isHigh
                                ? 'bg-rose-50 text-rose-600 border border-rose-200'
                                : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                            }`}>
                              {user.score}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-indigo-600 font-bold">{user.totalWeekly}</td>
                          <td className="py-3.5 px-4">
                            <span className={`font-semibold ${user.status?.includes('Over') ? 'text-rose-600' : 'text-emerald-600'}`}>
                              {user.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-500">{user.phone}</td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  // -------------------------------------------------------------
  // TAMPILAN DASHBOARD USER
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#F5F7FB] flex font-sans text-slate-900 relative">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-6 md:p-8 pb-24 md:pb-8 overflow-y-auto">
        <Header />

        {/* Notifikasi Batas Sehat */}
        {activeDayData.totalMinutes > 0 && isDayOverLimit && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-rose-50/90 border border-rose-200/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-rose-900">Batas Wajar Terlampaui</h4>
                <p className="text-[11px] text-rose-700 mt-0.5">
                  Durasi gadget hari {activeDayData.date} ({formatMinutes(activeDayData.totalMinutes)}) melewati standar sehat remaja (2 jam / 120 menit).
                </p>
              </div>
            </div>
            <motion.a
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              href="/assessment"
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-all text-center self-start sm:self-auto"
            >
              Atur Log →
            </motion.a>
          </motion.div>
        )}

        {/* Hero Banner Bergradien */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 p-6 sm:p-8 bg-gradient-to-br from-[#6366F1] via-[#4F46E5] to-[#4338CA] rounded-2xl text-white shadow-[0_8px_30px_rgba(79,70,229,0.25)] relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
        >
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/15 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-indigo-300/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-100 bg-white/15 px-3 py-1 rounded-full backdrop-blur-md mb-2">
              <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
              <span>Wellbeing Intelligence</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Halo, {getCurrentUser()?.name || 'Siswa'}!
            </h1>
            <p className="text-xs text-indigo-100/90 mt-1.5 leading-relaxed">
              Pantau keseimbangan waktu layarmu minggu ini dan selesaikan tantangan harian untuk meraih poin XP.
            </p>
          </div>

          <div className="relative z-10 shrink-0">
            <motion.a
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              href="/assessment"
              className="px-5 py-3 bg-white text-indigo-700 hover:bg-indigo-50 font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <span>Perbarui Log Hari Ini</span>
              <ArrowRight className="w-4 h-4" />
            </motion.a>
          </div>
        </motion.div>

        {latestSas && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mb-6 p-4 sm:p-5 bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                Number(latestSas.total_score) > 31
                  ? 'bg-rose-50 text-rose-600'
                  : 'bg-emerald-50 text-emerald-600'
              }`}>
                {Number(latestSas.total_score) > 31 ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : (
                  <ShieldCheck className="w-5 h-5" />
                )}
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Status SAS-SV • Berdasarkan hasil skrining SAS-SV terbaru
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-0.5">
                  <span className="text-lg font-extrabold text-slate-900">
                    Skor: {latestSas.total_score}
                  </span>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                    Number(latestSas.total_score) > 31
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {latestSas.category}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Grid 4 Kartu Metrik dengan Staggered Animation & Count-Up */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Metrik 1: Total Screen Time */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            whileHover={{ y: -3 }}
            className="bg-white p-5 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] flex flex-col justify-between"
          >
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-slate-400">Total Minggu Ini</span>
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {totalWeeklyMinutes === 0 ? '0 jam' : (
                  <>
                    <AnimatedCounter value={Math.floor(totalWeeklyMinutes / 60)} /> jam {totalWeeklyMinutes % 60 > 0 && `${totalWeeklyMinutes % 60}m`}
                  </>
                )}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Akumulasi 7 hari</p>
            </div>
          </motion.div>

          {/* Metrik 2: Rata-Rata Harian */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            whileHover={{ y: -3 }}
            className="bg-white p-5 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] flex flex-col justify-between"
          >
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-slate-400">Rata-Rata Harian</span>
              <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <TrendingDown className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {averageDailyMinutes === 0 ? '0 menit' : (
                  <>
                    <AnimatedCounter value={Math.floor(averageDailyMinutes / 60)} /> jam {averageDailyMinutes % 60 > 0 && `${averageDailyMinutes % 60}m`}
                  </>
                )}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Target sehat &lt; 2 jam/hari</p>
            </div>
          </motion.div>

          {/* Metrik 3: Durasi Hari Terpilih */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            whileHover={{ y: -3 }}
            className="bg-white p-5 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] flex flex-col justify-between"
          >
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-slate-400">Hari {activeDayData.date}</span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {activeDayData.totalMinutes === 0 ? '0 jam' : `${Math.floor(activeDayData.totalMinutes / 60)} jam`}
              </h3>
              <p className={`text-[11px] font-semibold mt-0.5 ${
                activeDayData.totalMinutes === 0
                  ? 'text-slate-400'
                  : isDayOverLimit
                  ? 'text-rose-600'
                  : 'text-emerald-600'
              }`}>
                {activeDayData.totalMinutes === 0
                  ? 'Belum diisi'
                  : isDayOverLimit
                  ? 'Melebihi batas wajar (4 Jam)'
                  : 'Dalam batas sehat (2 Jam)'}
              </p>
            </div>
          </motion.div>

          {/* Metrik 4: Streak Konsistensi dengan pulsing glow */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            whileHover={{ y: -3 }}
            className="bg-white p-5 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] flex flex-col justify-between"
          >
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-slate-400">Streak Konsistensi</span>
              <motion.div
                animate={streakCount > 0 ? { scale: [1, 1.12, 1] } : {}}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center"
              >
                <Flame className="w-4 h-4" />
              </motion.div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                <AnimatedCounter value={streakCount} suffix=" Hari" />
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Bertambah setiap mencatat durasi sehat (2 Jam/hari) • Reset jika Over Limit (4 Jam/hari)
              </p>
            </div>
          </motion.div>
        </div>

        {/* Konten Utama 2 Kolom */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Kolom Kiri: Visualisasi Grafik & Ring Gauge */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Visualisasi Ring Gauge & Pill Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="bg-white p-6 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)]"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Rekapitulasi Durasi Layar Minggu Ini</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Batas ideal harian: 2 Jam/hari. Klik salah satu batang hari untuk melihat rincian detailnya.</p>
                </div>
                <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full self-start sm:self-auto">
                  Interaktif 60fps
                </span>
              </div>

              {/* Bagian Ring Gauge dan Pill Chart Berdampingan */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pt-2 pb-4">
                {/* Circular Progress Ring Gauge */}
                <div className="md:col-span-4 flex flex-col items-center justify-center p-4 bg-slate-50/70 rounded-2xl border border-slate-100">
                  <div className="relative w-28 h-28 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="#E2E8F0"
                        strokeWidth="8"
                        fill="transparent"
                      />
                      {activeDayData.totalMinutes > 0 && (
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          stroke={isDayOverLimit ? '#F43F5E' : '#5B5CE6'}
                          strokeWidth="8"
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeDashoffset}
                          strokeLinecap="round"
                          fill="transparent"
                          className="transition-all duration-700 ease-out"
                        />
                      )}
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center text-center">
                      <span className="text-lg font-extrabold text-slate-900 leading-none">{percentLimit}%</span>
                      <span className="text-[9px] text-slate-400 font-medium mt-0.5">dari 2 Jam</span>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-800 mt-2">{activeDayData.date}</span>
                  <span className="text-[10px] text-slate-500 font-medium">
                    {activeDayData.totalMinutes === 0 ? 'Belum diisi (0 jam)' : formatMinutes(activeDayData.totalMinutes)}
                  </span>
                </div>

                {/* Pill Bar Chart Mingguan dengan Spring Animation */}
                <div className="md:col-span-8">
                  <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-40 pt-4 pb-2 border-b border-slate-100">
                    {weeklyData.map((d, idx) => {
                      const isSelected = selectedDay.toLowerCase() === d.date.toLowerCase();
                      const isOver = d.totalMinutes > 120;
                      const heightPercent = d.totalMinutes > 0 ? Math.min(Math.round((d.totalMinutes / 300) * 100), 100) : 0;
                      
                      return (
                        <motion.div 
                          key={idx} 
                          onClick={() => setSelectedDay(d.date)}
                          whileHover={{ scale: 1.08, y: -4 }}
                          whileTap={{ scale: 0.95 }}
                          className={`flex flex-col items-center gap-2 h-full justify-end cursor-pointer p-1.5 rounded-xl transition-colors duration-150 ${
                            isSelected
                              ? 'bg-indigo-50/80 ring-1 ring-indigo-200'
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          <span className="text-[9px] font-bold text-slate-400">
                            {d.totalMinutes === 0 ? '0m' : formatMinutes(d.totalMinutes)}
                          </span>
                          <div className="w-full max-w-[28px] bg-slate-100 rounded-full h-full flex items-end overflow-hidden p-0.5">
                            <motion.div
                              initial={{ height: 0 }}
                              animate={{ height: `${heightPercent}%` }}
                              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                              className={`w-full rounded-full ${
                                heightPercent === 0
                                  ? 'bg-transparent'
                                  : isOver
                                  ? 'bg-rose-500'
                                  : isSelected
                                  ? 'bg-[#5B5CE6]'
                                  : 'bg-slate-300'
                              }`}
                            />
                          </div>
                          <span className={`text-[11px] font-semibold ${isSelected ? 'text-indigo-600 font-bold' : 'text-slate-500'}`}>
                            {d.date.slice(0, 3)}
                          </span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Komponen Diagram Donut / Pie Chart Proporsi Screen Time */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-white p-6 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <PieChartIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">
                      Distribusi & Proporsi Durasi Screen Time
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Visualisasi proporsi pemenuhan target sehat (2 Jam) vs risiko tinggi (4 Jam) mingguan
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full self-start sm:self-auto">
                  7 Hari Terakhir
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* Donut Chart SVG dengan transisi halus */}
                <div className="md:col-span-5 flex flex-col items-center justify-center py-2">
                  <div className="relative w-36 h-36 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 140 140">
                      {/* Background Circle */}
                      <circle
                        cx="70"
                        cy="70"
                        r="60"
                        stroke="#F1F5F9"
                        strokeWidth="14"
                        fill="transparent"
                      />
                      {/* 2 Jam Slice (Emerald) */}
                      {percent2Hours > 0 && (
                        <circle
                          cx="70"
                          cy="70"
                          r="60"
                          stroke="#10B981"
                          strokeWidth="14"
                          strokeDasharray={`${stroke2Hours} ${pieCircumference}`}
                          strokeDashoffset="0"
                          fill="transparent"
                          className="transition-all duration-700 ease-out"
                        />
                      )}
                      {/* 4 Jam Slice (Rose) */}
                      {percent4Hours > 0 && (
                        <circle
                          cx="70"
                          cy="70"
                          r="60"
                          stroke="#F43F5E"
                          strokeWidth="14"
                          strokeDasharray={`${stroke4Hours} ${pieCircumference}`}
                          strokeDashoffset={`-${stroke2Hours}`}
                          fill="transparent"
                          className="transition-all duration-700 ease-out"
                        />
                      )}
                      {/* Belum terisi (Slate kosong) */}
                      {totalDaysFilled === 0 && (
                        <circle
                          cx="70"
                          cy="70"
                          r="60"
                          stroke="#E2E8F0"
                          strokeWidth="14"
                          strokeDasharray={`${stroke0Hours} ${pieCircumference}`}
                          strokeDashoffset="0"
                          fill="transparent"
                        />
                      )}
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center text-center">
                      <span className="text-xl font-extrabold text-slate-900 leading-none">
                        {totalDaysFilled === 0 ? '0%' : `${percent2Hours}%`}
                      </span>
                      <span className="text-[9px] text-slate-400 font-medium mt-1">
                        {totalDaysFilled === 0 ? 'Belum Ada Data' : 'Disiplin Sehat'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Keterangan & Rincian Kartu */}
                <div className="md:col-span-7 space-y-3 text-xs">
                  {/* Item 1: 2 Jam */}
                  <motion.div
                    whileHover={{ x: 4 }}
                    className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 shrink-0" />
                      <div>
                        <span className="font-bold text-emerald-950 block">Pola Sehat (2 Jam / Hari)</span>
                        <span className="text-[11px] text-emerald-700">{daysWith2Hours} hari tercatat sesuai rekomendasi</span>
                      </div>
                    </div>
                    <span className="font-extrabold text-emerald-700 text-sm">{percent2Hours}%</span>
                  </motion.div>

                  {/* Item 2: 4 Jam */}
                  <motion.div
                    whileHover={{ x: 4 }}
                    className="p-3 bg-rose-50/70 border border-rose-100 rounded-xl flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-3.5 h-3.5 rounded-full bg-rose-500 shrink-0" />
                      <div>
                        <span className="font-bold text-rose-950 block">Over Limit (4 Jam / Hari)</span>
                        <span className="text-[11px] text-rose-700">{daysWith4Hours} hari melebihi batas wajar</span>
                      </div>
                    </div>
                    <span className="font-extrabold text-rose-700 text-sm">{percent4Hours}%</span>
                  </motion.div>

                  {/* Info Status Hari Terpilih */}
                  <div className="p-3 bg-slate-50/70 border border-slate-100 rounded-xl flex items-center justify-between text-slate-600">
                    <span className="text-[11px]">
                      Hari terpilih (<strong className="text-indigo-600">{activeDayData.date}</strong>):
                    </span>
                    <span className={`font-bold ${
                      activeDayData.totalMinutes === 0
                        ? 'text-slate-400 font-semibold'
                        : isDayOverLimit
                        ? 'text-rose-600'
                        : 'text-emerald-600'
                    }`}>
                      {activeDayData.totalMinutes === 0
                        ? 'Belum diisi (0 jam)'
                        : activeDayData.totalMinutes === 240
                        ? '4 Jam (Perlu Pengurangan)'
                        : '2 Jam (Kondisi Ideal)'}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

          </div>

          {/* Kolom Kanan: Streak Kaya & Mood Tracker */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Kartu Streak Bergradien Kaya */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.35 }}
              whileHover={{ scale: 1.02 }}
              className={`p-6 rounded-2xl text-white shadow-[0_8px_25px_rgba(249,115,22,0.2)] flex items-center justify-between transition-all duration-300 relative overflow-hidden ${
                streakCount > 0 
                  ? 'bg-gradient-to-br from-amber-500 via-orange-500 to-rose-600' 
                  : 'bg-gradient-to-br from-slate-400 to-slate-600 opacity-90'
              }`}
            >
              <div className="relative z-10">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full backdrop-blur-xs">
                  <Flame className="w-3 h-3" />
                  <span>{streakCount > 0 ? 'Streak Konsistensi' : 'Streak Istirahat'}</span>
                </span>
                <h3 className="text-3xl font-extrabold mt-2.5 tracking-tight">{streakCount} Hari</h3>
                <p className="text-xs text-white/90 mt-1">
                  {streakCount > 0 ? 'Pertahankan fokus harianmu besok!' : 'Masuk lagi besok untuk menyalakan streak!'}
                </p>
              </div>
              <motion.div
                animate={streakCount > 0 ? { rotate: [0, 5, -5, 0], scale: [1, 1.08, 1] } : {}}
                transition={{ duration: 2.5, repeat: Infinity }}
                className="relative z-10 w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shrink-0"
              >
                <Flame className={`w-7 h-7 ${streakCount > 0 ? 'text-amber-200' : 'text-white/60'}`} />
              </motion.div>
            </motion.div>

            {/* Widget Mood Tracker Harian dengan Tombol Bouncing Ekspresif */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.4 }}
              className="bg-white p-6 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] space-y-4"
            >
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Mood Tracker Harian</h3>
                <p className="text-xs text-slate-400 mt-0.5">Bagaimana kondisi pikiranmu hari ini?</p>
              </div>

              {currentMood ? (
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="p-4 bg-indigo-50/70 border border-indigo-100 rounded-xl text-center space-y-1.5"
                >
                  <p className="text-xs text-slate-500">Pilihan mood hari ini:</p>
                  <p className="text-sm font-bold text-indigo-700">{currentMood}</p>
                  <button 
                    onClick={() => { setCurrentMood(''); localStorage.removeItem(todayKey); }}
                    className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold hover:underline pt-1 block mx-auto cursor-pointer"
                  >
                    Ganti Pilihan Mood
                  </button>
                </motion.div>
              ) : (
                <div className="grid grid-cols-5 gap-1.5 text-center">
                  {[
                    { label: 'Hebat', text: 'Sangat Produktif', icon: Sparkles, color: 'text-amber-500', hover: 'hover:bg-amber-50 hover:border-amber-200' },
                    { label: 'Senang', text: 'Tenang & Bahagia', icon: Smile, color: 'text-emerald-500', hover: 'hover:bg-emerald-50 hover:border-emerald-200' },
                    { label: 'Biasa', text: 'Biasa Saja', icon: Meh, color: 'text-blue-500', hover: 'hover:bg-blue-50 hover:border-blue-200' },
                    { label: 'Lelah', text: 'Lelah / Capek', icon: BatteryLow, color: 'text-purple-500', hover: 'hover:bg-purple-50 hover:border-purple-200' },
                    { label: 'Stres', text: 'Stres / Overwhelmed', icon: CloudRain, color: 'text-rose-500', hover: 'hover:bg-rose-50 hover:border-rose-200' },
                  ].map((m) => {
                    const Icon = m.icon;
                    return (
                      <motion.button
                        key={m.label}
                        onClick={() => handleSelectMood(m.text)}
                        whileHover={{ scale: 1.15, rotate: 4 }}
                        whileTap={{ scale: 0.85 }}
                        className={`p-2.5 bg-slate-50/70 border border-slate-100 rounded-xl transition-colors flex flex-col items-center gap-1 cursor-pointer ${m.hover}`}
                        title={m.text}
                      >
                        <Icon className={`w-5 h-5 ${m.color}`} />
                        <span className="text-[9px] font-semibold text-slate-600">{m.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </motion.div>

            {/* Rekomendasi Batas Screen Time */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.45 }}
              className="bg-white p-6 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] space-y-3"
            >
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Standar Batas Sehat</h3>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Berdasarkan pedoman kesehatan digital, durasi rekreasi layar maksimal untuk remaja adalah <strong>2 jam per hari</strong>. Gunakan waktu luang untuk aktivitas fisik dan interaksi tatap muka.
              </p>
              <div className="pt-2">
                <motion.a
                  whileHover={{ x: 3 }}
                  href="/education"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  <span>Baca Edukasi Keseimbangan Layar</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </motion.a>
              </div>
            </motion.div>

          </div>

        </div>
      </main>
    </div>
  );
}
