import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { getWeeklyData, formatMinutes } from '../utils/storage';
import {
  FileText,
  Clock,
  TrendingDown,
  Activity,
  Calendar
} from 'lucide-react';

export default function WeeklyReport() {
  const weeklyData = getWeeklyData();

  // Hitung total menit selama seminggu penuh dari input manual
  const totalWeeklyMinutes = weeklyData.reduce((acc, curr) => acc + curr.totalMinutes, 0);
  const averageDailyMinutes = weeklyData.length > 0 ? Math.round(totalWeeklyMinutes / weeklyData.length) : 0;
  const targetWeeklyMinutes = 270 * 7;

  const isOverWeekly = totalWeeklyMinutes > targetWeeklyMinutes;

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex font-sans text-slate-900">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-6 md:p-8 pb-24 md:pb-8 overflow-y-auto">
        <Header />

        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full mb-2">
            <FileText className="w-3.5 h-3.5" />
            <span>Rekapitulasi Mingguan</span>
          </span>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Laporan Keseimbangan Digital</h1>
          <p className="text-xs text-slate-500 mt-1">
            Analisis akumulasi durasi layar 7 hari berdasarkan catatan log harianmu (Senin - Minggu).
          </p>
        </div>

        {/* Grid Kartu Metrik Mingguan Modern */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Total Screen Time</span>
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">
              {formatMinutes(totalWeeklyMinutes)}
            </div>
            <span className={`text-[11px] font-semibold mt-2 block ${totalWeeklyMinutes > 0 && isOverWeekly ? 'text-rose-600' : 'text-emerald-600'}`}>
              {totalWeeklyMinutes === 0 ? 'Belum ada data diinput' : isOverWeekly ? 'Melewati target mingguan' : 'Dalam batas aman mingguan'}
            </span>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Rata-rata Harian</span>
              <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                <TrendingDown className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">
              {formatMinutes(averageDailyMinutes)} <span className="text-xs font-normal text-slate-400">/ hari</span>
            </div>
            <span className="text-[11px] text-indigo-600 font-semibold mt-2 block">Target ideal &le; 4 jam 30 menit</span>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Status Evaluasi</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
            </div>
            <div className={`text-2xl sm:text-3xl font-extrabold mt-2 tracking-tight ${totalWeeklyMinutes > 0 && isOverWeekly ? 'text-rose-600' : 'text-emerald-600'}`}>
              {totalWeeklyMinutes === 0 ? 'Belum Mulai' : isOverWeekly ? 'Perlu Perbaikan' : 'Sangat Seimbang'}
            </div>
            <span className="text-[11px] text-slate-400 font-medium mt-2 block">Berdasarkan data log harian</span>
          </div>
        </div>

        {/* Tabel Rincian Harian */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Calendar className="w-4 h-4 text-indigo-600" />
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Rincian Harian (Senin - Minggu)</h3>
              <p className="text-xs text-slate-400">Detail screen time dan komposisi aplikasi per hari</p>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 bg-slate-50/70 uppercase text-[10px] font-bold">
                  <th className="py-3 px-4 rounded-l-xl">Hari</th>
                  <th className="py-3 px-4">Total Durasi</th>
                  <th className="py-3 px-4">Aplikasi Utama</th>
                  <th className="py-3 px-4 rounded-r-xl">Status Evaluasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {weeklyData.map((d, idx) => {
                  const isHigh = d.totalMinutes > 270;
                  return (
                    <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{d.date}</td>
                      <td className="py-3.5 px-4 font-bold text-indigo-600">{formatMinutes(d.totalMinutes)}</td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {d.totalMinutes === 0 ? (
                          <span className="text-slate-400 italic">Belum ada log</span>
                        ) : (
                          `TikTok (${d.apps.tiktok}m), IG (${d.apps.instagram}m), WA (${d.apps.whatsapp}m)`
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          d.totalMinutes === 0
                            ? 'bg-slate-100 text-slate-500'
                            : isHigh
                            ? 'bg-rose-50 text-rose-600 border border-rose-200'
                            : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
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
