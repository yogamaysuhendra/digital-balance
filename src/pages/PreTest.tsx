import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function PreTest() {
  const navigate = useNavigate();
  
  const [answers, setAnswers] = useState<Record<string, string>>({
    q1: '3', q2: '3', q3: '3', q4: '3', q5: '3',
    q6: '3', q7: '3', q8: '3', q9: '3', q10: '3',
  });

  const handleChange = (q: string, val: string) => {
    setAnswers({ ...answers, [q]: val });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Hitung total skor dari 10 pertanyaan (rentang 10 - 60)
    const totalScore = Object.values(answers).reduce((acc, curr) => acc + Number(curr), 0);
    const isProblematic = totalScore > 35;
    const category = isProblematic ? `${totalScore} Poin (Risiko Tinggi)` : `${totalScore} Poin (Normal)`;
    const statusText = isProblematic ? 'Over Limit (> 2 Jam)' : 'Sehat (Normal)';

    // Ambil nama user yang sedang aktif (misal: 'nay')
    const currentUserName = localStorage.getItem('user_name') || 'nay';
    const userPhone = localStorage.getItem('user_phone') || '08123456789';

    // Format data agar langsung terbaca oleh Admin Dashboard
    const newRecord = {
      id: Date.now(),
      name: currentUserName,
      date: new Date().toISOString().slice(0, 10),
      score: category,
      totalWeekly: '5 jam 30 min',
      status: statusText,
      phone: userPhone,
      answers,
    };

    // SIMPAN KE KUNCI 'all_user_assessments' AGAR OTOMATIS MASUK KE ADMIN DASHBOARD
    const existingReports = JSON.parse(localStorage.getItem('all_user_assessments') || '[]');
    
    // Hapus data lama user yang sama agar tidak duplikat, lalu masukkan yang terbaru di atas
    const filtered = existingReports.filter((r: any) => r.name.toLowerCase() !== currentUserName.toLowerCase());
    filtered.unshift(newRecord);
    
    localStorage.setItem('all_user_assessments', JSON.stringify(filtered));
    localStorage.setItem('has_completed_pretest', 'true');

    // Arahkan ke halaman hasil pre-test
    navigate('/pre-test-result', { state: { score: totalScore, category } });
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
    <div className="min-h-screen bg-[#f4f7fe] flex items-center justify-center p-6 font-sans text-slate-800">
      <div className="max-w-2xl w-full bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
        <div className="mb-6 text-center">
          <span className="text-3xl">📋</span>
          <h2 className="text-2xl font-bold text-slate-900 mt-2">Pre-Test SAS-SV</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-lg mx-auto">
            Smartphone Addiction Scale - Short Version (10 Pertanyaan). Silakan isi dengan jujur sesuai kondisi Anda dalam seminggu terakhir.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {questions.map((item) => (
            <div key={item.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <label className="block text-xs font-bold text-slate-800 mb-3 leading-relaxed">
                {item.label}
              </label>
              
              <div className="grid grid-cols-2 md:grid-cols-6 gap-2 text-xs font-semibold text-slate-600">
                {[
                  { val: '1', text: 'Sangat Tidak Setuju' },
                  { val: '2', text: 'Tidak Setuju' },
                  { val: '3', text: 'Agak Tidak Setuju' },
                  { val: '4', text: 'Agak Setuju' },
                  { val: '5', text: 'Setuju' },
                  { val: '6', text: 'Sangat Setuju' },
                ].map((opt) => (
                  <label key={opt.val} className="flex flex-col items-center gap-1 p-2 bg-white rounded-xl border border-slate-200 cursor-pointer hover:border-blue-500 transition text-center">
                    <input
                      type="radio"
                      name={item.id}
                      value={opt.val}
                      checked={answers[item.id] === opt.val}
                      onChange={(e) => handleChange(item.id, e.target.value)}
                      required
                      className="accent-[#0e2a47]"
                    />
                    <span className="text-[10px] text-slate-500 leading-tight">{opt.text}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}

          <button
            type="submit"
            className="w-full py-4 bg-[#0e2a47] text-white font-bold rounded-2xl text-sm shadow-md hover:bg-blue-900 transition cursor-pointer"
          >
            Kirim Jawaban & Evaluasi Hasil →
          </button>
        </form>
      </div>
    </div>
  );
}