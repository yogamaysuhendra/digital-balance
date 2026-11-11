import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { getWeeklyData, saveDailyUsage } from '../utils/storage';
import { useNavigate } from 'react-router-dom';

export default function Assessment() {
  const navigate = useNavigate();
  const [weekly, setWeekly] = useState(getWeeklyData());

  const [selectedDay, setSelectedDay] = useState('Senin');
  const [tiktok, setTiktok] = useState(0);
  const [instagram, setInstagram] = useState(0);
  const [youtube, setYoutube] = useState(0);
  const [game, setGame] = useState(0);
  const [whatsapp, setWhatsapp] = useState(0);
  const [others, setOthers] = useState(0);

  // Meminta izin (Permission) untuk Web Push Notification native Chrome saat pertama kali halaman dibuka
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
      setTiktok(found.apps.tiktok);
      setInstagram(found.apps.instagram);
      setYoutube(found.apps.youtube);
      setGame(found.apps.game);
      setWhatsapp(found.apps.whatsapp || 0);
      setOthers(found.apps.others);
    }
  }, [selectedDay]);

  const totalMins = Number(tiktok) + Number(instagram) + Number(youtube) + Number(game) + Number(whatsapp) + Number(others);
  const HEALTHY_LIMIT_MINUTES = 120; // Batas sehat 2 jam

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. Simpan data ke storage mingguan (Logika utama aplikasi Anda)
    saveDailyUsage(selectedDay, { tiktok, instagram, youtube, game, whatsapp, others });

    // 2. SIMPAN DATA KE 'all_user_assessments' AGAR TERBACA DI DASHBOARD ADMIN
    const userName = localStorage.getItem('user_name') || 'Nayla Novianda';
    const userPhone = localStorage.getItem('user_phone') || '08123456789';
    
    const hours = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    const totalWeeklyStr = totalMins > 0 ? `${hours} jam ${mins} min` : '0 menit';
    
    const isOver = totalMins > HEALTHY_LIMIT_MINUTES;
    const statusStr = isOver ? 'Over Limit (> 2 Jam)' : 'Sehat (Normal)';
    const scoreCategory = isOver ? '32 (Risiko Tinggi)' : '18 (Normal)';

    const newAssessmentRecord = {
      id: Date.now(),
      name: userName,
      date: new Date().toISOString().slice(0, 10),
      score: scoreCategory,
      totalWeekly: totalWeeklyStr,
      status: statusStr,
      phone: userPhone
    };

    const existingRecords = JSON.parse(localStorage.getItem('all_user_assessments') || '[]');
    // Hapus data lama user ini jika sudah pernah submit sebelumnya, lalu masukkan yang terbaru di atas
    const filteredRecords = existingRecords.filter((r: any) => r.name !== userName);
    filteredRecords.unshift(newAssessmentRecord);
    localStorage.setItem('all_user_assessments', JSON.stringify(filteredRecords));

    // 3. Pemicu Notifikasi Asli Chrome (Native Desktop Notification)
    if (totalMins > HEALTHY_LIMIT_MINUTES) {
      if ('Notification' in window) {
        if (Notification.permission === 'granted') {
          new Notification('⚠️ Peringatan Keseimbangan Digital!', {
            body: `Durasi hari ${selectedDay} mencapai ${hours} jam ${mins} menit. Melebihi batas sehat remaja 2 jam!`
          });
        } else {
          Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
              new Notification('⚠️ Peringatan Keseimbangan Digital!', {
                body: `Durasi hari ${selectedDay} mencapai ${hours} jam ${mins} menit. Melebihi batas sehat remaja 2 jam!`
              });
            }
          });
        }
      }
    }

    // Langsung arahkan ke Dashboard User
    navigate('/dashboard');
  };

  const isOverLimit = totalMins > HEALTHY_LIMIT_MINUTES;

  return (
    <div className="min-h-screen bg-[#f4f7fe] flex font-sans text-slate-800 relative">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <Header />

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Asesmen Awal & Log Harian</h1>
          <p className="text-xs text-slate-500 mt-1">Masukkan data durasi penggunaan aplikasi secara manual.</p>
        </div>

        <form onSubmit={handleSubmit} className="max-w-2xl bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          
          <div className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700">Pilih Hari:</label>
              <span className="text-[10px] text-slate-400">Pilih hari untuk mencatat durasi layar</span>
            </div>
            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-blue-900 outline-none cursor-pointer shadow-sm"
            >
              {weekly.map(d => (
                <option key={d.date} value={d.date}>{d.date}</option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Durasi Penggunaan Aplikasi (dalam Menit):</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <label className="font-bold text-slate-700">🎵 TikTok (Menit)</label>
                <input
                  type="number" value={tiktok} onChange={(e) => setTiktok(Number(e.target.value))}
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl font-semibold outline-none" min="0" required
                />
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <label className="font-bold text-slate-700">📸 Instagram (Menit)</label>
                <input
                  type="number" value={instagram} onChange={(e) => setInstagram(Number(e.target.value))}
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl font-semibold outline-none" min="0" required
                />
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <label className="font-bold text-slate-700">▶️ YouTube (Menit)</label>
                <input
                  type="number" value={youtube} onChange={(e) => setYoutube(Number(e.target.value))}
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl font-semibold outline-none" min="0" required
                />
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <label className="font-bold text-slate-700">🎮 Game (Menit)</label>
                <input
                  type="number" value={game} onChange={(e) => setGame(Number(e.target.value))}
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl font-semibold outline-none" min="0" required
                />
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <label className="font-bold text-slate-700">💬 WhatsApp (Menit)</label>
                <input
                  type="number" value={whatsapp} onChange={(e) => setWhatsapp(Number(e.target.value))}
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl font-semibold outline-none" min="0" required
                />
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <label className="font-bold text-slate-700">••• Lainnya (Menit)</label>
                <input
                  type="number" value={others} onChange={(e) => setOthers(Number(e.target.value))}
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl font-semibold outline-none" min="0" required
                />
              </div>
            </div>
          </div>

          <div className={`p-4 rounded-2xl border flex flex-col gap-2 ${
            isOverLimit ? 'bg-red-50 border-red-200 text-red-900' : 'bg-blue-50 border-blue-100 text-blue-900'
          }`}>
            <div className="flex justify-between items-center text-xs font-bold">
              <span>Total Durasi Hari {selectedDay}:</span>
              <span className="text-sm font-extrabold">{Math.floor(totalMins / 60)} jam {totalMins % 60} menit</span>
            </div>
            {isOverLimit && (
              <p className="text-[11px] font-semibold text-red-600 flex items-center gap-1.5 pt-1 border-t border-red-200/60">
                ⚠️ Peringatan: Durasi ini melebihi standar sehat harian (2 jam / 120 menit).
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-[#0e2a47] hover:bg-blue-900 text-white font-bold rounded-2xl text-xs transition shadow-md cursor-pointer"
          >
            Simpan Log Harian & Kirim Notifikasi Chrome →
          </button>
        </form>
      </main>
    </div>
  );
}