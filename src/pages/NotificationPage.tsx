import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { getWeeklyData, formatMinutes } from '../utils/storage';
import {
  BellRing,
  Footprints,
  Dumbbell,
  Music2,
  BookOpen,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Clock
} from 'lucide-react';

export default function NotificationPage() {
  const navigate = useNavigate();

  const weeklyData = getWeeklyData();
  const overLimitDays = weeklyData.filter(d => d.totalMinutes > 120);
  const activeDayName = localStorage.getItem('active_day_name') || 'Senin';
  const activeFound = weeklyData.find(d => d.date.toLowerCase() === activeDayName.toLowerCase());
  const totalMinutes = activeFound ? activeFound.totalMinutes : Number(localStorage.getItem('active_day_minutes') || 0);

  const LIMIT_MINUTES = 120; // Batas sehat 2 jam
  const isOver = totalMinutes > LIMIT_MINUTES;
  const excessMinutes = isOver ? totalMinutes - LIMIT_MINUTES : 0;

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex font-sans text-slate-900">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-6 md:p-8 pb-24 md:pb-8 overflow-y-auto">
        <Header />

        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full mb-2">
            <BellRing className="w-3.5 h-3.5" />
            <span>Pusat Notifikasi & Alarm</span>
          </span>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Status & Pengingat Layar</h1>
          <p className="text-xs text-slate-500 mt-1">
            Evaluasi otomatis batasan screen time berdasarkan data log harianmu.
          </p>
        </div>

        <div className="max-w-2xl mx-auto space-y-6">
          {/* Card Status Hari Aktif */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] text-center">
            <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center ${
              isOver ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
            }`}>
              {isOver ? <AlertTriangle className="w-7 h-7" /> : <CheckCircle2 className="w-7 h-7" />}
            </div>
            
            <h2 className="text-xl font-bold text-slate-900 leading-snug">
              {isOver
                ? `Peringatan: Screen time hari ${activeDayName} melewati target`
                : totalMinutes === 0
                ? `Status Screen Time Hari ${activeDayName} Belum Diisi`
                : `Status Screen Time Hari ${activeDayName} Aman (Dalam Batas Sehat)`}
            </h2>

            <div className={`text-3xl sm:text-4xl font-extrabold my-2 tracking-tight ${
              isOver ? 'text-rose-600' : totalMinutes === 0 ? 'text-slate-400' : 'text-emerald-600'
            }`}>
              {isOver
                ? `Lebih ${formatMinutes(excessMinutes)}`
                : totalMinutes === 0
                ? '0 jam'
                : `Total: ${formatMinutes(totalMinutes)}`}
            </div>

            <p className="text-xs text-slate-500 mb-6 leading-relaxed max-w-md mx-auto">
              {isOver 
                ? "Durasi 4 Jam melewati rekomendasi sehat remaja. Yuk beri jeda untuk mata dan lakukan aktivitas fisik untuk menyegarkan pikiran." 
                : totalMinutes === 0
                ? "Kamu belum mencatat durasi untuk hari ini. Silakan buka menu Asesmen & Log untuk memilih durasi harian."
                : "Luar biasa! Durasi 2 Jam berada dalam batas rekomendasi sehat remaja. Pertahankan ritme seimbang ini."}
            </p>

            <div className="text-left mb-3">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Rekomendasi Aktivitas Jeda Layar:</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold mb-6">
              <div className="p-3.5 bg-slate-50/70 text-slate-800 rounded-xl border border-slate-100 flex items-center gap-2">
                <Footprints className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Jalan Santai</span>
              </div>
              <div className="p-3.5 bg-slate-50/70 text-slate-800 rounded-xl border border-slate-100 flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-purple-600 shrink-0" />
                <span>Stretching</span>
              </div>
              <div className="p-3.5 bg-slate-50/70 text-slate-800 rounded-xl border border-slate-100 flex items-center gap-2">
                <Music2 className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>Musik Santai</span>
              </div>
              <div className="p-3.5 bg-slate-50/70 text-slate-800 rounded-xl border border-slate-100 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Membaca Buku</span>
              </div>
            </div>

            <button 
              onClick={() => navigate('/dashboard')} 
              className="w-full py-2.5 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold rounded-xl text-sm transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Kembali ke Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Daftar Hari yang Over Limit Tercatat */}
          {overLimitDays.length > 0 && (
            <div className="bg-white p-6 rounded-2xl border border-rose-100 shadow-[0_4px_20px_-2px_rgba(244,63,94,0.06)] space-y-3">
              <div className="flex items-center gap-2 text-rose-600">
                <AlertTriangle className="w-4 h-4" />
                <h3 className="font-bold text-slate-900 text-sm">Riwayat Peringatan Batas Wajar Terlampaui</h3>
              </div>
              <p className="text-xs text-slate-500">
                Hari-hari berikut tercatat memilih durasi 4 Jam (melewati batas sehat):
              </p>
              <div className="divide-y divide-slate-100 text-xs">
                {overLimitDays.map(d => (
                  <div key={d.date} className="py-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-rose-500" />
                      <span className="font-bold text-slate-800">Hari {d.date}</span>
                    </div>
                    <span className="font-extrabold text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200 text-[11px]">
                      4 Jam (Over Limit)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
