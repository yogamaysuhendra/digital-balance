import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { useState } from 'react';

export default function GoalSetting() {
  const [goal, setGoal] = useState('4 jam 30 menit');

  return (
    <div className="min-h-screen bg-[#f4f7fe] flex font-sans text-slate-800">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <Header />
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm max-w-xl">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Atur Targetmu</h2>
          <p className="text-xs text-slate-500 mb-6">Pilih target screen time harian yang sesuai dengan kemampuan dan kebutuhan kamu.</p>
          
          <div className="grid grid-cols-3 gap-3 mb-6">
            {['3 jam', '4 jam', '5 jam'].map((item) => (
              <button key={item} onClick={() => setGoal(`${item} / hari`)} className="py-3.5 border border-slate-200 rounded-2xl font-bold text-xs hover:border-blue-700 hover:bg-blue-50 transition">
                {item}
              </button>
            ))}
          </div>

          <div className="bg-blue-50 border border-blue-100 p-6 rounded-3xl text-center mb-6">
            <span className="text-xs text-slate-500 block mb-1">Target kamu saat ini:</span>
            <span className="text-2xl font-extrabold text-blue-900">{goal}</span>
          </div>

          <button className="w-full py-3.5 bg-[#0e2a47] text-white font-bold rounded-2xl text-sm shadow-md">Simpan Target</button>
        </div>
      </main>
    </div>
  );
}