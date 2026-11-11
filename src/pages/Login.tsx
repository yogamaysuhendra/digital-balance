import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { login, getCurrentRole, type UserRole } from '../services/auth';

export default function Login() {
  const navigate = useNavigate();
  const currentRole = getCurrentRole();
  const [role, setRole] = useState<UserRole>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (currentRole) return <Navigate to={currentRole === 'admin' ? '/admin-dashboard' : (localStorage.getItem('has_completed_pretest') === 'true' ? '/dashboard' : '/pre-test')} replace />;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password, role);

      // Simpan nama user ke localStorage berdasarkan data user yang login atau ekstrak dari email
      if (role === 'admin') {
        localStorage.setItem('user_name', 'Administrator');
      } else {
        // Jika fungsi login mengembalikan objek user dengan properti name, gunakan itu. 
        // Jika berupa string/email, ambil bagian depannya atau gunakan email sebagai nama sapaan.
        const userName = (user as any)?.name || email.split('@')[0] || 'User';
        localStorage.setItem('user_name', userName);
      }

      if (role === 'admin') navigate('/admin-dashboard');
      else navigate(localStorage.getItem('has_completed_pretest') === 'true' ? '/dashboard' : '/pre-test');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal. Silakan coba kembali.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white font-sans">
      <div className="md:w-1/2 bg-[#0c2340] text-white p-10 md:p-12 flex flex-col justify-between items-center text-center relative overflow-hidden">
        <div className="flex items-center gap-2 font-bold text-lg"><span className="text-2xl">🌿</span> Digital Balance</div>
        <div className="my-auto max-w-md py-12">
          <h1 className="text-4xl font-extrabold mb-4 leading-snug">Gunakan Digital, Jangan Hanya Terhubung, Tapi Juga Seimbang.</h1>
          <div className="mt-8 bg-[#142f52] p-6 rounded-3xl border border-blue-900/50 shadow-lg text-left">
            <div className="text-3xl mb-2">📱</div><h3 className="font-bold text-blue-300 text-lg">Your Digital Life, Your Balance</h3>
            <p className="text-xs text-slate-300 mt-1">Bangun kebiasaan digital yang lebih sehat.</p>
          </div>
        </div>
        <p className="text-xs text-slate-400">Digital Balance — bangun kebiasaan digital yang lebih seimbang.</p>
      </div>

      <div className="md:w-1/2 p-6 md:p-16 flex items-center justify-center bg-white">
        <div className="w-full max-w-md">
          <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Selamat Datang!</h2>
          <p className="text-slate-500 mb-7 text-sm">Pilih jenis akun, lalu masuk ke Digital Balance.</p>

          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mb-6" role="group" aria-label="Jenis akun">
            <button type="button" onClick={() => {setRole('user');setError('');}} className={`py-3 rounded-lg text-sm font-bold transition ${role === 'user' ? 'bg-white text-[#0e2a47] shadow-sm' : 'text-slate-500'}`}>👤 User</button>
            <button type="button" onClick={() => {setRole('admin');setError('');}} className={`py-3 rounded-lg text-sm font-bold transition ${role === 'admin' ? 'bg-white text-[#0e2a47] shadow-sm' : 'text-slate-500'}`}>🛡️ Admin</button>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div><label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
              <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={role === 'admin' ? 'admin@digitalbalance.id' : 'nama@email.com'} className="w-full p-3.5 border border-slate-200 rounded-xl bg-slate-50 text-sm focus:outline-blue-700" required /></div>
            <div><label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Masukkan password" className="w-full p-3.5 border border-slate-200 rounded-xl bg-slate-50 text-sm focus:outline-blue-700" required /></div>
            {error && <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-xs">{error}</div>}
            <button type="submit" disabled={loading} className="w-full py-4 bg-[#0e2a47] hover:bg-blue-900 disabled:opacity-60 text-white font-bold rounded-xl shadow-md transition text-sm">{loading ? 'Memeriksa akun...' : `Masuk sebagai ${role === 'admin' ? 'Admin' : 'User'}`}</button>
          </form>

          {role === 'admin' ? (
            <div className="mt-5 p-4 rounded-xl bg-blue-50 border border-blue-100 text-xs text-slate-600"><p className="font-bold text-blue-900 mb-1">Akun Admin untuk uji coba lokal</p><p>Email: <b>admin@digitalbalance.id</b></p><p>Password: <b>Admin123!</b></p></div>
          ) : (
            <p className="text-center text-xs text-slate-500 mt-7">Belum memiliki akun? <Link to="/register" className="text-blue-700 font-bold hover:underline">Daftar sebagai User</Link></p>
          )}
          <p className="text-[10px] text-slate-400 text-center mt-6">Mode demo lokal: akun tersimpan pada browser/perangkat ini. Belum tersinkron antar perangkat.</p>
        </div>
      </div>
    </div>
  );
}