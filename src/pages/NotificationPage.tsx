import { useNavigate } from 'react-router-dom';
import { formatMinutes } from '../utils/storage';

export default function NotificationPage() {
  const navigate = useNavigate();

  // Ambil data hari aktif dan durasinya yang dipilih user dari localStorage
  const activeDayName = localStorage.getItem('active_day_name') || 'Senin';
  const totalMinutes = Number(localStorage.getItem('active_day_minutes') || 90);
  
  const LIMIT_MINUTES = 120; // Batas sehat 2 jam
  const isOver = totalMinutes > LIMIT_MINUTES;
  const excessMinutes = isOver ? totalMinutes - LIMIT_MINUTES : 0;

  return (
    <div className="min-h-screen bg-[#f4f7fe] flex flex-col items-center justify-center p-6 font-sans text-slate-800">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center">
        <div className="text-4xl mb-4">🔔</div>
        
        <h2 className="text-xl font-bold text-slate-900">
          {isOver ? `Screen time hari ${activeDayName} melewati target` : `Status Screen Time Hari ${activeDayName} Aman`}
        </h2>

        <div className={`text-2xl font-extrabold my-1 ${isOver ? 'text-red-600' : 'text-emerald-600'}`}>
          {isOver ? `Lebih ${formatMinutes(excessMinutes)}` : `Total: ${formatMinutes(totalMinutes)}`}
        </div>

        <p className="text-xs text-slate-500 mb-6">
          {isOver 
            ? "Yuk, ambil jeda sebentar dari layar dan lakukan aktivitas yang lebih sehat." 
            : "Pertahankan konsistensi durasi penggunaan gadget yang sehat hari ini!"}
        </p>

        <div className="grid grid-cols-2 gap-3 text-xs font-bold mb-6">
          <div className="p-3 bg-emerald-50 text-emerald-800 rounded-2xl border border-emerald-100">
            🏃‍♂️ Jalan santai
          </div>
          <div className="p-3 bg-purple-50 text-purple-800 rounded-2xl border border-purple-100">
            🧘‍♀️ Stretching
          </div>
          <div className="p-3 bg-blue-50 text-blue-800 rounded-2xl border border-blue-100">
            🎵 Musik santai
          </div>
          <div className="p-3 bg-amber-50 text-amber-800 rounded-2xl border border-amber-100">
            📖 Membaca buku
          </div>
        </div>

        <button 
          onClick={() => navigate('/dashboard')} 
          className="w-full py-3.5 bg-[#0e2a47] text-white font-bold rounded-xl text-xs hover:bg-blue-900 transition shadow-md cursor-pointer"
        >
          Kembali ke Dashboard →
        </button>
      </div>
    </div>
  );
}