import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import { getWIBCurrentWeekKey } from '../utils/storage';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  AlertTriangle,
  X,
  BookOpen,
  Sparkles,
  ShieldAlert,
  Clock
} from 'lucide-react';
import { type EducationArticle, getWarningPopupArticle } from '../utils/educationSeed';
import { saveSasAssessment } from '../services/api';
import { getCurrentUser } from '../services/auth';

export default function PreTest() {
  const navigate = useNavigate();
  
  const [answers, setAnswers] = useState<Record<string, string>>({
    q1: '3', q2: '3', q3: '3', q4: '3', q5: '3',
    q6: '3', q7: '3', q8: '3', q9: '3', q10: '3',
  });

  const [showEducationModal, setShowEducationModal] = useState<boolean>(false);
  const [pendingScoreData, setPendingScoreData] = useState<{ score: number; category: string } | null>(null);
  const [warningArticle, setWarningArticle] = useState<EducationArticle | null>(null);

  const answeredCount = Object.values(answers).filter(v => v !== '').length;
  const progressPercent = Math.round((answeredCount / 10) * 100);

  const handleChange = (q: string, val: string) => {
    setAnswers({ ...answers, [q]: val });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const totalScore = Object.values(answers).reduce((acc, curr) => acc + Number(curr), 0);
    const isProblematic = totalScore > 31;
    const category = isProblematic ? `${totalScore} Poin (Risiko Tinggi)` : `${totalScore} Poin (Normal)`;
    const statusText = isProblematic ? 'Over Limit (> 2 Jam)' : 'Sehat (Normal)';

    const currentUser = getCurrentUser();
    if (currentUser?.id) {
      try {
        await saveSasAssessment(currentUser.id, totalScore, category, answers);
      } catch (err) {
        console.error('Gagal menyimpan hasil SAS-SV ke server:', err);
      }
    }

    const currentUserName = localStorage.getItem('user_name') || 'User';
    const userEmail = localStorage.getItem('user_email') || '';

    const newRecord = {
      id: Date.now(),
      name: currentUserName,
      date: new Date().toISOString().slice(0, 10),
      weekKey: getWIBCurrentWeekKey(),
      score: category,
      totalWeekly: isProblematic ? '4 jam' : '2 jam',
      status: statusText,
      email: userEmail,
      answers,
    };

    const existingReports = JSON.parse(localStorage.getItem('all_user_assessments') || '[]');
    const filtered = existingReports.filter((r: any) => r.name.toLowerCase() !== currentUserName.toLowerCase());
    filtered.unshift(newRecord);
    
    localStorage.setItem('all_user_assessments', JSON.stringify(filtered));
    localStorage.setItem('has_completed_pretest', 'true');

    if (isProblematic) {
      setPendingScoreData({ score: totalScore, category });
      const selectedArticle = getWarningPopupArticle();
      setWarningArticle(selectedArticle);
      setShowEducationModal(true);
    } else {
      navigate('/pre-test-result', { state: { score: totalScore, category } });
    }
  };

  const handleCloseEducationModal = () => {
    setShowEducationModal(false);
    if (pendingScoreData) {
      navigate('/pre-test-result', { state: pendingScoreData });
    } else {
      navigate('/dashboard');
    }
  };

  const questions = [
    { id: 'q1', label: '1. Mengalami kesulitan berkonsentrasi di kelas, bekerja, atau saat beraktivitas karena smartphone.' },
    { id: 'q2', label: '2. Merasa gelisah atau cemas ketika tidak memegang atau menggunakan smartphone.' },
    { id: 'q3', label: '3. Menggunakan smartphone lebih lama dari waktu yang saya rencanakan sebelumnya.' },
    { id: 'q4', label: '4. Orang-orang di sekitar saya sering mengeluhkan durasi penggunaan smartphone saya.' },
    { id: 'q5', label: '5. Merasa lelah fisik atau kurang tidur akibat terlalu malam bermain smartphone.' },
    { id: 'q6', label: '6. Sering memeriksa smartphone secara beruntun dalam waktu singkat tanpa tujuan yang jelas.' },
    { id: 'q7', label: '7. Mengabaikan tugas atau kewajiban penting demi menggunakan smartphone.' },
    { id: 'q8', label: '8. Merasa marah atau terganggu jika ada yang menghentikan saat saya sedang menggunakan smartphone.' },
    { id: 'q9', label: '9. Mencoba mengurangi waktu penggunaan smartphone namun gagal terus-menerus.' },
    { id: 'q10', label: '10. Penggunaan smartphone berdampak negatif pada kesehatan fisik atau interaksi sosial saya.' },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center p-4 sm:p-6 font-sans text-slate-900 relative">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-2xl w-full bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-[0_4px_25px_-2px_rgba(15,23,42,0.06)]"
      >
        <div className="mb-6 text-center">
          <div className="inline-block mb-3">
            <BrandLogo size="md" showText={false} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Kuesioner Pre-Test SAS-SV</h1>
          <p className="text-xs text-slate-500 mt-1 max-w-lg mx-auto">
            Smartphone Addiction Scale - Short Version (10 Butir). Jawablah secara jujur sesuai pengalamanmu dalam 7 hari terakhir menggunakan skala 1 (Sangat Tidak Setuju) hingga 6 (Sangat Setuju).
          </p>

          {/* Progress Bar Pengisian Kuesioner */}
          <div className="mt-4 max-w-md mx-auto">
            <div className="flex justify-between items-center text-[11px] font-semibold text-slate-500 mb-1">
              <span>Progres Pengisian</span>
              <span className="text-indigo-600 font-bold">{progressPercent}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full"
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {questions.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className="p-4 sm:p-5 bg-slate-50/70 rounded-2xl border border-slate-100 hover:border-indigo-100 transition-colors"
            >
              <label className="block text-xs font-semibold text-slate-800 mb-3 leading-relaxed">
                {item.label}
              </label>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-xs font-medium">
                {[
                  { val: '1', text: 'Sangat Tidak Setuju' },
                  { val: '2', text: 'Tidak Setuju' },
                  { val: '3', text: 'Agak Tidak Setuju' },
                  { val: '4', text: 'Agak Setuju' },
                  { val: '5', text: 'Setuju' },
                  { val: '6', text: 'Sangat Setuju' },
                ].map((opt) => {
                  const isChecked = answers[item.id] === opt.val;
                  return (
                    <motion.label
                      key={opt.val}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.94 }}
                      className={`flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl border cursor-pointer transition-all text-center ${
                        isChecked
                          ? 'bg-indigo-50 border-[#5B5CE6] text-indigo-700 shadow-xs font-semibold ring-1 ring-[#5B5CE6]/30'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name={item.id}
                        value={opt.val}
                        checked={isChecked}
                        onChange={(e) => handleChange(item.id, e.target.value)}
                        required
                        className="accent-[#5B5CE6]"
                      />
                      <span className="text-[10px] leading-tight">{opt.text}</span>
                    </motion.label>
                  );
                })}
              </div>
            </motion.div>
          ))}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="w-full py-3 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold rounded-xl text-sm shadow-xs transition-all cursor-pointer mt-4 flex items-center justify-center gap-2"
          >
            <span>Kirim Jawaban & Evaluasi Hasil Pre-Test</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </form>
      </motion.div>

      {/* POP-UP EDUKASI FULL-SCREEN DENGAN ANIMASI INTERSTITIAL SPRING OVERLAY */}
      <AnimatePresence>
        {showEducationModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 350, damping: 28 }}
              className="bg-white max-w-2xl w-full rounded-3xl shadow-2xl border border-slate-100 overflow-hidden relative my-auto"
            >
              {/* Header / Banner Interstitial */}
              <div className="bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 p-6 sm:p-8 text-white relative">
                <motion.button
                  whileHover={{ scale: 1.15, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleCloseEducationModal}
                  className="absolute top-5 right-5 w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition-colors cursor-pointer"
                  title="Tutup & Lewati"
                >
                  <X className="w-4 h-4" />
                </motion.button>

                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-100 mb-2">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Peringatan Kesehatan Digital (SAS-SV)</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  Skor Anda Terindikasi Kecenderungan Adiksi Gadget
                </h2>
                <p className="text-xs text-rose-100 mt-1 max-w-xl leading-relaxed">
                  Hasil evaluasi skor kuesioner Anda adalah <strong>{pendingScoreData?.score} poin</strong> (melebihi batas aman). Luangkan waktu sejenak untuk memahami dampak serta panduan penting berikut sebelum melanjutkan.
                </p>
              </div>

              {/* Konten Ringkasan Edukasi */}
              <div className="p-6 sm:p-8 space-y-5 max-h-[60vh] overflow-y-auto">
                {warningArticle ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold px-2.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-full uppercase">
                          {warningArticle.category}
                        </span>
                        {warningArticle.isWarningPopup && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full">
                            <Sparkles className="w-2.5 h-2.5" />
                            <span>Peringatan Utama</span>
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                        <Clock className="w-3 h-3" />
                        <span>{warningArticle.duration}</span>
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-lg leading-snug">
                      {warningArticle.title}
                    </h3>

                    <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs text-slate-700 leading-relaxed whitespace-pre-line space-y-2">
                      {warningArticle.content}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-rose-950 text-sm mb-1">
                          Peringatan Kecanduan Layar
                        </h4>
                        <p className="text-xs text-rose-800 leading-relaxed">
                          Durasi penggunaan HP Anda melewati batas aman. Kurangi screen time untuk menjaga kesehatan dan fokus belajar.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-rose-600 font-bold text-xs uppercase tracking-wide">
                        <AlertTriangle className="w-4 h-4" />
                        <span>Dampak Nyata Screen Time Berlebih:</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <motion.div whileHover={{ y: -2 }} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                          <span className="font-bold text-slate-900 block">Penurunan Kualitas Tidur</span>
                          <p className="text-slate-600 leading-relaxed">
                            Paparan cahaya biru (blue light) sebelum tidur menekan produksi hormon melatonin, memicu insomnia dan rasa lelah di pagi hari.
                          </p>
                        </motion.div>
                        <motion.div whileHover={{ y: -2 }} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                          <span className="font-bold text-slate-900 block">Kecemasan & Penurunan Fokus</span>
                          <p className="text-slate-600 leading-relaxed">
                            Interupsi konstan memecah konsentrasi dan menurunkan efektivitas memori jangka panjang saat belajar.
                          </p>
                        </motion.div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Aksi Interstitial */}
              <div className="p-5 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                <a
                  href="/education"
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1.5"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Buka Materi Edukasi Lengkap</span>
                </a>

                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleCloseEducationModal}
                  className="w-full sm:w-auto px-6 py-2.5 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Mengerti & Lanjutkan</span>
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
