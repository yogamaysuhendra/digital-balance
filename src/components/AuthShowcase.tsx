import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, 
  Flame, 
  Activity, 
  CheckCircle2, 
  TrendingUp, 
  BarChart3, 
  Shield, 
  Sparkles, 
  AlertTriangle,
  FileSpreadsheet,
  MousePointer,
  BellRing,
  BookOpen
} from 'lucide-react';

interface AuthShowcaseProps {
  role?: 'user' | 'admin';
}

const springTransition = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 26,
};

export default function AuthShowcase({ role = 'user' }: AuthShowcaseProps) {
  const [activeStep, setActiveStep] = useState(0);

  // Auto-play switch step every 3.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 3);
    }, 3500);

    return () => clearInterval(timer);
  }, [role]);

  // Reset active step when role changes
  useEffect(() => {
    setActiveStep(0);
  }, [role]);

  return (
    <div className="hidden lg:flex flex-col justify-between p-10 xl:p-14 relative bg-gradient-to-br from-[#4338CA] via-[#3730A3] to-[#1E1B4B] text-white overflow-hidden select-none h-full min-h-[640px]">
      {/* 1. Continuous Floating Glowing Blobs & Grid Pattern */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Glowing Blob 1 */}
        <motion.div
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -25, 20, 0],
            scale: [1, 1.15, 0.95, 1],
            opacity: [0.35, 0.55, 0.35],
          }}
          transition={{
            repeat: Infinity,
            duration: 10,
            ease: 'easeInOut',
          }}
          className="absolute -top-16 -left-16 w-96 h-96 bg-cyan-400/25 rounded-full blur-[100px]"
        />

        {/* Glowing Blob 2 */}
        <motion.div
          animate={{
            x: [0, -25, 30, 0],
            y: [0, 30, -20, 0],
            scale: [1, 1.2, 0.9, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            repeat: Infinity,
            duration: 11,
            ease: 'easeInOut',
          }}
          className="absolute -bottom-20 -right-20 w-[420px] h-[420px] bg-fuchsia-500/20 rounded-full blur-[110px]"
        />

        {/* Subtle Geometric Dot Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
            backgroundSize: '24px 24px',
          }}
        />
      </div>

      {/* Top Header Tag */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-indigo-100 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
          <span>Simulasi Preview Sistem</span>
        </div>
        <div className="text-xs font-medium text-indigo-200/90 bg-white/5 backdrop-blur-sm px-3 py-1 rounded-lg border border-white/10">
          {role === 'user' ? 'Alur Siswa Interaktif' : 'Panel Pengawas / Guru'}
        </div>
      </div>

      {/* Center Dynamic Content Area */}
      <div className="relative z-10 my-auto py-4 max-w-lg w-full">
        <div className="mb-6 space-y-2">
          <h2 className="text-2xl xl:text-3xl font-extrabold tracking-tight leading-snug text-white">
            {role === 'user'
              ? 'Bangun Gaya Hidup Digital Lebih Sehat & Terkendali.'
              : 'Pantau & Dampingi Kesehatan Digital Siswa Sekolah.'}
          </h2>
          <p className="text-xs xl:text-sm text-indigo-200/80 leading-relaxed">
            Platform evaluasi kesehatan digital berbasis instrumen psikometri SAS-SV dengan pemantauan durasi layar harian dan rekapitulasi otomatis.
          </p>
        </div>

        {/* Continuous Floating Interactive Card */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{
            repeat: Infinity,
            duration: 4,
            ease: 'easeInOut',
          }}
          className="relative min-h-[290px] flex items-center justify-center"
        >
          <AnimatePresence mode="wait">
            {role === 'user' ? (
              /* === SISWA SHOWCASE STEPS === */
              activeStep === 0 ? (
                /* Step 1: Input Screen Time Simulation */
                <motion.div
                  key="user-step-1"
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -12 }}
                  transition={springTransition}
                  className="w-full bg-white/10 backdrop-blur-xl border border-white/20 p-5 rounded-2xl shadow-2xl relative overflow-hidden"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-emerald-400/20 text-emerald-300 flex items-center justify-center">
                        <Clock className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-white uppercase tracking-wider">Step 1: Input Screen Time</span>
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 font-semibold">Simulasi Otomatis</span>
                  </div>

                  <p className="text-xs text-indigo-200 mb-3">Tentukan target batasan screen time harian Anda:</p>
                  
                  <div className="grid grid-cols-2 gap-3 relative">
                    {/* Option 2 Jam (Selected Animated) */}
                    <motion.div 
                      animate={{ scale: [1, 1.03, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 1 }}
                      className="p-3.5 rounded-xl bg-indigo-500/40 border-2 border-emerald-400/80 shadow-md relative overflow-hidden"
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-bold text-white">Target Optimal</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      </div>
                      <div className="text-2xl font-black text-white">&lt; 2 Jam</div>
                      <p className="text-[10px] text-emerald-300 font-medium mt-1">Rekomendasi Ahli</p>
                    </motion.div>

                    {/* Option 4 Jam */}
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 opacity-70">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-medium text-slate-300">Target Longgar</span>
                      </div>
                      <div className="text-2xl font-bold text-white/80">4 Jam</div>
                      <p className="text-[10px] text-slate-300 mt-1">Batas Maksimal</p>
                    </div>

                    {/* Animated Cursor Pointer */}
                    <motion.div
                      animate={{
                        x: [60, 20, 20],
                        y: [40, 15, 15],
                        scale: [1, 0.85, 1],
                      }}
                      transition={{
                        duration: 1.8,
                        repeat: Infinity,
                        repeatDelay: 0.8,
                      }}
                      className="absolute top-4 left-10 pointer-events-none drop-shadow-lg text-emerald-300"
                    >
                      <MousePointer className="w-6 h-6 fill-emerald-300/80 text-white" />
                    </motion.div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-indigo-200">
                    <span className="flex items-center gap-1.5 text-emerald-300 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Target 2 Jam Tersimpan Otomatis
                    </span>
                    <span>100% Tercapai</span>
                  </div>
                </motion.div>
              ) : activeStep === 1 ? (
                /* Step 2: Weekly Progress & Streak Simulation */
                <motion.div
                  key="user-step-2"
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -12 }}
                  transition={springTransition}
                  className="w-full bg-white/10 backdrop-blur-xl border border-white/20 p-5 rounded-2xl shadow-2xl relative overflow-hidden"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center">
                        <Flame className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-white uppercase tracking-wider">Step 2: Grafik & Konsistensi</span>
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 font-semibold flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" /> Streak Naik
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                      <span className="text-[10px] uppercase tracking-wider text-indigo-200">Streak Harian</span>
                      <div className="text-xl font-black text-amber-300 flex items-center gap-1 mt-0.5">
                        <Flame className="w-5 h-5 fill-amber-300" />
                        <span>7 Hari Beruntun</span>
                      </div>
                    </div>
                    <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                      <span className="text-[10px] uppercase tracking-wider text-indigo-200">Kepatuhan Waktu</span>
                      <div className="text-xl font-black text-emerald-400 mt-0.5">92% Sehat</div>
                    </div>
                  </div>

                  {/* Animated Bar Chart */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-[11px] text-indigo-200">
                      <span>Progres Mingguan (Sen - Min)</span>
                      <span className="text-amber-300 font-bold">Target Terpenuhi</span>
                    </div>
                    <div className="flex items-end gap-2 h-14 bg-white/5 p-2 rounded-xl border border-white/10">
                      {[40, 65, 80, 50, 90, 85, 100].map((height, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${height}%` }}
                            transition={{ duration: 0.8, delay: i * 0.08, ease: 'easeOut' }}
                            className={`w-full rounded-sm ${i === 6 ? 'bg-amber-400 shadow-sm shadow-amber-400/40' : 'bg-indigo-400/60'}`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ) : (
                /* Step 3: Interstitial Educational Alert Simulation */
                <motion.div
                  key="user-step-3"
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -12 }}
                  transition={springTransition}
                  className="w-full bg-white/10 backdrop-blur-xl border border-white/20 p-5 rounded-2xl shadow-2xl relative overflow-hidden"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-sky-400/20 text-sky-300 flex items-center justify-center">
                        <BellRing className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-white uppercase tracking-wider">Step 3: Peringatan Edukasi</span>
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-sky-400/20 text-sky-200 font-semibold">Smart Interstitial</span>
                  </div>

                  {/* Educational Popup Card */}
                  <motion.div
                    initial={{ y: 8, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="p-3.5 rounded-xl bg-gradient-to-r from-sky-500/30 to-indigo-500/30 border border-sky-400/40 relative shadow-lg"
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="p-2 bg-amber-400/20 rounded-lg text-amber-300 shrink-0">
                        <AlertTriangle className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                          Istirahatkan Mata Anda! (Aturan 20-20-20)
                        </h4>
                        <p className="text-[11px] text-indigo-100/90 mt-1 leading-relaxed">
                          Anda telah menatap layar selama 45 menit berturut-turut. Alihkan pandangan ke objek sejauh 20 kaki selama 20 detik.
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-[10px]">
                      <span className="text-sky-200 font-medium">Tips Kesehatan Layar #04</span>
                      <span className="text-white font-bold bg-white/10 px-2 py-0.5 rounded-md">Lanjut Nanti (5m)</span>
                    </div>
                  </motion.div>

                  <div className="mt-3 flex items-center gap-2 text-[11px] text-indigo-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Membantu mencegah kelelahan mata digital dan insomnia</span>
                  </div>
                </motion.div>
              )
            ) : (
              /* === ADMIN / GURU SHOWCASE STEPS === */
              activeStep === 0 ? (
                /* Step 1: Real-time Over-Limit & SAS-SV Detection */
                <motion.div
                  key="admin-step-1"
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -12 }}
                  transition={springTransition}
                  className="w-full bg-white/10 backdrop-blur-xl border border-white/20 p-5 rounded-2xl shadow-2xl relative overflow-hidden"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-rose-400/20 text-rose-300 flex items-center justify-center">
                        <Activity className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-white uppercase tracking-wider">Step 1: Evaluasi Tingkat Risiko & Durasi Layar</span>
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-400/20 text-rose-200 font-semibold">Skala SAS-SV</span>
                  </div>

                  <div className="space-y-2.5">
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-rose-400 animate-ping" />
                        <div>
                          <p className="text-xs font-bold text-white">Siswa Berisiko Tinggi Terdeteksi</p>
                          <p className="text-[10px] text-indigo-200">Skor SAS-SV ≥ 31 (Indikasi Adiksi Tinggi)</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-rose-300 bg-rose-500/20 px-2 py-1 rounded-lg">3 Siswa</span>
                    </div>

                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                        <div>
                          <p className="text-xs font-bold text-white">Siswa Zona Sehat & Stabil</p>
                          <p className="text-[10px] text-indigo-200">Screen Time ≤ 2 Jam/hari (Target Harian Tercapai)</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-emerald-300 bg-emerald-500/20 px-2 py-1 rounded-lg">28 Siswa</span>
                    </div>
                  </div>

                  <div className="mt-3.5 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-indigo-200">
                    <span>Algoritma Telemetri Aktif</span>
                    <span className="text-emerald-300 font-bold">Sinkronisasi Otomatis</span>
                  </div>
                </motion.div>
              ) : activeStep === 1 ? (
                /* Step 2: Control Educational Content & Warning Popups */
                <motion.div
                  key="admin-step-2"
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -12 }}
                  transition={springTransition}
                  className="w-full bg-white/10 backdrop-blur-xl border border-white/20 p-5 rounded-2xl shadow-2xl relative overflow-hidden"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-sky-400/20 text-sky-300 flex items-center justify-center">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-white uppercase tracking-wider">Step 2: Manajemen Intervensi</span>
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-sky-400/20 text-sky-200 font-semibold">Edukasi & Peringatan</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Broadcast Modul Edukasi</span>
                      <span className="text-[10px] font-semibold bg-emerald-400/20 text-emerald-300 px-2 py-0.5 rounded">Aktif Disiarkan</span>
                    </div>
                    <p className="text-[11px] text-indigo-200">
                      Modul "Strategi Digital Detox Menjelang Ujian" berhasil didistribusikan ke 31 perangkat siswa.
                    </p>
                    <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden mt-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 1.2 }}
                        className="bg-sky-400 h-full rounded-full"
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-indigo-200">
                    <span className="flex items-center gap-1.5 text-white">
                      <Shield className="w-3.5 h-3.5 text-indigo-300" /> Bimbingan Konseling Siap
                    </span>
                    <span className="text-sky-300 font-semibold">100% Tersampaikan</span>
                  </div>
                </motion.div>
              ) : (
                /* Step 3: Export Excel (.xlsx) Report */
                <motion.div
                  key="admin-step-3"
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -12 }}
                  transition={springTransition}
                  className="w-full bg-white/10 backdrop-blur-xl border border-white/20 p-5 rounded-2xl shadow-2xl relative overflow-hidden"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-emerald-400/20 text-emerald-300 flex items-center justify-center">
                        <FileSpreadsheet className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-white uppercase tracking-wider">Step 3: Export Laporan Excel</span>
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 font-semibold">Format .xlsx</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <BarChart3 className="w-4 h-4 text-emerald-300" />
                        Rekap_Kesehatan_Digital_Minggu_Ini.xlsx
                      </span>
                      <span className="text-[10px] text-emerald-300 font-mono">142 KB</span>
                    </div>
                    <p className="text-[11px] text-indigo-200">
                      Berisi data pre-test SAS-SV lengkap, rata-rata durasi gadget, dan daftar siswa yang butuh follow-up bimbingan konseling.
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-[10px] bg-emerald-400 text-slate-900 font-bold px-2 py-0.5 rounded shadow-xs">
                        Siap Diunduh
                      </span>
                      <span className="text-[10px] text-indigo-200">Kesesuaian Format Dinas Pendidikan</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-indigo-200">
                    <span>Kompatibel MS Excel & Google Sheets</span>
                    <span className="text-emerald-300 font-bold">1-Klik Unduh</span>
                  </div>
                </motion.div>
              )
            )}
          </AnimatePresence>
        </motion.div>

        {/* Step Progress Indicators with Animated Active Bar */}
        <div className="mt-6 flex items-center justify-center gap-2.5">
          {[0, 1, 2].map((step) => {
            const isActive = activeStep === step;
            return (
              <button
                key={step}
                type="button"
                onClick={() => setActiveStep(step)}
                className="group relative py-1 cursor-pointer focus:outline-none"
                aria-label={`Beralih ke langkah ${step + 1}`}
              >
                <div className={`h-1.5 rounded-full transition-all duration-300 ${
                  isActive ? 'w-10 bg-white' : 'w-3 bg-white/25 group-hover:bg-white/40'
                }`}>
                  {isActive && (
                    <motion.div
                      layoutId="showcase-step-indicator"
                      className="h-full bg-emerald-400 rounded-full"
                      transition={{ duration: 0.3 }}
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Live System Indicator */}
      <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-indigo-200/80">
        <span>Digital Balance Health System</span>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-medium text-emerald-300">Continuous Live Motion</span>
        </div>
      </div>
    </div>
  );
}
