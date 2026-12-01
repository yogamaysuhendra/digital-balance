import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { motion, AnimatePresence } from 'framer-motion';
import { fireCelebrationConfetti, fireMicroConfetti } from '../utils/confetti';
import { completeChallenge, getUserDashboard, getChallenges, createChallenge, deleteChallenge } from '../services/api';
import {
  Trophy,
  Activity,
  Moon,
  Timer,
  CheckCircle2,
  Sparkles,
  Plus,
  Trash2,
  RefreshCw,
  Target
} from 'lucide-react';

interface ChallengeItem {
  id: number;
  title: string;
  points: number;
  description: string;
  durationDays: number;
}

export default function Challenge() {
  const role = localStorage.getItem('user_role') || 'user';
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [completedChallengeIds, setCompletedChallengeIds] = useState<string[]>([]);
  
  // State Form Admin
  const [title, setTitle] = useState('');
  const [points, setPoints] = useState(30);
  const [description, setDescription] = useState('');

  // State Alur Interaktif User
  const [activeChallenge, setActiveChallenge] = useState<ChallengeItem | null>(null);
  const [challengeType, setChallengeType] = useState<string>('none');
  const [step, setStep] = useState<string>('list');

  // State Khusus No Phone / Sleep
  const [sleepTime, setSleepTime] = useState('22:00');
  const [progressDays, setProgressDays] = useState(0);

  // State Khusus Move Your Body / Fisik
  const [selectedActivity, setSelectedActivity] = useState('Berjalan Kaki');
  const [timerSeconds, setTimerSeconds] = useState(20 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [moodResult, setMoodResult] = useState('Segar & Bersemangat');

  useEffect(() => {
    const loadChallenges = async () => {
      try {
        const res = await getChallenges();
        const list = Array.isArray(res) ? res : (res?.challenges || res?.data || []);
        if (Array.isArray(list)) {
          const normalized = list.map((item: any) => ({
            id: Number(item.id),
            title: String(item.title || ''),
            points: Number(item.xp_reward ?? item.points ?? item.xp ?? 30),
            description: String(item.description || ''),
            durationDays: Number(item.target_days ?? item.durationDays ?? item.duration_days ?? 1),
          }));
          setChallenges(normalized);
          localStorage.setItem('custom_challenges', JSON.stringify(normalized));
          return;
        }
      } catch (err) {
        console.error('Gagal mengambil daftar tantangan dari server, menggunakan cache lokal:', err);
      }

      try {
        const saved = localStorage.getItem('custom_challenges');
        const parsed = saved ? JSON.parse(saved) : [];
        setChallenges(Array.isArray(parsed) ? parsed : []);
        if (!saved) localStorage.setItem('custom_challenges', JSON.stringify([]));
      } catch {
        setChallenges([]);
      }
    };
    loadChallenges();

    const syncUserDashboard = async () => {
      let userId: string | number | null = localStorage.getItem('user_id');
      if (!userId) {
        const rawUser = localStorage.getItem('currentUser') || localStorage.getItem('current_user') || localStorage.getItem('user');
        if (rawUser) {
          try {
            const parsed = JSON.parse(rawUser);
            userId = parsed?.id ?? null;
          } catch {
            userId = null;
          }
        }
      }
      if (!userId || role === 'admin') return;

      try {
        const res = await getUserDashboard(userId);
        const data = res?.data ?? res;
        if (data?.user?.xp_points !== undefined && data?.user?.xp_points !== null) {
          const xpPoints = Number(data.user.xp_points) || 0;
          localStorage.setItem('user_total_xp', String(xpPoints));
          ['currentUser', 'current_user', 'user'].forEach((key) => {
            const raw = localStorage.getItem(key);
            if (raw) {
              try {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                  localStorage.setItem(key, JSON.stringify({ ...parsed, xp_points: xpPoints }));
                }
              } catch {
                // ignore
              }
            }
          });
          window.dispatchEvent(new CustomEvent('digital-balance-xp-updated', { detail: { xp: xpPoints } }));
        }
        if (data?.latest_sas !== undefined) {
          localStorage.setItem('has_completed_pretest', Boolean(data.latest_sas) ? 'true' : 'false');
        }
        const completedList = data?.completed_challenges || [];
        if (Array.isArray(completedList)) {
          const ids = completedList.map((c: any) => String(c?.challenge_id ?? c?.id ?? c));
          setCompletedChallengeIds(ids);
        }
      } catch (err) {
        console.error('Gagal menyinkronkan dashboard user di halaman tantangan:', err);
      }
    };
    syncUserDashboard();

    window.addEventListener('storage', loadChallenges);
    const savedActive = localStorage.getItem('user_active_challenge');
    const savedType = localStorage.getItem('user_active_type');

    if (savedActive && savedType) {
      const challengeObj = JSON.parse(savedActive);
      setActiveChallenge(challengeObj);
      setChallengeType(savedType);

      if (savedType === 'sleep') {
        const savedProgress = localStorage.getItem('nophone_progress');
        if (savedProgress) {
          const progData = JSON.parse(savedProgress);
          setProgressDays(progData.progressDays || 0);
          if (progData.progressDays >= 3) setStep('completed-sleep');
          else if (progData.hasStarted) setStep('active-progress-sleep');
          else setStep('detail-sleep');
        } else {
          setStep('detail-sleep');
        }
      } else if (savedType === 'body') {
        const savedBody = localStorage.getItem('body_progress');
        if (savedBody) {
          const bodyData = JSON.parse(savedBody);
          if (bodyData.isCompleted) setStep('completed-body');
          else if (bodyData.isInProgress) setStep('timer-body');
          else setStep('detail-body');
        } else {
          setStep('detail-body');
        }
      } else {
        setStep('completed-general');
      }
    }
    return () => window.removeEventListener('storage', loadChallenges);
  }, []);

  // Timer Countdown Aktivitas Fisik
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => setTimerSeconds(prev => prev - 1), 1000);
    } else if (timerSeconds === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      setStep('evaluation-body');
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const addXPToProfile = async (earnedPoints: number, challengeId?: number | string) => {
    const reward = Number(earnedPoints || 30);

    let userId: string | number | null = localStorage.getItem('user_id');
    if (!userId) {
      try {
        const rawUser = localStorage.getItem('current_user') || localStorage.getItem('user');
        if (rawUser) {
          userId = JSON.parse(rawUser)?.id ?? null;
        }
      } catch {
        userId = null;
      }
    }

    if (userId && challengeId !== undefined) {
      try {
        const res = await completeChallenge(Number(userId), String(challengeId), reward);
        console.log("HASIL SIMPAN XP KE MYSQL:", res);

        if (res?.status === 'success' || res?.success === true) {
          const dashboardRes = await getUserDashboard(Number(userId));
          const dashboardData = dashboardRes?.data ?? dashboardRes;
          const serverXp = Number(dashboardData?.user?.xp_points ?? 0);
          localStorage.setItem('user_total_xp', String(serverXp));
          window.dispatchEvent(new Event('digital-balance-xp-updated'));
        }
      } catch (err) {
        console.error('Gagal menyimpan penyelesaian tantangan ke server:', err);
      }
    }

    fireCelebrationConfetti();
  };

  const handleAddChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    let newChallenge: ChallengeItem = {
      id: Date.now(),
      title,
      points: Number(points || 30),
      durationDays: 1,
      description
    };

    try {
      const res = await createChallenge({
        title,
        description,
        xp_reward: Number(points || 30),
        target_days: 1,
      });
      const created = res?.challenge || res?.data;
      if (created?.id) {
        newChallenge = {
          id: Number(created.id),
          title: String(created.title || title),
          points: Number(created.xp_reward ?? created.points ?? created.xp ?? points ?? 30),
          durationDays: Number(created.target_days ?? created.durationDays ?? created.duration_days ?? 1),
          description: String(created.description || description),
        };
      }
    } catch (err) {
      console.error('Gagal menyimpan tantangan baru ke server:', err);
    }

    const updated = [newChallenge, ...challenges];
    setChallenges(updated);
    localStorage.setItem('custom_challenges', JSON.stringify(updated));
    window.dispatchEvent(new Event('digital-balance-challenges-updated'));
    setTitle('');
    setDescription('');
  };

  const handleDeleteChallenge = async (id: number) => {
    try {
      await deleteChallenge(id);
    } catch (err) {
      console.error('Gagal menghapus tantangan dari server:', err);
    }

    const updated = challenges.filter(c => c.id !== id);
    setChallenges(updated);
    localStorage.setItem('custom_challenges', JSON.stringify(updated));
    window.dispatchEvent(new Event('digital-balance-challenges-updated'));
  };

  const detectChallengeType = (itemTitle: string, itemDesc: string): 'sleep' | 'body' | 'general' => {
    const text = (itemTitle + ' ' + itemDesc).toLowerCase();
    if (
      text.includes('body') || text.includes('fisik') || text.includes('gerak') || 
      text.includes('olahraga') || text.includes('jalan') || text.includes('sepeda') || 
      text.includes('senam') || text.includes('lari') || text.includes('pindah')
    ) {
      return 'body';
    }
    if (
      text.includes('sleep') || text.includes('bed') || text.includes('tidur') || 
      text.includes('malam') || text.includes('phone') || text.includes('screen') || 
      text.includes('layar') || text.includes('hp')
    ) {
      return 'sleep';
    }
    return 'general';
  };

  const handleSelectChallenge = (item: ChallengeItem) => {
    setActiveChallenge(item);
    localStorage.setItem('user_active_challenge', JSON.stringify(item));

    const type = detectChallengeType(item.title, item.description);
    setChallengeType(type);
    localStorage.setItem('user_active_type', type);

    if (type === 'sleep') setStep('detail-sleep');
    else if (type === 'body') setStep('detail-body');
    else {
      addXPToProfile(item.points, item.id);
      setStep('completed-general');
    }
  };

  const handleAbandonChallenge = () => {
    if (window.confirm('Yakin ingin mengganti tantangan ini? Progres saat ini akan direset.')) {
      localStorage.removeItem('user_active_challenge');
      localStorage.removeItem('user_active_type');
      localStorage.removeItem('nophone_progress');
      localStorage.removeItem('body_progress');
      setActiveChallenge(null);
      setChallengeType('none');
      setStep('list');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex font-sans text-slate-900">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-6 md:p-8 pb-24 md:pb-8 overflow-y-auto">
        <Header />

        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full mb-2">
              <Target className="w-3.5 h-3.5" />
              <span>Aktivitas & Gamifikasi</span>
            </span>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {role === 'admin' ? 'Kelola Tantangan Digital' : 'Tantangan Keseimbangan'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {role === 'admin'
                ? 'Buat tantangan baru dan tentukan poin reward untuk memotivasi pengguna.'
                : 'Selesaikan tantangan harian untuk melatih kesadaran diri dan kumpulkan reward poin XP.'}
            </p>
          </div>
          
          {step !== 'list' && role === 'user' && (
            <motion.button 
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleAbandonChallenge}
              className="text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 px-3.5 py-2 rounded-xl transition-colors border border-rose-200 cursor-pointer self-start sm:self-auto flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Ganti Tantangan Lain</span>
            </motion.button>
          )}
        </div>

        {/* ALUR MOVE YOUR BODY */}
        <AnimatePresence mode="wait">
          {role === 'user' && challengeType === 'body' && activeChallenge ? (
            <motion.div
              key="body-flow"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3 }}
              className="max-w-xl mx-auto bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-[0_4px_25px_-2px_rgba(15,23,42,0.06)]"
            >
              {step === 'detail-body' && (
                <div className="text-center space-y-4">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center cursor-pointer shadow-xs"
                  >
                    <Activity className="w-7 h-7" />
                  </motion.div>
                  <h2 className="text-xl font-bold text-slate-900">{activeChallenge.title}</h2>
                  <p className="text-xs text-slate-500 leading-relaxed">{activeChallenge.description}</p>
                  
                  <div className="text-left space-y-2 my-4">
                    <label className="block text-xs font-semibold text-slate-800">Pilih Jenis Aktivitas Fisik:</label>
                    <select
                      value={selectedActivity}
                      onChange={(e) => setSelectedActivity(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none cursor-pointer"
                    >
                      <option value="Berjalan Kaki">Berjalan Kaki Santai</option>
                      <option value="Bersepeda">Bersepeda</option>
                      <option value="Stretching">Peregangan / Stretching</option>
                      <option value="Senam / Workout">Workout Mandiri</option>
                    </select>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      localStorage.setItem('body_progress', JSON.stringify({ isInProgress: true, isCompleted: false }));
                      setStep('timer-body');
                      setIsTimerRunning(true);
                    }}
                    className="w-full py-3 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold rounded-xl text-sm transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Timer className="w-4 h-4" />
                    <span>Mulai Hitung Mundur 20 Menit</span>
                  </motion.button>
                </div>
              )}

              {step === 'timer-body' && (
                <div className="text-center space-y-5">
                  <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Timer className="w-8 h-8 animate-spin" style={{ animationDuration: '6s' }} />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Aktivitas Sedang Berlangsung</h2>
                  <p className="text-xs text-slate-500">Nikmati waktu tanpa menatap layar ({selectedActivity})</p>
                  
                  <div className="text-4xl font-extrabold text-indigo-600 font-mono tracking-wider py-2">
                    {formatTimer(timerSeconds)}
                  </div>

                  <div className="flex gap-3">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        setIsTimerRunning(false);
                        setStep('evaluation-body');
                      }}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs transition-all shadow-xs cursor-pointer"
                    >
                      Selesaikan Lebih Awal
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setIsTimerRunning(prev => !prev)}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-all cursor-pointer"
                    >
                      {isTimerRunning ? 'Jeda' : 'Lanjut'}
                    </motion.button>
                  </div>
                </div>
              )}

              {step === 'evaluation-body' && (
                <div className="text-center space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Sparkles className="w-7 h-7" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Evaluasi Perasaanmu</h2>
                  <p className="text-xs text-slate-500">Bagaimana kondisi tubuh dan pikiranmu setelah berolahraga?</p>
                  <div className="text-left space-y-2 my-4">
                    <select
                      value={moodResult}
                      onChange={(e) => setMoodResult(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 outline-none cursor-pointer"
                    >
                      <option value="Segar & Bersemangat">Segar & Bersemangat</option>
                      <option value="Sedikit Lelah tapi Tenang">Sedikit Lelah tapi Tenang</option>
                      <option value="Sangat Rileks">Sangat Rileks & Nyaman</option>
                    </select>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      localStorage.setItem('body_progress', JSON.stringify({ isInProgress: false, isCompleted: true }));
                      addXPToProfile(activeChallenge.points, activeChallenge.id);
                      setStep('completed-body');
                    }}
                    className="w-full py-3 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold rounded-xl text-sm transition-all shadow-xs cursor-pointer"
                  >
                    Tandai Selesai & Klaim XP (+{activeChallenge.points} XP)
                  </motion.button>
                </div>
              )}

              {step === 'completed-body' && (
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                  className="text-center space-y-4"
                >
                  <motion.div
                    animate={{ scale: [1, 1.25, 1], rotate: [0, 8, -8, 0] }}
                    transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2 }}
                    className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-sm"
                  >
                    <Trophy className="w-8 h-8" />
                  </motion.div>
                  <h2 className="text-2xl font-bold text-slate-900">Tantangan Sukses!</h2>
                  <p className="text-xs text-slate-500">Reward poin sebesar +{activeChallenge.points} XP telah berhasil ditambahkan ke profilmu.</p>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      localStorage.removeItem('user_active_challenge');
                      localStorage.removeItem('user_active_type');
                      localStorage.removeItem('body_progress');
                      setActiveChallenge(null); setChallengeType('none'); setStep('list');
                    }}
                    className="w-full py-3 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold rounded-xl text-sm transition-all shadow-xs cursor-pointer"
                  >
                    Kembali ke Daftar Tantangan
                  </motion.button>
                </motion.div>
              )}
            </motion.div>
          ) : role === 'user' && challengeType === 'sleep' && activeChallenge ? (
            
            /* ALUR SLEEP / NO PHONE */
            <motion.div
              key="sleep-flow"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3 }}
              className="max-w-xl mx-auto bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-[0_4px_25px_-2px_rgba(15,23,42,0.06)]"
            >
              {step === 'detail-sleep' && (
                <div className="text-center space-y-4">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: -5 }}
                    className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center cursor-pointer shadow-xs"
                  >
                    <Moon className="w-7 h-7" />
                  </motion.div>
                  <h2 className="text-xl font-bold text-slate-900">{activeChallenge.title}</h2>
                  <p className="text-xs text-slate-500 leading-relaxed">{activeChallenge.description}</p>
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setStep('setup-sleep')} 
                    className="w-full py-3 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold rounded-xl text-sm transition-all shadow-xs cursor-pointer"
                  >
                    Atur Komitmen Waktu Bebas Layar
                  </motion.button>
                </div>
              )}

              {step === 'setup-sleep' && (
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const sessionData = {
                    progressDays,
                    hasStarted: true,
                    targetSleepTime: sleepTime,
                    startTime: Date.now()
                  };
                  localStorage.setItem('nophone_progress', JSON.stringify(sessionData));
                  setStep('active-progress-sleep');
                }} className="space-y-4 text-center">
                  <h3 className="text-sm font-bold text-slate-900">Target Waktu Bebas Layar Malam</h3>
                  <p className="text-xs text-slate-500">Tentukan jam mulai mematikan smartphone setiap malam:</p>
                  <input 
                    type="time" 
                    value={sleepTime} 
                    onChange={(e) => setSleepTime(e.target.value)} 
                    className="px-6 py-2.5 bg-slate-50 font-bold rounded-xl border border-slate-200 text-center text-lg outline-none text-slate-900" 
                    required 
                  />
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    className="w-full py-3 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold rounded-xl text-sm transition-all shadow-xs cursor-pointer"
                  >
                    Aktifkan Tantangan Sekarang
                  </motion.button>
                </form>
              )}

              {step === 'active-progress-sleep' && (
                <div className="text-center space-y-4">
                  <div className="w-12 h-12 mx-auto rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Moon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">Progres Tantangan: {progressDays} / 3 Malam</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Lakukan check-in setiap pagi setelah sukses melewati malam tanpa menyentuh layar gadget.
                  </p>
                  
                  {/* Progress bar malam dengan animasi spring */}
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden max-w-xs mx-auto">
                    <motion.div
                      className="h-full bg-emerald-500 rounded-full"
                      animate={{ width: `${(progressDays / 3) * 100}%` }}
                      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                    />
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={async () => {
                      const next = progressDays + 1; 
                      setProgressDays(next);
                      fireMicroConfetti();
                      const saved = localStorage.getItem('nophone_progress');
                      const parsed = saved ? JSON.parse(saved) : {};
                      localStorage.setItem('nophone_progress', JSON.stringify({ ...parsed, progressDays: next, lastCheckIn: Date.now() }));
                      
                      if (next >= 3) { 
                        try {
                          const storedUser = JSON.parse(
                            localStorage.getItem("currentUser") ||
                            localStorage.getItem("current_user") ||
                            localStorage.getItem("user") ||
                            "{}"
                          );
                          const userId = Number(storedUser?.id || localStorage.getItem("user_id"));

                          if (userId) {
                            const res = await fetch("http://localhost/digital-balance-api/user_data.php?action=complete_challenge", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                user_id: userId,
                                challenge_id: String(activeChallenge?.id || activeChallenge?.title || "challenge_1"),
                                xp_reward: Number(activeChallenge?.points || 30)
                              })
                            });
                            const result = await res.json();
                            console.log("MYSQL XP RESPONSE:", result);
                            if (result?.status === "success" && result?.xp_points !== undefined) {
                              const updatedXp = Number(result.xp_points);
                              for (const key of ["currentUser", "current_user", "user"]) {
                                const raw = localStorage.getItem(key);
                                if (raw) {
                                  try {
                                    const parsed = JSON.parse(raw);
                                    localStorage.setItem(key, JSON.stringify({ ...parsed, xp_points: updatedXp }));
                                  } catch {
                                    // Abaikan jika JSON tidak valid
                                  }
                                }
                              }
                              window.dispatchEvent(new Event("digital-balance-xp-updated"));
                            }
                          }
                        } catch (err) {
                          console.error("MYSQL XP ERROR:", err);
                        }

                        addXPToProfile(activeChallenge.points, activeChallenge.id); 
                        setStep('completed-sleep'); 
                      }
                    }}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Check-in Pagi Berhasil (+1 Malam)</span>
                  </motion.button>
                </div>
              )}

              {step === 'completed-sleep' && (
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                  className="text-center space-y-4"
                >
                  <motion.div
                    animate={{ scale: [1, 1.25, 1], rotate: [0, 8, -8, 0] }}
                    transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2 }}
                    className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-sm"
                  >
                    <Trophy className="w-8 h-8" />
                  </motion.div>
                  <h2 className="text-2xl font-bold text-slate-900">Selamat! Tantangan Selesai</h2>
                  <p className="text-xs text-slate-500">Total reward sebesar +{activeChallenge.points} XP berhasil diklaim!</p>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      localStorage.removeItem('user_active_challenge'); 
                      localStorage.removeItem('user_active_type'); 
                      localStorage.removeItem('nophone_progress');
                      setActiveChallenge(null); 
                      setChallengeType('none'); 
                      setStep('list');
                    }}
                    className="w-full py-3 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold rounded-xl text-sm transition-all shadow-xs cursor-pointer"
                  >
                    Kembali ke Daftar Tantangan
                  </motion.button>
                </motion.div>
              )}
            </motion.div>
          ) : role === 'user' && challengeType === 'general' && activeChallenge ? (
            <motion.div
              key="general-flow"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className="max-w-xl mx-auto bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 text-center space-y-4 shadow-[0_4px_25px_-2px_rgba(15,23,42,0.06)]"
            >
              <motion.div
                animate={{ scale: [1, 1.25, 1], rotate: [0, 8, -8, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2 }}
                className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-sm"
              >
                <Trophy className="w-8 h-8" />
              </motion.div>
              <h2 className="text-xl font-bold text-slate-900">Tantangan Berhasil Diselesaikan!</h2>
              <p className="text-xs text-slate-500">Kamu telah menyelesaikan tantangan ini dan memperoleh reward +{activeChallenge.points} XP.</p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  localStorage.removeItem('user_active_challenge');
                  localStorage.removeItem('user_active_type');
                  setActiveChallenge(null);
                  setChallengeType('none');
                  setStep('list');
                }}
                className="w-full py-3 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold rounded-xl text-sm transition-all shadow-xs cursor-pointer"
              >
                Kembali ke Daftar Tantangan
              </motion.button>
            </motion.div>
          ) : (
            
            /* DAFTAR KARTU TANTANGAN DENGAN STAGGERED SPRING ENTRANCE & BORDER GLOW */
            <motion.div
              key="list-flow"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {role === 'admin' && (
                <motion.form
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={handleAddChallenge}
                  className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] mb-8 space-y-4"
                >
                  <div className="flex items-center gap-2">
                    <Plus className="w-4 h-4 text-indigo-600" />
                    <h3 className="font-bold text-slate-900 text-sm">Tambah Tantangan Baru</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input
                      type="text"
                      placeholder="Nama Tantangan"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none text-slate-900 focus:border-[#5B5CE6]"
                      required
                    />
                    <input
                      type="number"
                      placeholder="Poin Reward (cth: 50)"
                      value={points}
                      onChange={(e) => setPoints(Number(e.target.value))}
                      className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none text-slate-900 focus:border-[#5B5CE6]"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Deskripsi Tantangan"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none text-slate-900 focus:border-[#5B5CE6]"
                      required
                    />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    className="px-5 py-2.5 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                  >
                    Simpan Tantangan
                  </motion.button>
                </motion.form>
              )}

              {challenges.length === 0 ? (
                <div className="bg-white p-12 rounded-3xl text-center border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)]">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-slate-500 font-semibold">Belum ada tantangan yang ditambahkan oleh Administrator.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {challenges.map((item, idx) => {
                    const isItemActive = activeChallenge?.id === item.id;
                    const isCompleted = completedChallengeIds.includes(String(item.id));
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 350, damping: 25, delay: idx * 0.08 }}
                        whileHover={{ y: -6, scale: 1.02 }}
                        className={`bg-white p-6 rounded-3xl border transition-all flex flex-col justify-between ${
                          isItemActive
                            ? 'border-indigo-500 shadow-[0_8px_30px_rgba(91,92,230,0.18)] ring-2 ring-indigo-500/20'
                            : 'border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] hover:border-indigo-200'
                        }`}
                      >
                        <div>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full uppercase">
                            <Sparkles className="w-3 h-3 text-amber-500" />
                            <span>+{item.points} XP Reward</span>
                          </span>
                          <h3 className="font-bold text-slate-900 text-base mt-2.5">{item.title}</h3>
                          <p className="text-xs text-slate-500 my-2 leading-relaxed">{item.description}</p>
                        </div>
                        <div className="pt-3">
                          {role === 'admin' ? (
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => handleDeleteChallenge(item.id)}
                              className="w-full py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus Tantangan</span>
                            </motion.button>
                          ) : isCompleted ? (
                            <button
                              type="button"
                              disabled
                              className="w-full py-2.5 font-semibold text-xs rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-not-allowed flex items-center justify-center gap-1.5"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Tantangan Selesai ✓</span>
                            </button>
                          ) : (
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => handleSelectChallenge(item)}
                              className={`w-full py-2.5 font-semibold text-xs rounded-xl transition-all shadow-xs cursor-pointer ${
                                isItemActive
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                  : 'bg-[#5B5CE6] hover:bg-[#4F46E5] text-white'
                              }`}
                            >
                              {isItemActive ? 'Lanjutkan Tantangan Aktif →' : 'Ikuti Tantangan →'}
                            </motion.button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
