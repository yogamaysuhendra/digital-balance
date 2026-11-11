import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

export default function AdminDashboard() {
  const savedRecords = JSON.parse(localStorage.getItem('all_user_assessments') || '[]');
  const userRecords = savedRecords;

  const handleDownloadExcel = () => {
    if (userRecords.length === 0) {
      alert('Belum ada data responden untuk diunduh.');
      return;
    }
    const headers = ['ID,Nama Pengguna,Tanggal Pretest,Skor & Kategori,Total Screen Time,Status Harian,No Telepon\n'];
    const rows = userRecords.map((item: any) => 
      `${item.id},"${item.name}",${item.date},"${item.score}","${item.totalWeekly}","${item.status}",${item.phone}`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `laporan_pretest_pengguna_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#f4f7fe] flex font-sans text-slate-800">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <Header />

        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Halo, Administrator 🛠️</h1>
            <p className="text-xs text-slate-500 mt-1">Panel pengawasan data pretest dan hasil asesmen pengguna yang terintegrasi secara real-time.</p>
          </div>
          
          <button
            onClick={handleDownloadExcel}
            className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-2xl shadow-md transition flex items-center gap-2 cursor-pointer"
          >
            <span>📊</span> Download Data Excel (CSV)
          </button>
        </div>

        {/* Kartu Statistik */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase">Total Responden Masuk</span>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{userRecords.length} Pengguna</h3>
            </div>
            <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-2xl flex items-center justify-center text-xl font-bold">📝</div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase">Risiko Tinggi / Over Limit</span>
              <h3 className="text-2xl font-extrabold text-red-600 mt-1">
                {userRecords.filter((r: any) => r.status?.includes('Over') || r.score?.includes('Tinggi')).length} Pengguna
              </h3>
            </div>
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center text-xl font-bold">⚠️</div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase">Kategori Normal / Sehat</span>
              <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">
                {userRecords.filter((r: any) => r.status?.includes('Sehat') || r.score?.includes('Normal')).length} Pengguna
              </h3>
            </div>
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-xl font-bold">✅</div>
          </div>
        </div>

        {/* Tabel Data Pretest */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-bold text-slate-900 text-sm">Data Hasil Pretest & Asesmen Pengguna</h3>
            <p className="text-xs text-slate-400 mt-0.5">Disinkronkan otomatis dari pengerjaan pretest oleh para pengguna</p>
          </div>

          <div className="overflow-x-auto">
            {userRecords.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs font-semibold">
                Belum ada data responden atau user yang melakukan pretest/asesmen.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-100 uppercase text-[10px] font-bold">
                    <th className="py-3 px-4">No</th>
                    <th className="py-3 px-4">Nama Pengguna</th>
                    <th className="py-3 px-4">Tanggal Pretest</th>
                    <th className="py-3 px-4">Skor & Kategori</th>
                    <th className="py-3 px-4">Total Screen Time</th>
                    <th className="py-3 px-4">Status Harian</th>
                    <th className="py-3 px-4">Kontak</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 font-semibold text-slate-700">
                  {userRecords.map((user: any, idx: number) => (
                    <tr key={user.id || idx} className="hover:bg-slate-50/50 transition">
                      <td className="py-3 px-4 text-slate-400">{idx + 1}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{user.name}</td>
                      <td className="py-3 px-4 text-slate-500">{user.date}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                          user.score?.includes('Tinggi') ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                        }`}>
                          {user.score}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-blue-900 font-extrabold">{user.totalWeekly || '-'}</td>
                      <td className="py-3 px-4">
                        <span className={`font-bold ${user.status?.includes('Over') ? 'text-red-600' : 'text-emerald-600'}`}>
                          {user.status || 'Normal'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500">{user.phone || '08123456789'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}