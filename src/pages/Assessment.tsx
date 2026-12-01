import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { getWeeklyData, saveDailyUsage, getWIBCurrentWeekKey } from '../utils/storage';
import { saveScreenLog, getUserDashboard } from '../services/api';
import { getCurrentUser } from '../services/auth';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { fireCelebrationConfetti } from '../utils/confetti';
import {
  Calendar,
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  Clock,
  CheckCircle2,
  X,
  BellRing
} from 'lucide-react';

interface ToastNotice {
  type: 'warning' | 'success';
  message: string;
  subMessage?: string;
}

export default function Assessment() {
  const navigate = useNavigate();
  const [weekly, setWeekly] = useState(getWeeklyData());
  const [selectedDay, setSelectedDay] = useState('Senin');
  const [selectedDuration, setSelectedDuration] = useState<number>(0);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [shake4Hours, setShake4Hours] = useState(false);

  // Meminta izin Web Push Notification native Chrome saat pertama kali halaman dibuka
  useEffect(() => {
    if ('Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
    }
  }, []);

  useEffect(() => {
    const currentData = getWeeklyData();
    setWeekly(currentData);
    const found = currentData.find(d => d.date.toLowerCase() === selectedDay.toLowerCase());
    if (found) {
      setSelectedDuration(found.totalMinutes);
    } else {
      setSelectedDuration(0);
    }
  }, [selectedDay]);

  const HEALTHY_LIMIT_MINUTES = 120; // Batas sehat 2 jam
  const totalMins = selectedDuration;
  const isOverLimit = totalMins > HEALTHY_LIMIT_MINUTES;

  const triggerNativeNotification = (day: string, hours: number) => {
    if ('Notification' in window) {
      const title = 'Peringatan Batas Layar Terlampaui!';
      const body = `Durasi hari ${day} adalah ${hours} jam. Melebihi batas rekomendasi sehat remaja (2 jam)!`;
      if (Notification.permission === 'granted') {
        new Notification(title, { body });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification(title, { body });
          }
        });
      }
    }
  };

  const handleSelectDuration = (minutes: number) => {
    setSelectedDuration(minutes);
    saveDailyUsage(selectedDay, minutes);
    setWeekly(getWeeklyData());

    localStorage.setItem('active_day_name', selectedDay);
    localStorage.setItem('active_day_minutes', minutes.toString());
    window.dispatchEvent(new Event('storage'));

    if (minutes > HEALTHY_LIMIT_MINUTES) {
      // Pilihan 4 Jam: Efek getar halus & Peringatan
      setShake4Hours(true);
      setTimeout(() => setShake4Hours(false), 500);

      setToast({
        type: 'warning',
        message: `Peringatan: Durasi Hari ${selectedDay} Over Limit (4 Jam)`,
        subMessage: 'Durasi melebihi batas harian dan streak di-reset. Yuk, kurangi waktu layar besok agar kembali ke Zona Sehat!'
      });
      triggerNativeNotification(selectedDay, 4);
    } else {
      // Pilihan 2 Jam: Selebrasi Confetti & Feedback Positif
      fireCelebrationConfetti();
      setToast({
        type: 'success',
        message: `Hebat! Durasi Hari ${selectedDay} di Zona Sehat`,
        subMessage: 'Kamu berhasil menjaga batas harian 2 Jam (+10 XP & +1 Streak). Pertahankan kebiasaan baik ini!'
      });
    }
  };

  const getDateForSelectedDay = (dayName: string): string => {
    const dayMap: Record<string, number> = {
      Senin: 0,
      Selasa: 1,
      Rabu: 2,
      Kamis: 3,
      Jumat: 4,
      Sabtu: 5,
      Minggu: 6,
    };
    const targetOffset = dayMap[dayName] ?? 0;
    const now = new Date();
    const currentDay = now.getDay(); // 0 = Minggu, 1 = Senin, ..., 6 = Sabtu
    const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
    const targetDate = new Date(now);
    targetDate.setDate(now.getDate() + mondayOffset + targetOffset);
    const yyyy = targetDate.getFullYear();
    const mm = String(targetDate.getMonth() + 1).padStart(2, '0');
    const dd = String(targetDate.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const durationToSave = selectedDuration === 0 ? 120 : selectedDuration;
    const specificLogDate = getDateForSelectedDay(selectedDay);
    
    // Simpan data ke storage mingguan user
    saveDailyUsage(selectedDay, durationToSave);

    const currentUser = getCurrentUser();
    if (currentUser?.id) {
      try {
        const logRes = await saveScreenLog(
          currentUser.id,
          specificLogDate,
          Number((durationToSave / 60).toFixed(2)),
          getWIBCurrentWeekKey()
        );
        if (logRes?.status === 'success' || logRes?.success === true) {
          const dashboardRes = await getUserDashboard(currentUser.id);
          const serverXp =
            dashboardRes?.xp_points ??
            dashboardRes?.user?.xp_points ??
            dashboardRes?.data?.xp_points ??
            dashboardRes?.data?.user?.xp_points;
          if (serverXp !== undefined && serverXp !== null) {
            localStorage.setItem('user_total_xp', String(Number(serverXp)));
            window.dispatchEvent(new Event('digital-balance-xp-updated'));
          }
        }
      } catch (err) {
        console.error('Gagal menyimpan log harian ke server:', err);
      }
    }

    localStorage.setItem('active_day_name', selectedDay);
    localStorage.setItem('active_day_minutes', durationToSave.toString());

    const userName = localStorage.getItem('user_name') || 'Pengguna Baru';
    const userEmail = localStorage.getItem('user_email') || '';
    
    const hours = Math.floor(durationToSave / 60);
    const mins = durationToSave % 60;
    const totalWeeklyStr = `${hours} jam ${mins > 0 ? `${mins} min` : ''}`.trim();
    
    const isOver = durationToSave > HEALTHY_LIMIT_MINUTES;
    const statusStr = isOver ? 'Over Limit (> 2 Jam)' : 'Sehat (Normal)';
    const scoreCategory = isOver ? '32 (Risiko Tinggi)' : '18 (Normal)';

    const newAssessmentRecord = {
      id: Date.now(),
      name: userName,
      date: new Date().toISOString().slice(0, 10),
      weekKey: getWIBCurrentWeekKey(),
      score: scoreCategory,
      totalWeekly: totalWeeklyStr,
      status: statusStr,
      email: userEmail
    };

    const existingRecords = JSON.parse(localStorage.getItem('all_user_assessments') || '[]');
    const filteredRecords = existingRecords.filter((r: any) => r.name !== userName);
    filteredRecords.unshift(newAssessmentRecord);
    localStorage.setItem('all_user_assessments', JSON.stringify(filteredRecords));

    if (durationToSave > HEALTHY_LIMIT_MINUTES) {
      triggerNativeNotification(selectedDay, hours);
    }

    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex font-sans text-slate-900 relative">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-6 md:p-8 pb-24 md:pb-8 overflow-y-auto">
        <Header />

        {/* TOAST NOTIFIKASI LANGSUNG DENGAN ANIMATEPRESENCE */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -15, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ duration: 0.3 }}
              className={`mb-6 p-4 rounded-2xl border flex items-start justify-between gap-3 shadow-md ${
                toast.type === 'warning'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  toast.type === 'warning' ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'
                }`}>
                  {toast.type === 'warning' ? <BellRing className="w-5 h-5 animate-bounce" /> : <CheckCircle2 className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="text-xs font-bold leading-snug">{toast.message}</h4>
                  {toast.subMessage && (
                    <p className={`text-[11px] mt-0.5 leading-relaxed ${
                      toast.type === 'warning' ? 'text-rose-700' : 'text-emerald-700'
                    }`}>
                      {toast.subMessage}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => setToast(null)}
                className="p-1 rounded-lg hover:bg-black/5 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full mb-2">
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Pencatatan Mandiri</span>
          </span>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Asesmen & Log Harian</h1>
          <p className="text-xs text-slate-500 mt-1">
            Pilih estimasi durasi penggunaan layar harianmu untuk memantau ritme keseimbangan digital.
          </p>
        </div>

        <motion.form
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          onSubmit={handleSubmit}
          className="max-w-2xl bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] space-y-6"
        >
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70 p-4 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-800">Pilih Hari Pencatatan</label>
                <span className="text-[11px] text-slate-400">Pilih hari untuk memperbarui alokasi durasi</span>
              </div>
            </div>
            <select
              value={selectedDay}
              onChange={(e) => {
                setSelectedDay(e.target.value);
                setToast(null);
              }}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:border-[#5B5CE6] focus:outline-none shadow-xs cursor-pointer"
            >
              {weekly.map(d => (
                <option key={d.date} value={d.date}>{d.date}</option>
              ))}
            </select>
          </div>

          {/* Pilihan 2 Jam atau 4 Jam dengan Efek Interaktif */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">Pilih Durasi Penggunaan Layar Harian:</h3>
              <span className="text-[11px] text-slate-400">
                {selectedDuration === 0 ? 'Belum dipilih' : `Durasi aktif: ${selectedDuration / 60} Jam`}
              </span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Opsi 1: 2 Jam */}
              <motion.div
                onClick={() => handleSelectDuration(120)}
                whileHover={{ scale: 1.03, y: -4 }}
                whileTap={{ scale: 0.96 }}
                className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between relative overflow-hidden ${
                  selectedDuration === 120
                    ? 'border-[#5B5CE6] bg-indigo-50/60 shadow-[0_8px_25px_rgba(91,92,230,0.2)] ring-2 ring-[#5B5CE6]/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    selectedDuration === 120 ? 'bg-[#5B5CE6] text-white shadow-xs' : 'bg-emerald-50 text-emerald-600'
                  }`}>
                    <Clock className="w-5 h-5" />
                  </div>
                  {selectedDuration === 120 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 bg-white px-2.5 py-0.5 rounded-full border border-indigo-200 shadow-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Terpilih</span>
                    </motion.span>
                  )}
                </div>

                <div className="mt-4">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-extrabold text-slate-900">2 Jam</span>
                    <span className="text-xs text-slate-500 font-medium">(120 Menit)</span>
                  </div>
                  <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                    ✓ Zona Sehat (Sesuai Batas Harian • +10 XP & +1 Streak)
                  </p>
                </div>
              </motion.div>

              {/* Opsi 2: 4 Jam dengan Horizontal Shake */}
              <motion.div
                onClick={() => handleSelectDuration(240)}
                animate={shake4Hours ? { x: [-8, 8, -6, 6, -3, 3, 0] } : {}}
                whileHover={{ scale: 1.03, y: -4 }}
                whileTap={{ scale: 0.96 }}
                className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between relative overflow-hidden ${
                  selectedDuration === 240
                    ? 'border-rose-500 bg-rose-50/60 shadow-[0_8px_25px_rgba(244,63,94,0.2)] ring-2 ring-rose-500/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    selectedDuration === 240 ? 'bg-rose-500 text-white shadow-xs' : 'bg-rose-50 text-rose-600'
                  }`}>
                    <Clock className="w-5 h-5" />
                  </div>
                  {selectedDuration === 240 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-white px-2.5 py-0.5 rounded-full border border-rose-200 shadow-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Terpilih</span>
                    </motion.span>
                  )}
                </div>

                <div className="mt-4">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-extrabold text-slate-900">4 Jam</span>
                    <span className="text-xs text-slate-500 font-medium">(240 Menit)</span>
                  </div>
                  <p className="text-[11px] text-rose-600 font-semibold mt-1">
                    ⚠ Over Limit (Melebihi Batas Harian • Reset Streak)
                  </p>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Kotak Ringkasan Total */}
          <div className={`p-4 rounded-xl border flex flex-col gap-2 ${
            totalMins === 0
              ? 'bg-slate-50/80 border-slate-200 text-slate-700'
              : isOverLimit
              ? 'bg-rose-50/90 border-rose-200 text-rose-900'
              : 'bg-indigo-50/70 border-indigo-100 text-slate-900'
          }`}>
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-slate-500">Total Durasi Hari {selectedDay}:</span>
              <span className="text-sm font-extrabold text-slate-900">
                {totalMins === 0 ? 'Belum diisi (0 menit)' : `${Math.floor(totalMins / 60)} jam (${totalMins} menit)`}
              </span>
            </div>
            {isOverLimit && (
              <p className="text-[11px] font-semibold text-rose-600 flex items-center gap-1.5 pt-2 border-t border-rose-200/60">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Peringatan: Durasi ini melebihi standar sehat harian (2 jam / 120 menit).</span>
              </p>
            )}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="w-full py-3 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold rounded-xl text-sm transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Simpan Log Harian & Perbarui Analisis</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </motion.form>
      </main>
    </div>
  );
}
