import { useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, AlertTriangle, ArrowRight } from 'lucide-react';

export default function PreTestResult() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Ambil data skor dari state navigasi (jika kosong, berikan default)
  const { score = 30, category = 'Normal / Seimbang' } = location.state || {};
  const isProblematic = category.includes('Tinggi') || category.includes('Bermasalah');

  const handleContinue = () => {
    if (isProblematic) {
      navigate('/education');
    } else {
      navigate('/dashboard');
    }
  };

  const percentage = Math.min(Math.round((score / 60) * 100), 100);
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center p-4 sm:p-6 font-sans text-slate-900">
      <div className="max-w-md w-full bg-white p-6 sm:p-8 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] text-center">
        <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center text-3xl ${
          isProblematic ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-indigo-600'
        }`}>
          {isProblematic ? <AlertTriangle className="w-7 h-7" /> : <Sparkles className="w-7 h-7" />}
        </div>

        <h1 className="text-xl font-bold text-slate-900 mb-1">Hasil Evaluasi Pre-Test</h1>
        <p className="text-xs text-slate-400 mb-6">Smartphone Addiction Scale (SAS-SV)</p>

        {/* Circular Ring Gauge Skor */}
        <div className="p-6 bg-slate-50/70 rounded-2xl border border-slate-100 mb-6 flex flex-col items-center">
          <div className="relative w-32 h-32 flex items-center justify-center mb-3">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 110 110">
              <circle
                cx="55"
                cy="55"
                r="45"
                stroke="#E2E8F0"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="55"
                cy="55"
                r="45"
                stroke={isProblematic ? '#F43F5E' : '#5B5CE6'}
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-extrabold text-slate-900 leading-none">{score}</span>
              <span className="text-[10px] text-slate-400 font-medium mt-0.5">dari 60 Poin</span>
            </div>
          </div>
          
          <div className={`inline-block px-3.5 py-1 rounded-full text-xs font-bold border ${
            isProblematic
              ? 'bg-rose-50 text-rose-600 border-rose-200'
              : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
          }`}>
            {category}
          </div>
        </div>

        <p className="text-xs text-slate-500 mb-6 leading-relaxed">
          {isProblematic 
            ? 'Skor Anda mengindikasikan kecenderungan penggunaan smartphone yang cukup tinggi. Mari pelajari materi kesadaran digital untuk mengembalikan ritme hidup yang seimbang.'
            : 'Pola penggunaan smartphone Anda berada dalam batas normal dan sehat. Mari terus pertahankan kebiasaan positif ini dalam keseharian.'}
        </p>

        <button 
          onClick={handleContinue}
          className="w-full py-3 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold rounded-xl text-sm transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2"
        >
          <span>{isProblematic ? 'Lanjut ke Materi Edukasi' : 'Masuk ke Dashboard'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
