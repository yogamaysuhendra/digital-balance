import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { motion } from 'framer-motion';
import AnimatedCounter from '../components/AnimatedCounter';
import * as XLSX from 'xlsx';
import { getAdminOverview, deleteStudent } from '../services/api';
import {
  Download,
  Users,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Trash2
} from 'lucide-react';

export default function AdminDashboard() {
  const [userRecords, setUserRecords] = useState<any[]>([]);

  const fetchAdminOverview = async () => {
    try {
      const res = await getAdminOverview();
      const rawRecords =
        res?.students ||
        res?.data?.students ||
        res?.records ||
        res?.users ||
        res?.data?.records ||
        res?.data;
      if (Array.isArray(rawRecords)) {
        const mappedRecords = rawRecords.map((s: any) => {
          const xpVal = Number(s.xp_points ?? s.xp ?? 0);
          const sasScoreVal = s.sas_score !== null && s.sas_score !== undefined ? Number(s.sas_score) : null;
          const sasCategoryVal = s.sas_category || 'Belum Pretest';
          const sasDateVal = s.sas_date || null;
          const screenTimeVal = s.latest_screen_hours !== null && s.latest_screen_hours !== undefined ? Number(s.latest_screen_hours) : null;
          const avgWeeklyVal = s.avg_weekly_hours !== null && s.avg_weekly_hours !== undefined ? Number(s.avg_weekly_hours) : null;
          const totalWeeklyVal = s.total_weekly_hours !== null && s.total_weekly_hours !== undefined ? Number(s.total_weekly_hours) : null;

          const isOverLimit = screenTimeVal !== null && screenTimeVal > 2;
          const statusVal = screenTimeVal !== null ? (isOverLimit ? 'Over Limit' : 'Sehat / Normal') : 'Belum Ada Log';
          const scoreDisplay = sasScoreVal !== null ? `${sasScoreVal} (${sasCategoryVal})` : sasCategoryVal;
          const dateDisplay = sasDateVal ? String(sasDateVal).slice(0, 10) : '-';
          const hasLog = screenTimeVal !== null || avgWeeklyVal !== null || totalWeeklyVal !== null;
          const screenDisplay = hasLog
            ? `${avgWeeklyVal ?? screenTimeVal ?? 0} Jam/hari (${totalWeeklyVal ?? 0} Jam/mgg)`
            : '-';

          return {
            ...s,
            id: Number(s.id),
            name: s.name,
            email: s.email,
            xp: xpVal,
            xp_points: xpVal,
            sasScore: sasScoreVal,
            sas_score: sasScoreVal,
            sasCategory: sasCategoryVal,
            sas_category: sasCategoryVal,
            sasDate: sasDateVal,
            sas_date: sasDateVal,
            sasAnswers: s.sas_answers || null,
            sas_answers: s.sas_answers || null,
            screenTime: screenTimeVal,
            latest_screen_hours: screenTimeVal,
            avg_weekly_hours: avgWeeklyVal,
            date: dateDisplay,
            score: scoreDisplay,
            totalWeekly: screenDisplay,
            status: statusVal,
          };
        });
        setUserRecords(mappedRecords);
      }
    } catch (err) {
      console.error('Gagal memuat overview admin dari server:', err);
    }
  };

  useEffect(() => {
    fetchAdminOverview();
  }, []);

  const formatSasAnswers = (answers: unknown): string => {
    if (!answers) return '-';
    let parsed = answers;
    if (typeof answers === 'string') {
      try {
        parsed = JSON.parse(answers);
      } catch {
        return answers;
      }
    }
    if (Array.isArray(parsed)) {
      return parsed.map((val, i) => `Q${i + 1}:${val}`).join(', ');
    }
    if (typeof parsed === 'object' && parsed !== null) {
      return Object.entries(parsed)
        .map(([k, v]) => `${k}:${v}`)
        .join(', ');
    }
    return String(parsed);
  };

  const handleDeleteStudent = async (userId: number | string, userName?: string) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus data siswa "${userName || userId}"? Seluruh riwayat asesmen dan log siswa ini akan dihapus permanen.`)) {
      return;
    }
    try {
      const res = await deleteStudent(Number(userId));
      if (res?.status === 'success') {
        await fetchAdminOverview();
      } else {
        alert(res?.message || 'Gagal menghapus data siswa.');
      }
    } catch (err: any) {
      alert(err?.message || 'Gagal menghapus data siswa.');
    }
  };

  const handleDownloadExcel = () => {
    if (userRecords.length === 0) {
      alert('Belum ada data responden untuk diunduh.');
      return;
    }

    const headers = [
      'ID Pengguna',
      'Nama Pengguna',
      'Email',
      'XP',
      'Tanggal Pretest',
      'Periode Minggu',
      'Skor & Kategori SAS',
      'Rincian Jawaban SAS',
      'Total Screen Time',
      'Status Harian'
    ];

    const dataRows = userRecords.map((item: any) => [
      String(item.id ?? '-'),
      String(item.name ?? '-'),
      String(item.email || '-'),
      String(Number(item.xp_points ?? item.xp ?? 0)),
      String(item.date ?? '-'),
      String(item.weekKey || '-'),
      String(item.score ?? '-'),
      formatSasAnswers(item.sasAnswers ?? item.sas_answers),
      String(item.totalWeekly || '-'),
      String(item.status || 'Normal')
    ]);

    const worksheetData = [headers, ...dataRows];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    // Pastikan seluruh sel di kolom ID Pengguna (kolom 0) bertipe string (teks)
    for (let r = 1; r <= dataRows.length; r++) {
      const cellAddress = XLSX.utils.encode_cell({ r, c: 0 });
      if (worksheet[cellAddress]) {
        worksheet[cellAddress].t = 's';
      }
    }

    // Hitung lebar kolom otomatis (!cols) agar teks tidak terpotong
    const colWidths = headers.map((header, colIndex) => {
      let maxLength = header.length;
      dataRows.forEach((row) => {
        const cellValue = row[colIndex] ?? '';
        if (cellValue.length > maxLength) {
          maxLength = cellValue.length;
        }
      });
      return { wch: maxLength + 4 }; // Berikan padding ekstra agar nyaman dibaca
    });

    worksheet['!cols'] = colWidths;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan Digital Balance');

    const dateStr = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `Laporan_Digital_Balance_${dateStr}.xlsx`);
  };

  const isHighRiskStudent = (r: any) =>
    (r.sas_score !== null && r.sas_score !== undefined && Number(r.sas_score) >= 31) ||
    Boolean(r.sas_category?.toLowerCase().includes('risiko')) ||
    (r.latest_screen_hours !== null && r.latest_screen_hours !== undefined && Number(r.latest_screen_hours) > 2);

  const highRiskCount = userRecords.filter(isHighRiskStudent).length;
  const normalCount = userRecords.filter(
    (r: any) =>
      !isHighRiskStudent(r) &&
      Boolean(r.sas_category?.toLowerCase().includes('normal')) &&
      (r.latest_screen_hours === null || r.latest_screen_hours === undefined || Number(r.latest_screen_hours) <= 2)
  ).length;

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex font-sans text-slate-900">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-6 md:p-8 pb-24 md:pb-8 overflow-y-auto">
        <Header />

        {/* Banner Sapaan Administrator */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6 p-6 sm:p-8 bg-white border border-slate-100 rounded-3xl shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Panel Pengawasan Terpadu</span>
            </span>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Pusat Data Administrator</h1>
            <p className="text-xs text-slate-500 mt-1 max-w-xl">
              Panel pengawasan data pretest dan hasil asesmen pengguna yang terintegrasi secara real-time.
            </p>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleDownloadExcel}
            className="px-4 py-2.5 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export Laporan Excel (.xlsx)</span>
          </motion.button>
        </motion.div>

        {/* Grid Kartu Metrik Staggered Animation */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-8">
          {[
            { label: 'Total Responden Masuk', count: userRecords.length, sub: 'Akun terdaftar', icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
            { label: 'Risiko Tinggi / Over Limit', count: highRiskCount, sub: 'Perlu perhatian khusus', icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-50' },
            { label: 'Kategori Normal / Sehat', count: normalCount, sub: 'Kondisi seimbang', icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          ].map((metric, i) => {
            const Icon = metric.icon;
            return (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                whileHover={{ y: -4, scale: 1.015 }}
                className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] flex items-center justify-between"
              >
                <div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{metric.label}</span>
                  <h3 className={`text-3xl font-extrabold mt-1.5 ${metric.color}`}>
                    <AnimatedCounter value={metric.count} />
                  </h3>
                  <span className={`text-[11px] font-medium ${metric.color}`}>{metric.sub}</span>
                </div>
                <div className={`w-12 h-12 ${metric.bg} ${metric.color} rounded-2xl flex items-center justify-center`}>
                  <Icon className="w-6 h-6" />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Tabel Data Pretest dengan Fade-In Bertahap & Hover Highlight */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] space-y-4"
        >
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-bold text-slate-900 text-sm">Data Hasil Pretest & Asesmen Pengguna</h3>
            <p className="text-xs text-slate-500 mt-0.5">Disinkronkan otomatis dari pengerjaan pretest oleh para pengguna</p>
          </div>

          <div className="overflow-x-auto">
            {userRecords.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs font-semibold">
                Belum ada data responden atau user yang melakukan pretest/asesmen.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-100 uppercase text-[10px] font-bold bg-slate-50/70">
                    <th className="py-3 px-4 rounded-l-xl">No</th>
                    <th className="py-3 px-4">Nama Pengguna</th>
                    <th className="py-3 px-4">XP</th>
                    <th className="py-3 px-4">Tanggal Pretest</th>
                    <th className="py-3 px-4">Skor & Kategori</th>
                    <th className="py-3 px-4">Total Screen Time</th>
                    <th className="py-3 px-4">Status Harian</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4 rounded-r-xl text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {userRecords.map((user: any, idx: number) => {
                    const isHigh =
                      user.status?.includes('Over') ||
                      user.sasCategory?.toLowerCase().includes('tinggi') ||
                      user.sasCategory?.toLowerCase().includes('adiksi') ||
                      user.sasCategory?.toLowerCase().includes('berat');
                    const sasSummary = formatSasAnswers(user.sasAnswers ?? user.sas_answers);
                    return (
                      <motion.tr
                        key={user.id || idx}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: idx * 0.04 }}
                        whileHover={{ backgroundColor: 'rgba(248, 250, 252, 0.85)' }}
                        className="transition-colors"
                      >
                        <td className="py-3.5 px-4 text-slate-400">{idx + 1}</td>
                        <td className="py-3.5 px-4 font-bold text-slate-900">{user.name}</td>
                        <td className="py-3.5 px-4 font-bold text-amber-600">{Number(user.xp_points ?? user.xp ?? 0)} XP</td>
                        <td className="py-3.5 px-4 text-slate-500">{user.date}</td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isHigh
                              ? 'bg-rose-50 text-rose-600 border border-rose-200'
                              : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                          }`}>
                            {user.score}
                          </span>
                          {sasSummary !== '-' && (
                            <p className="text-[10px] text-slate-400 mt-1 max-w-[200px] truncate" title={sasSummary}>
                              SAS: {sasSummary}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-indigo-600 font-bold">{user.totalWeekly || '-'}</td>
                        <td className="py-3.5 px-4">
                          <span className={`font-semibold ${user.status?.includes('Over') ? 'text-rose-600' : 'text-emerald-600'}`}>
                            {user.status || 'Normal'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-500">{user.email || '-'}</td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteStudent(user.id, user.name)}
                            className="inline-flex items-center justify-center p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Hapus siswa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
