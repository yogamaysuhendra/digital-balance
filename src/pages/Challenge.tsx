import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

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
    const loadChallenges = () => {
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

  // Fungsi dinamis untuk menambahkan XP berdasarkan poin yang diatur admin pada tantangan
  const addXPToProfile = (earnedPoints: number) => {
    const currentXP = Number(localStorage.getItem('user_total_xp') || '150');
    localStorage.setItem('user_total_xp', String(currentXP + earnedPoints));
    window.dispatchEvent(new Event('digital-balance-xp-updated'));
  };

  const handleAddChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    const newChallenge: ChallengeItem = {
      id: Date.now(),
      title,
      points: Number(points), // Poin murni dari input admin
      durationDays: 1,
      description
    };

    const updated = [newChallenge, ...challenges];
    setChallenges(updated);
    localStorage.setItem('custom_challenges', JSON.stringify(updated));
    window.dispatchEvent(new Event('digital-balance-challenges-updated'));
    setTitle('');
    setDescription('');
  };

  const handleDeleteChallenge = (id: number) => {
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
      // Jika tantangan general/bebas, langsung selesaikan dan berikan poin sesuai pengaturan admin
      addXPToProfile(item.points);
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
    <div className="min-h-screen bg-[#f4f7fe] flex font-sans text-slate-800">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <Header />

        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {role === 'admin' ? '🎯 Kelola Tantangan Digital' : '🏆 Tantangan Keseimbangan'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {role === 'admin'
                ? 'Buat tantangan baru dan berikan poin reward untuk memotivasi pengguna.'
                : 'Selesaikan tantangan yang sedang dipilih atau pilih tantangan baru.'}
            </p>
          </div>
          
          {step !== 'list' && role === 'user' && (
            <button 
              onClick={handleAbandonChallenge}
              className="text-xs font-bold text-red-600 bg-red-50 px-3 py-2 rounded-xl hover:bg-red-100 transition border border-red-100"
            >
              🔄 Ganti Tantangan Lain
            </button>
          )}
        </div>

        {/* ALUR MOVE YOUR BODY */}
        {role === 'user' && challengeType === 'body' && activeChallenge ? (
          <div className="max-w-xl mx-auto bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            {step === 'detail-body' && (
              <div className="text-center space-y-4">
                <span className="text-4xl">🏃‍♂️</span>
                <h2 className="text-xl font-bold text-slate-900">{activeChallenge.title}</h2>
                <p className="text-xs text-slate-500 leading-relaxed">{activeChallenge.description}</p>
                
                <div className="text-left space-y-2 my-4">
                  <label className="block text-xs font-bold text-slate-700">Pilih Jenis Aktivitas Fisik:</label>
                  <select
                    value={selectedActivity}
                    onChange={(e) => setSelectedActivity(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none"
                  >
                    <option value="Berjalan Kaki">🚶‍♂️ Berjalan Kaki</option>
                    <option value="Bersepeda">🚴‍♂️ Bersepeda</option>
                    <option value="Senam / Stretching">🤸‍♀️ Senam / Stretching</option>
                    <option value="Menari">💃 Menari</option>
                  </select>
                </div>

                <button
                  onClick={() => {
                    setTimerSeconds(20 * 60);
                    setIsTimerRunning(true);
                    setStep('timer-body');
                    localStorage.setItem('body_progress', JSON.stringify({ isInProgress: true, isCompleted: false, startTime: Date.now() }));
                  }}
                  className="w-full py-4 bg-[#0e2a47] hover:bg-blue-900 text-white font-bold rounded-2xl text-xs transition shadow-md"
                >
                  Mulai Aktivitas Sekarang →
                </button>
              </div>
            )}
            {step === 'timer-body' && (
              <div className="text-center space-y-6">
                <span className="text-3xl">⏱️</span>
                <h3 className="font-bold text-slate-900 text-sm">Aktivitas: {selectedActivity}</h3>
                <div className="py-8 bg-blue-50 rounded-3xl border border-blue-100">
                  <div className="text-5xl font-extrabold text-[#0e2a47] font-mono">{formatTimer(timerSeconds)}</div>
                </div>
                <button
                  onClick={() => { setIsTimerRunning(false); setStep('evaluation-body'); }}
                  className="w-full py-3.5 bg-slate-900 text-white font-bold text-xs rounded-xl"
                >
                  Selesai Aktivitas →
                </button>
              </div>
            )}
            {step === 'evaluation-body' && (
              <div className="space-y-4">
                <div className="text-center">
                  <h3 className="font-bold text-slate-900 text-lg">Evaluasi Aktivitas</h3>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">Bagaimana perasaan Anda setelah beraktivitas?</label>
                  <select
                    value={moodResult}
                    onChange={(e) => setMoodResult(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none"
                  >
                    <option value="Segar & Bersemangat">✨ Segar & Bersemangat</option>
                    <option value="Sedikit Lelah tapi Tenang">🧘‍♂️ Sedikit Lelah tapi Tenang</option>
                    <option value="Sangat Rileks">🌿 Sangat Rileks</option>
                  </select>
                </div>
                <button
                  onClick={() => {
                    localStorage.setItem('body_progress', JSON.stringify({ isInProgress: false, isCompleted: true }));
                    // Mengambil poin secara dinamis dari pengaturan admin pada tantangan aktif
                    addXPToProfile(activeChallenge.points);
                    setStep('completed-body');
                  }}
                  className="w-full py-4 bg-[#0e2a47] text-white font-bold rounded-2xl text-xs"
                >
                  Kirim Evaluasi & Klaim Reward (+{activeChallenge.points} XP) →
                </button>
              </div>
            )}
            {step === 'completed-body' && (
              <div className="text-center space-y-4">
                <span className="text-5xl">🏆</span>
                <h2 className="text-2xl font-bold text-slate-900">Tantangan Selesai!</h2>
                <p className="text-xs text-slate-500">Poin sebesar +{activeChallenge.points} XP telah ditambahkan ke profil Anda.</p>
                <button
                  onClick={() => {
                    localStorage.removeItem('user_active_challenge');
                    localStorage.removeItem('user_active_type');
                    localStorage.removeItem('body_progress');
                    setActiveChallenge(null); setChallengeType('none'); setStep('list');
                  }}
                  className="w-full py-4 bg-[#0e2a47] text-white font-bold rounded-2xl text-xs"
                >
                  Kembali ke Daftar Tantangan →
                </button>
              </div>
            )}
          </div>
        ) : role === 'user' && challengeType === 'sleep' && activeChallenge ? (
          
          /* ALUR SLEEP / NO PHONE */
          <div className="max-w-xl mx-auto bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
            {step === 'detail-sleep' && (
              <div className="text-center space-y-4">
                <span className="text-4xl">🌙</span>
                <h2 className="text-xl font-bold text-slate-900">{activeChallenge.title}</h2>
                <p className="text-xs text-slate-500 leading-relaxed">{activeChallenge.description}</p>
                <button 
                  onClick={() => setStep('setup-sleep')} 
                  className="w-full py-4 bg-[#0e2a47] text-white font-bold rounded-2xl text-xs"
                >
                  Mulai Atur Komitmen Tantangan →
                </button>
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
                <h3 className="text-sm font-bold text-slate-800">Target Waktu Bebas Layar Malam</h3>
                <p className="text-xs text-slate-500">Tentukan perkiraan jam kamu mulai mematikan layar setiap malam:</p>
                <input 
                  type="time" 
                  value={sleepTime} 
                  onChange={(e) => setSleepTime(e.target.value)} 
                  className="p-4 bg-slate-50 font-bold rounded-2xl border border-slate-200 text-center text-lg outline-none" 
                  required 
                />
                <button type="submit" className="w-full py-4 bg-[#0e2a47] text-white font-bold rounded-2xl text-xs">
                  Aktifkan Tantangan Sekarang →
                </button>
              </form>
            )}
            {step === 'active-progress-sleep' && (
              <div className="text-center space-y-4">
                <span className="text-3xl">📱🚫</span>
                <h3 className="font-bold text-slate-900 text-sm">Progres Tantangan: {progressDays}/3 Malam</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Lakukan check-in di pagi hari setelah berhasil melewati malam tanpa ponsel.
                </p>
                <button onClick={() => {
                  const next = progressDays + 1; 
                  setProgressDays(next);
                  const saved = localStorage.getItem('nophone_progress');
                  const parsed = saved ? JSON.parse(saved) : {};
                  localStorage.setItem('nophone_progress', JSON.stringify({ ...parsed, progressDays: next, lastCheckIn: Date.now() }));
                  
                  if (next >= 3) { 
                    // Mengambil poin secara dinamis dari pengaturan admin pada tantangan aktif
                    addXPToProfile(activeChallenge.points); 
                    setStep('completed-sleep'); 
                  }
                }} className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition">
                  ✅ Check-in Pagi Berhasil (+1 Malam)
                </button>
              </div>
            )}
            {step === 'completed-sleep' && (
              <div className="text-center space-y-4">
                <span className="text-5xl">🏆</span>
                <h2 className="text-2xl font-bold text-slate-900">Selamat! Tantangan Selesai</h2>
                <p className="text-xs text-slate-500">Total reward sebesar +{activeChallenge.points} XP berhasil diklaim!</p>
                <button onClick={() => {
                  localStorage.removeItem('user_active_challenge'); 
                  localStorage.removeItem('user_active_type'); 
                  localStorage.removeItem('nophone_progress');
                  setActiveChallenge(null); 
                  setChallengeType('none'); 
                  setStep('list');
                }} className="w-full py-4 bg-[#0e2a47] text-white font-bold rounded-2xl text-xs">
                  Kembali ke Daftar Tantangan →
                </button>
              </div>
            )}
          </div>
        ) : role === 'user' && challengeType === 'general' && activeChallenge ? (
          <div className="max-w-xl mx-auto bg-white p-8 rounded-3xl border border-slate-100 text-center space-y-4 shadow-sm">
            <span className="text-5xl">🏆</span>
            <h2 className="text-xl font-bold text-slate-900">Tantangan Berhasil Diselesaikan!</h2>
            <p className="text-xs text-slate-500">Anda telah menyelesaikan tantangan ini dan mendapatkan reward +{activeChallenge.points} XP.</p>
            <button onClick={() => {
              localStorage.removeItem('user_active_challenge');
              localStorage.removeItem('user_active_type');
              setActiveChallenge(null);
              setChallengeType('none');
              setStep('list');
            }} className="w-full py-4 bg-[#0e2a47] text-white font-bold rounded-2xl text-xs">
              Kembali ke Daftar Tantangan →
            </button>
          </div>
        ) : (
          
          /* DAFTAR KARTU TANTANGAN */
          <>
            {role === 'admin' && (
              <form onSubmit={handleAddChallenge} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm mb-8 space-y-4">
                <h3 className="font-bold text-slate-900 text-sm">➕ Tambah Tantangan Baru</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input type="text" placeholder="Nama Tantangan" value={title} onChange={(e) => setTitle(e.target.value)} className="p-3 bg-slate-50 border rounded-xl text-xs outline-none" required />
                  <input type="number" placeholder="Poin Reward (cth: 50)" value={points} onChange={(e) => setPoints(Number(e.target.value))} className="p-3 bg-slate-50 border rounded-xl text-xs outline-none" required />
                  <input type="text" placeholder="Deskripsi Tantangan" value={description} onChange={(e) => setDescription(e.target.value)} className="p-3 bg-slate-50 border rounded-xl text-xs outline-none" required />
                </div>
                <button type="submit" className="px-6 py-3 bg-[#0e2a47] text-white font-bold text-xs rounded-xl">Simpan Tantangan</button>
              </form>
            )}

            {challenges.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl text-center border border-slate-100">
                <span className="text-4xl">🏆</span>
                <p className="text-xs text-slate-400 font-bold mt-2">Belum ada tantangan yang ditambahkan oleh Admin.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {challenges.map((item) => (
                  <div key={item.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
                    <div>
                      {/* Poin di kartu merefleksikan data dinamis yang diatur admin */}
                      <span className="text-[10px] font-extrabold px-3 py-1 bg-amber-50 text-amber-700 rounded-full uppercase">+{item.points} XP</span>
                      <h3 className="font-bold text-slate-900 text-sm mt-2">{item.title}</h3>
                      <p className="text-xs text-slate-500 my-2">{item.description}</p>
                    </div>
                    {role === 'admin' ? (
                      <button onClick={() => handleDeleteChallenge(item.id)} className="w-full py-2 bg-red-50 text-red-600 font-bold text-xs rounded-xl">🗑️ Hapus</button>
                    ) : (
                      <button onClick={() => handleSelectChallenge(item)} className="w-full py-3 bg-[#0e2a47] text-white font-bold text-xs rounded-xl">
                        {activeChallenge?.id === item.id ? 'Lanjutkan Tantangan Aktif →' : 'Ikuti Tantangan →'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}