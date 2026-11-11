import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser, login } from '../services/auth';

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) { setError('Password minimal 8 karakter.'); return; }
    if (password !== confirmPassword) { setError('Konfirmasi password belum sama.'); return; }
    setLoading(true);
    try {
      await registerUser(name, email, password);
      await login(email, password, 'user');

      // Simpan nama yang diinput user ke localStorage agar langsung terbaca di Header & Dashboard
      localStorage.setItem('user_name', name);
      localStorage.setItem('user_role', 'user');

      navigate('/pre-test');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pendaftaran gagal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans p-4">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 max-w-md w-full">
        <div className="text-center mb-6"><span className="text-3xl">🌿</span><h2 className="text-2xl font-bold text-slate-900 mt-2">Daftar Akun User</h2><p className="text-slate-500 text-xs mt-1">Buat akun untuk mulai menggunakan Digital Balance.</p></div>
        <form onSubmit={handleRegister} className="space-y-4">
          <div><label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap</label><input type="text" placeholder="Nama lengkap" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3 border rounded-xl text-sm bg-slate-50 outline-none" autoComplete="name" required /></div>
          <div><label className="block text-xs font-bold text-slate-700 mb-1">Email</label><input type="email" placeholder="nama@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 border rounded-xl text-sm bg-slate-50 outline-none" autoComplete="email" required /></div>
          <div><label className="block text-xs font-bold text-slate-700 mb-1">Password</label><input type="password" placeholder="Minimal 8 karakter" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 border rounded-xl text-sm bg-slate-50 outline-none" autoComplete="new-password" required minLength={8} /></div>
          <div><label className="block text-xs font-bold text-slate-700 mb-1">Konfirmasi Password</label><input type="password" placeholder="Ulangi password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full p-3 border rounded-xl text-sm bg-slate-50 outline-none" autoComplete="new-password" required minLength={8} /></div>
          {error && <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-xs">{error}</div>}
          <button type="submit" disabled={loading} className="w-full py-3.5 bg-[#0e2a47] text-white font-bold rounded-xl text-sm mt-2 disabled:opacity-60">{loading ? 'Membuat akun...' : 'Daftar & Lanjutkan'}</button>
        </form>
        <p className="text-center text-xs text-slate-500 mt-6">Sudah punya akun? <Link to="/login" className="text-blue-700 font-bold">Masuk</Link></p>
      </div>
    </div>
  );
}