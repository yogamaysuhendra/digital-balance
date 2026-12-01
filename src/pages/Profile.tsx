import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { motion } from 'framer-motion';
import {
  User,
  ShieldCheck,
  Sparkles,
  Award,
  Moon,
  Activity,
  Lock,
  CheckCircle2
} from 'lucide-react';
import { getUserDashboard } from '../services/api';

export default function Profile() {
  const userName = localStorage.getItem('user_name') || 'Nayla Novianda';
  const userRole = localStorage.getItem('user_role') || 'user';
  const isAdmin = userRole.toLowerCase() === 'admin';
  
  const [totalXP, setTotalXP] = useState(0);
  const [completedChallenges, setCompletedChallenges] = useState<Array<string | number | Record<string, any>>>([]);

  useEffect(() => {
    const fetchDashboard = async () => {
      let userId: string | number | null = localStorage.getItem('user_id');
      if (!userId) {
        try {
          const rawUser =
            localStorage.getItem('currentUser') ||
            localStorage.getItem('current_user') ||
            localStorage.getItem('user');
          if (rawUser) {
            userId = JSON.parse(rawUser)?.id ?? null;
          }
        } catch {
          userId = null;
        }
      }
      if (isAdmin || !userId) return;

      try {
        const res = await getUserDashboard(userId);
        const dashboardData = res?.data ?? res;
        const serverXp = dashboardData?.user?.xp_points;
        if (serverXp !== undefined && serverXp !== null) {
          const xpPoints = Number(serverXp) || 0;
          setTotalXP(xpPoints);

          // Sinkronkan objek user di localStorage dengan nilai terbaru dari database
          for (const key of ['currentUser', 'current_user', 'user']) {
            const raw = localStorage.getItem(key);
            if (raw) {
              try {
                const parsed = JSON.parse(raw);
                localStorage.setItem(key, JSON.stringify({ ...parsed, xp_points: xpPoints }));
              } catch {
                // Abaikan jika JSON tidak valid
              }
            }
          }
        }
        if (Array.isArray(dashboardData?.completed_challenges)) {
          setCompletedChallenges(dashboardData.completed_challenges);
        }
        if (dashboardData?.latest_sas !== undefined) {
          localStorage.setItem('has_completed_pretest', Boolean(dashboardData.latest_sas) ? 'true' : 'false');
        }
      } catch (err) {
        console.error('Gagal memuat data profil dari server:', err);
      }
    };

    fetchDashboard();

    window.addEventListener('digital-balance-xp-updated', fetchDashboard);

    return () => {
      window.removeEventListener('digital-balance-xp-updated', fetchDashboard);
    };
  }, [isAdmin]);

  const hasCompleted = (keywords: string[], fallbackIds: Array<string | number>) =>
    completedChallenges.some((item) => {
      if (typeof item === 'string' || typeof item === 'number') {
        const str = String(item).toLowerCase();
        return fallbackIds.some((id) => String(id) === str) || keywords.some((k) => str.includes(k));
      }
      if (item && typeof item === 'object') {
        const idStr = String(item.challenge_id ?? item.id ?? '').toLowerCase();
        const titleStr = String(item.title ?? item.name ?? '').toLowerCase();
        return (
          fallbackIds.some((id) => String(id) === idStr) ||
          keywords.some((k) => idStr.includes(k) || titleStr.includes(k))
        );
      }
      return false;
    });

  const isSleepUnlocked = hasCompleted(['sleep', 'no phone', 'tidur'], [1, '1']);
  const isBodyUnlocked = hasCompleted(['body', 'move', 'gerak', 'fisik'], [2, '2']);
  const isMasterUnlocked = completedChallenges.length >= 3 || totalXP >= 300;

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex font-sans text-slate-900">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-6 md:p-8 pb-24 md:pb-8 overflow-y-auto">
        <Header />

        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full mb-2">
            {isAdmin ? <ShieldCheck className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
            <span>{isAdmin ? 'Manajemen Akun Administrator' : 'Manajemen Akun & Pencapaian'}</span>
          </span>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Profil Pengguna</h1>
          <p className="text-xs text-slate-500 mt-1">
            {isAdmin
              ? 'Kelola informasi identitas akun administrator Digital Balance.'
              : 'Tinjau identitas akun, status pengerjaan pretest, dan galeri badge penghargaanmu.'}
          </p>
        </div>

        <div className={`grid grid-cols-1 ${isAdmin ? 'lg:grid-cols-1' : 'lg:grid-cols-12'} gap-6`}>
          
          {/* Informasi Akun dengan animasi entrance scale & fade-up avatar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 26 }}
            className={`${isAdmin ? 'max-w-md' : 'lg:col-span-4'} bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] text-center h-fit relative overflow-hidden`}
          >
            <motion.div
              whileHover={{ scale: 1.08, rotate: 3 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className={`w-20 h-20 text-white text-2xl font-bold rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-md ring-4 cursor-pointer ${
                isAdmin
                  ? 'bg-gradient-to-br from-amber-500 to-indigo-600 ring-amber-50'
                  : 'bg-gradient-to-br from-[#6366F1] to-[#4F46E5] ring-indigo-50'
              }`}
            >
              {userName.slice(0, 2).toUpperCase()}
            </motion.div>
            <h2 className="font-bold text-slate-900 text-lg">{userName}</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isAdmin ? 'Administrator Sistem Digital Balance' : 'Pengguna Aktif Siswa Digital Balance'}
            </p>
            
            <div className={`mt-4 inline-flex items-center gap-1.5 px-3 py-0.5 font-semibold text-[10px] rounded-full uppercase tracking-wider ${
              isAdmin
                ? 'bg-amber-50 text-amber-700 border border-amber-200/70'
                : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
            }`}>
              {isAdmin ? <ShieldCheck className="w-3 h-3 text-amber-600" /> : <User className="w-3 h-3" />}
              <span>Peran: {userRole}</span>
            </div>

            {/* Baris Status Pre-Test HANYA DITAMPILKAN UNTUK USER/SISWA */}
            {!isAdmin && (
              <div className="mt-6 pt-6 border-t border-slate-100 text-left space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Status Pre-Test:</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 text-[11px]">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Sudah Selesai</span>
                  </span>
                </div>
              </div>
            )}
          </motion.div>

          {/* Pencapaian Poin XP & Badge Penghargaan (Hanya muncul jika BUKAN admin) */}
          {!isAdmin && (
            <div className="lg:col-span-8 space-y-6">
              
              {/* Kartu Total XP Bergradien Indigo Kaya */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1 }}
                whileHover={{ scale: 1.015 }}
                className="bg-gradient-to-br from-[#6366F1] via-[#4F46E5] to-[#4338CA] p-6 sm:p-8 rounded-3xl text-white shadow-[0_8px_30px_rgba(79,70,229,0.25)] flex flex-col justify-between relative overflow-hidden"
              >
                <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-xl pointer-events-none" />
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div>
                    <span className="text-xs text-indigo-200 font-semibold uppercase tracking-wider">Total Poin Pencapaian</span>
                    <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">{totalXP} XP</h3>
                  </div>
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-12 h-12 bg-white/20 backdrop-blur-md text-white rounded-2xl flex items-center justify-center shadow-xs"
                  >
                    <Sparkles className="w-6 h-6 text-amber-300" />
                  </motion.div>
                </div>
                <p className="text-xs text-indigo-100/90 leading-relaxed relative z-10">
                  Poin XP diperoleh dari konsistensi menyelesaikan berbagai tantangan keseimbangan layar. Tingkatkan terus kebiasaan digital yang sehat!
                </p>
              </motion.div>

              {/* Galeri Badge Penghargaan dengan Hover Spring & Subtle Scale */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.2 }}
                className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)]"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Award className="w-4 h-4 text-indigo-600" />
                  <h3 className="font-bold text-slate-900 text-sm">Galeri Badge & Penghargaan</h3>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                  <motion.div
                    whileHover={isSleepUnlocked ? { y: -6, scale: 1.05 } : { scale: 1.02 }}
                    whileTap={isSleepUnlocked ? { scale: 0.95 } : undefined}
                    transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                    className={`p-4 bg-slate-50/70 rounded-2xl border border-slate-100 flex flex-col items-center ${
                      isSleepUnlocked
                        ? 'hover:border-indigo-200 hover:shadow-md transition-colors cursor-pointer'
                        : 'opacity-60'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-2 shadow-xs ${
                        isSleepUnlocked ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {isSleepUnlocked ? <Moon className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
                    </div>
                    <h4 className="font-bold text-slate-900 text-xs">Tidur Berkualitas</h4>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {isSleepUnlocked ? 'Terbuka • No Phone Before Sleep' : 'Terkunci • Selesaikan No Phone Before Sleep'}
                    </p>
                  </motion.div>

                  <motion.div
                    whileHover={isBodyUnlocked ? { y: -6, scale: 1.05 } : { scale: 1.02 }}
                    whileTap={isBodyUnlocked ? { scale: 0.95 } : undefined}
                    transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                    className={`p-4 bg-slate-50/70 rounded-2xl border border-slate-100 flex flex-col items-center ${
                      isBodyUnlocked
                        ? 'hover:border-emerald-200 hover:shadow-md transition-colors cursor-pointer'
                        : 'opacity-60'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-2 shadow-xs ${
                        isBodyUnlocked ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {isBodyUnlocked ? <Activity className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
                    </div>
                    <h4 className="font-bold text-slate-900 text-xs">Tubuh Bugar</h4>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {isBodyUnlocked ? 'Terbuka • Move Your Body' : 'Terkunci • Selesaikan Move Your Body'}
                    </p>
                  </motion.div>

                  <motion.div
                    whileHover={isMasterUnlocked ? { y: -6, scale: 1.05 } : { scale: 1.02 }}
                    whileTap={isMasterUnlocked ? { scale: 0.95 } : undefined}
                    transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                    className={`p-4 bg-slate-50/70 rounded-2xl border border-slate-100 flex flex-col items-center ${
                      isMasterUnlocked
                        ? 'hover:border-amber-200 hover:shadow-md transition-colors cursor-pointer'
                        : 'opacity-60'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-2 shadow-xs ${
                        isMasterUnlocked ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {isMasterUnlocked ? <Award className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
                    </div>
                    <h4 className="font-bold text-slate-900 text-xs">Master Keseimbangan</h4>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {isMasterUnlocked ? 'Terbuka • Konsistensi Keseimbangan Digital' : 'Terkunci • Selesaikan 3 Tantangan atau 300 XP'}
                    </p>
                  </motion.div>
                </div>
              </motion.div>

            </div>
          )}

        </div>
      </main>
    </div>
  );
}
