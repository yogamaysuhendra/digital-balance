import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { getWeeklyData, formatMinutes } from '../utils/storage';

export default function WeeklyReport() {
  const weeklyData = getWeeklyData();

  // Hitung total menit selama seminggu penuh dari input manual
  const totalWeeklyMinutes = weeklyData.reduce((acc, curr) => acc + curr.totalMinutes, 0);
  const averageDailyMinutes = weeklyData.length > 0 ? Math.round(totalWeeklyMinutes / weeklyData.length) : 0;
  const targetWeeklyMinutes = 270 * 7; // Target 4.5 jam per hari * 7 hari

  const isOverWeekly = totalWeeklyMinutes > targetWeeklyMinutes;

  return (
    <div className="min-h-screen bg-[#f4f7fe] flex font-sans text-slate-800">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <Header />

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Laporan Mingguan Keseimbangan Digital</h1>
          <p className="text-xs text-slate-500 mt-1">Rekapitulasi otomatis seluruh data screen time dari input manual Anda (Senin - Minggu).</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <span className="text-xs text-slate-400 font-bold uppercase">Total Screen Time Minggu Ini</span>
            <div className="text-2xl font-extrabold text-slate-900 mt-2">{formatMinutes(totalWeeklyMinutes)}</div>
            <span className={`text-[10px] font-bold mt-1 block ${totalWeeklyMinutes > 0 && isOverWeekly ? 'text-red-500' : 'text-emerald-600'}`}>
              {totalWeeklyMinutes === 0 ? '✨ Belum ada data diinput' : isOverWeekly ? '⚠️ Melewati batas sehat mingguan' : '✨ Dalam batas aman mingguan'}
            </span>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <span className="text-xs text-slate-400 font-bold uppercase">Rata-rata Harian</span>
            <div className="text-2xl font-extrabold text-slate-900 mt-2">{formatMinutes(averageDailyMinutes)} / hari</div>
            <span className="text-[10px] text-blue-600 font-bold mt-1 block">Target ideal ≤ 4 jam 30 menit</span>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <span className="text-xs text-slate-400 font-bold uppercase">Status Evaluasi</span>
            <div className={`text-2xl font-extrabold mt-2 ${totalWeeklyMinutes > 0 && isOverWeekly ? 'text-red-500' : 'text-emerald-600'}`}>
              {totalWeeklyMinutes === 0 ? 'Belum Mulai' : isOverWeekly ? 'Perlu Perbaikan' : 'Sangat Seimbang'}
            </div>
            <span className="text-[10px] text-slate-400 font-bold mt-1 block">Berdasarkan data log harian</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm mb-4">Rincian Harian (Senin - Minggu)</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400">
                  <th className="pb-3 font-bold">Hari</th>
                  <th className="pb-3 font-bold">Total Durasi</th>
                  <th className="pb-3 font-bold">Aplikasi Utama</th>
                  <th className="pb-3 font-bold">Status Evaluasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {weeklyData.map((d, idx) => {
                  const isHigh = d.totalMinutes > 270;
                  return (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-3.5 font-bold text-slate-900">{d.date}</td>
                      <td className="py-3.5 font-extrabold text-blue-900">{formatMinutes(d.totalMinutes)}</td>
                      <td className="py-3.5 text-slate-600">
                        {d.totalMinutes === 0 ? (
                          <span className="text-slate-400 italic">Belum ada log</span>
                        ) : (
                          `TikTok (${d.apps.tiktok}m), IG (${d.apps.instagram}m), WA (${d.apps.whatsapp}m)`
                        )}
                      </td>
                      <td className="py-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          d.totalMinutes === 0 ? 'bg-slate-100 text-slate-500' : isHigh ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
                        }`}>
                          {d.totalMinutes === 0 ? 'Kosong' : isHigh ? 'Berlebihan' : 'Normal'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}