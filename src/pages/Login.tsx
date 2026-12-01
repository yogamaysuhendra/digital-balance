import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { login, getCurrentRole, type UserRole } from '../services/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  Shield, 
  Sparkles, 
  ArrowRight, 
  AlertCircle, 
  Lock,
  Mail
} from 'lucide-react';
import AuthShowcase from '../components/AuthShowcase';

const springTransition = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 28,
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { duration: 0.35, ease: 'easeOut' as const }
  },
};

export default function Login() {
  const navigate = useNavigate();
  const currentRole = getCurrentRole();
  const [role, setRole] = useState<UserRole>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (currentRole) {
    return (
      <Navigate 
        to={currentRole === 'admin' ? '/admin-dashboard' : (localStorage.getItem('has_completed_pretest') === 'true' ? '/dashboard' : '/pre-test')} 
        replace 
      />
    );
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password, role);

      if (user.role === 'admin' || role === 'admin') {
        navigate('/admin-dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal. Silakan coba kembali.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-stretch bg-gradient-to-br from-slate-50 via-indigo-50/30 to-blue-50/40 text-slate-900 font-sans relative overflow-x-hidden">
      {/* Background Ambient Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-200/35 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 -right-40 w-96 h-96 bg-blue-200/30 rounded-full blur-[120px]" />
        <div className="absolute -bottom-20 left-1/3 w-80 h-80 bg-violet-200/25 rounded-full blur-[90px]" />
      </div>

      {/* Main Responsive Grid Layout (KIRI: Showcase Animasi | KANAN: Form Login) */}
      <div className="relative z-10 w-full min-h-screen grid grid-cols-1 lg:grid-cols-2">
        {/* ========================================================
            KOLOM KIRI: Continuous Live Product Showcase (Desktop)
           ======================================================== */}
        <div className="order-2 lg:order-1 h-full">
          <AuthShowcase role={role} />
        </div>

        {/* ========================================================
            KOLOM KANAN: Kartu Form Login / Autentikasi
            (Di HP/Mobile, order-1 agar form login tampil rapi di atas)
           ======================================================== */}
        <div className="order-1 lg:order-2 flex flex-col justify-between p-6 sm:p-10 lg:p-14 xl:p-16 max-w-xl mx-auto lg:mx-0 w-full min-h-screen">
          {/* Header Brand */}
          <div className="flex items-center gap-3.5 select-none">
            <div className="w-12 h-12 rounded-xl overflow-hidden shadow-sm shrink-0 bg-white flex items-center justify-center border border-slate-100">
              <img
                src="/logo.jpeg"
                alt="Digital Balance Logo"
                className="w-full h-full object-cover scale-[1.06]"
              />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Digital Balance
              </span>
              <span className="text-[10px] font-bold text-indigo-600 tracking-widest uppercase">
                HEALTH & WELLBEING
              </span>
            </div>
          </div>

          {/* Form Container with Staggered Reveal */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="my-auto py-8 w-full"
          >
            {/* Title & Description */}
            <motion.div variants={itemVariants} className="mb-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100/80 text-indigo-700 text-xs font-semibold mb-3">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>Modern Wellbeing Platform</span>
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Selamat Datang Kembali
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
                Pilih peran Anda untuk masuk dan memantau kesehatan digital.
              </p>
            </motion.div>

            {/* Role Switcher Pill dengan Snappy Spring Transition */}
            <motion.div 
              variants={itemVariants}
              className="grid grid-cols-2 gap-1.5 p-1.5 bg-slate-100/90 backdrop-blur-sm rounded-2xl mb-6 border border-slate-200/60"
              role="group" 
              aria-label="Jenis akun"
            >
              <button
                type="button"
                onClick={() => {
                  setRole('user');
                  setError('');
                }}
                className={`relative z-10 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors duration-150 cursor-pointer ${
                  role === 'user' ? 'text-indigo-600 font-bold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {role === 'user' && (
                  <motion.div
                    layoutId="role-switch-pill"
                    className="absolute inset-0 bg-white rounded-xl shadow-xs border border-slate-200/50 -z-10"
                    transition={springTransition}
                  />
                )}
                <User className="w-4 h-4" />
                <span>Siswa / Pengguna</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRole('admin');
                  setError('');
                }}
                className={`relative z-10 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors duration-150 cursor-pointer ${
                  role === 'admin' ? 'text-indigo-600 font-bold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {role === 'admin' && (
                  <motion.div
                    layoutId="role-switch-pill"
                    className="absolute inset-0 bg-white rounded-xl shadow-xs border border-slate-200/50 -z-10"
                    transition={springTransition}
                  />
                )}
                <Shield className="w-4 h-4" />
                <span>Guru / Admin</span>
              </button>
            </motion.div>

            {/* Error Message with Shake Feedback */}
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  key="error-box"
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1, x: [0, -6, 6, -4, 4, 0] }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.35 }}
                  className="mb-5 p-3.5 bg-rose-50 border border-rose-200/90 text-rose-700 text-xs sm:text-sm rounded-xl flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span className="font-medium leading-relaxed">{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form Fields */}
            <form onSubmit={handleLogin} className="space-y-4">
              <motion.div variants={itemVariants}>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Alamat Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#5B5CE6] focus:ring-4 focus:ring-[#5B5CE6]/15 transition-all shadow-2xs"
                    autoComplete="email"
                    required
                  />
                </div>
              </motion.div>

              <motion.div variants={itemVariants}>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Kata Sandi
                  </label>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    placeholder="Masukkan kata sandi akun"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#5B5CE6] focus:ring-4 focus:ring-[#5B5CE6]/15 transition-all shadow-2xs"
                    autoComplete="current-password"
                    required
                  />
                </div>
              </motion.div>

              {/* Shimmering Login Button */}
              <motion.div variants={itemVariants} className="pt-2">
                <motion.button
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.975 }}
                  transition={springTransition}
                  type="submit"
                  disabled={loading}
                  className="relative overflow-hidden w-full py-3 sm:py-3.5 bg-gradient-to-r from-[#5B5CE6] to-[#4F46E5] hover:from-[#4F46E5] hover:to-[#4338CA] text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2 group"
                >
                  {/* Shimmer Light Bar Effect */}
                  <motion.div
                    animate={{
                      x: ['-120%', '220%'],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 2.6,
                      ease: 'easeInOut',
                      repeatDelay: 0.8,
                    }}
                    className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-[-25deg] pointer-events-none"
                  />

                  <span className="relative z-10">{loading ? 'Memproses Masuk...' : 'Masuk ke Platform'}</span>
                  {!loading && <ArrowRight className="w-4 h-4 relative z-10 transition-transform group-hover:translate-x-1" />}
                </motion.button>
              </motion.div>
            </form>

            {/* Auth Mode Toggle Link (Login vs Register) */}
            {role === 'user' && (
              <motion.div variants={itemVariants} className="mt-8 pt-6 border-t border-slate-200/70 text-center">
                <p className="text-xs sm:text-sm text-slate-500">
                  Belum memiliki akun?{' '}
                  <Link 
                    to="/register" 
                    className="text-indigo-600 font-bold hover:text-indigo-700 hover:underline inline-flex items-center gap-1 transition-colors"
                  >
                    Daftar Akun Baru
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </p>
              </motion.div>
            )}
          </motion.div>

          {/* Footer Info */}
          <div className="pt-4 text-center lg:text-left text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/50">
            <span>© {new Date().getFullYear()} Digital Balance System</span>
            <span className="font-medium text-slate-500">Versi Pelajar & Sekolah Modern</span>
          </div>
        </div>
      </div>
    </div>
  );
}
