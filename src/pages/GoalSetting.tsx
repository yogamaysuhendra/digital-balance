import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { useState } from 'react';
import { Target, CheckCircle2 } from 'lucide-react';

export default function GoalSetting() {
  const [goal, setGoal] = useState('4 jam 30 menit');

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex font-sans text-slate-900">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-6 md:p-8 pb-24 md:pb-8 overflow-y-auto">
        <Header />

        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full mb-2">
            <Target className="w-3.5 h-3.5" />
            <span>Target Harian</span>
          </span>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Atur Target Keseimbangan</h1>
          <p className="text-xs text-slate-500 mt-1">
            Tentukan batas target screen time harian yang realistis untuk Anda capai.
          </p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] max-w-xl">
          <h2 className="text-lg font-bold text-slate-900 mb-1.5">Pilih Rekomendasi Target</h2>
          <p className="text-xs text-slate-500 mb-6">Sesuaikan dengan rutinitas harian dan beban kegiatan Anda:</p>
          
          <div className="grid grid-cols-3 gap-3 mb-6">
            {['3 jam', '4 jam', '5 jam'].map((item) => (
              <button
                key={item}
                onClick={() => setGoal(`${item} / hari`)}
                className={`py-3 px-2 border rounded-xl font-semibold text-xs transition-all cursor-pointer text-center ${
                  goal.startsWith(item)
                    ? 'border-[#5B5CE6] bg-indigo-50 text-indigo-600 shadow-xs'
                    : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100 text-slate-700'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="bg-indigo-50/70 border border-indigo-100 p-6 rounded-2xl text-center mb-6">
            <span className="text-xs text-slate-500 block mb-1 font-medium">Target aktif saat ini:</span>
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight">{goal}</span>
          </div>

          <button className="w-full py-2.5 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold rounded-xl text-sm shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Simpan Target Keseimbangan</span>
          </button>
        </div>
      </main>
    </div>
  );
}
