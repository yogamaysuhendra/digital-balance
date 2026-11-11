import { useNavigate, useLocation } from 'react-router-dom';

export default function PreTestResult() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Ambil data skor dari state navigasi (jika kosong, berikan default)
  const { score = 30, category = 'Normal / Seimbang' } = location.state || {};
  const isProblematic = category.includes('Bermasalah');

  const handleContinue = () => {
    if (isProblematic) {
      navigate('/education'); // Dialihkan ke edukasi jika berpotensi bermasalah
    } else {
      navigate('/dashboard'); // Langsung ke dashboard jika normal
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7fe] flex items-center justify-center p-6 font-sans text-slate-800">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center text-3xl bg-blue-50">
          {isProblematic ? '⚠️' : '✨'}
        </div>

        <h2 className="text-xl font-bold text-slate-900 mb-1">Hasil Evaluasi Pre-Test</h2>
        <p className="text-xs text-slate-400 mb-6">Skala Kecanduan Smartphone (SUS-SV)</p>

        <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 mb-6">
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider block mb-1">Total Skor Anda</span>
          <div className="text-4xl font-extrabold text-[#0e2a47] mb-2">{score} <span className="text-sm font-normal text-slate-400">/ 60 Poin</span></div>
          
          <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
            isProblematic ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
          }`}>
            {category}
          </div>
        </div>

        <p className="text-xs text-slate-500 mb-6 leading-relaxed">
          {isProblematic 
            ? 'Skor Anda mengindikasikan kecenderungan penggunaan smartphone yang cukup tinggi. Mari pelajari materi kesadaran digital untuk mengembalikan keseimbangan.'
            : 'Hebat! Pola penggunaan smartphone Anda berada dalam batas normal dan seimbang. Mari terus pertahankan kebiasaan sehat ini.'}
        </p>

        <button 
          onClick={handleContinue}
          className="w-full py-4 bg-[#0e2a47] hover:bg-blue-900 text-white font-bold rounded-2xl text-xs transition shadow-md"
        >
          {isProblematic ? 'Lanjut ke Materi Edukasi →' : 'Masuk ke Dashboard →'}
        </button>
      </div>
    </div>
  );
}