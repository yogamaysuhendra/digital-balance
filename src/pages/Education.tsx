import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  Clock,
  ArrowRight,
  X,
  Sparkles,
  AlertTriangle,
  BellRing
} from 'lucide-react';
import {
  type EducationArticle,
  getStoredArticles
} from '../utils/educationSeed';
import { createEducation, deleteEducation } from '../services/api';

export default function Education() {
  const role = localStorage.getItem('user_role') || 'user';
  const [articles, setArticles] = useState<EducationArticle[]>([]);
  
  // State Form Admin
  const [editId, setEditId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Kesehatan Mental');
  const [duration, setDuration] = useState('5 min baca');
  const [content, setContent] = useState('');
  const [isWarningPopup, setIsWarningPopup] = useState(false);

  // State untuk Modal Detail Artikel
  const [selectedArticle, setSelectedArticle] = useState<EducationArticle | null>(null);

  useEffect(() => {
    const loadArticles = () => {
      const data = getStoredArticles();
      setArticles(data);
    };
    loadArticles();
    window.addEventListener('storage', loadArticles);
    window.addEventListener('digital-balance-education-updated', loadArticles);
    return () => {
      window.removeEventListener('storage', loadArticles);
      window.removeEventListener('digital-balance-education-updated', loadArticles);
    };
  }, []);

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    try {
      await createEducation({
        ...(editId !== null ? { id: editId } : {}),
        title,
        category,
        duration,
        content,
        is_warning_popup: isWarningPopup,
      });
    } catch (err) {
      console.error('Gagal menyimpan konten edukasi ke server:', err);
    }

    let updated: EducationArticle[] = [];
    if (editId !== null) {
      updated = articles.map(art => 
        art.id === editId ? { ...art, title, category, duration, content, isWarningPopup } : art
      );
      setEditId(null);
    } else {
      const newArticle: EducationArticle = {
        id: Date.now(),
        title,
        category,
        duration,
        content,
        isWarningPopup,
        createdAt: Date.now()
      };
      updated = [newArticle, ...articles];
    }

    setArticles(updated);
    localStorage.setItem('custom_education_articles', JSON.stringify(updated));
    window.dispatchEvent(new Event('digital-balance-education-updated'));
    
    setTitle('');
    setContent('');
    setCategory('Kesehatan Mental');
    setDuration('5 min baca');
    setIsWarningPopup(false);
  };

  const handleStartEdit = (item: EducationArticle, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setDuration(item.duration);
    setContent(item.content);
    setIsWarningPopup(!!item.isWarningPopup);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setTitle('');
    setContent('');
    setCategory('Kesehatan Mental');
    setDuration('5 min baca');
    setIsWarningPopup(false);
  };

  const handleDeleteArticle = async (id: number) => {
    try {
      await deleteEducation(id);
    } catch (err) {
      console.error('Gagal menghapus konten edukasi di server:', err);
    }
    const updated = articles.filter(a => a.id !== id);
    setArticles(updated);
    localStorage.setItem('custom_education_articles', JSON.stringify(updated));
    window.dispatchEvent(new Event('digital-balance-education-updated'));
    if (editId === id) {
      handleCancelEdit();
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex font-sans text-slate-900">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-6 md:p-8 pb-24 md:pb-8 overflow-y-auto">
        <Header />

        <div className="mb-6 flex justify-between items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full mb-2">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Literasi & Kesadaran Diri</span>
            </span>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {role === 'admin' ? 'Kelola Edukasi & Artikel' : 'Pusat Edukasi Digital'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {role === 'admin'
                ? 'Tambah dan sunting modul literasi kesehatan digital untuk para pengguna.'
                : 'Tingkatkan pemahamanmu tentang dampak teknologi dan strategi hidup seimbang.'}
            </p>
          </div>
        </div>

        {/* Form Tambah / Edit Artikel Khusus Admin */}
        {role === 'admin' && (
          <motion.form
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSaveArticle}
            className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] mb-8 space-y-4"
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                {editId !== null ? <Pencil className="w-4 h-4 text-indigo-600" /> : <Plus className="w-4 h-4 text-indigo-600" />}
                <h3 className="font-bold text-slate-900 text-sm">
                  {editId !== null ? 'Sunting Artikel' : 'Tambah Artikel Baru'}
                </h3>
              </div>
              {editId !== null && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-700 underline cursor-pointer"
                >
                  Batal Sunting
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Judul Artikel"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-[#5B5CE6] text-slate-900"
                required
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none text-slate-800 cursor-pointer"
              >
                <option value="Kesehatan Mental">Kesehatan Mental</option>
                <option value="Produktifitas">Produktifitas</option>
                <option value="Pola Tidur">Pola Tidur</option>
              </select>
              <input
                type="text"
                placeholder="Durasi (contoh: 5 min baca)"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-[#5B5CE6] text-slate-900"
              />
            </div>
            <textarea
              placeholder="Isi / Konten Lengkap Artikel..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-[#5B5CE6] text-slate-900"
              required
            ></textarea>

            {/* Checkbox / Toggle Peringatan Kecanduan (Popup Iklan) */}
            <div className="p-3 bg-rose-50/60 border border-rose-100 rounded-xl flex items-center justify-between">
              <label htmlFor="toggle-warning-popup" className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  id="toggle-warning-popup"
                  checked={isWarningPopup}
                  onChange={(e) => setIsWarningPopup(e.target.checked)}
                  className="w-4 h-4 accent-rose-600 rounded cursor-pointer"
                />
                <div>
                  <span className="text-xs font-bold text-rose-950 flex items-center gap-1.5">
                    <BellRing className="w-3.5 h-3.5 text-rose-600" />
                    Tampilkan sebagai Peringatan Kecanduan (Popup Iklan)
                  </span>
                  <p className="text-[11px] text-rose-700 leading-tight">
                    Jika dicentang, artikel ini akan diprioritaskan muncul di modal popup peringatan saat user terdeteksi over-limit / berisiko.
                  </p>
                </div>
              </label>
            </div>
            
            <div className="flex gap-2.5">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                type="submit"
                className="px-5 py-2.5 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
              >
                {editId !== null ? 'Simpan Perubahan' : 'Publikasikan Artikel'}
              </motion.button>
              {editId !== null && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-5 py-2.5 bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Batal
                </button>
              )}
            </div>
          </motion.form>
        )}

        {/* Daftar Kartu Artikel dengan Staggered Fade-Up Entrance & Hover Lift */}
        {articles.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl text-center border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)]">
            <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <p className="text-xs text-slate-500 font-semibold">Belum ada modul edukasi yang dipublikasikan.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {articles.map((item, idx) => (
              <motion.div 
                key={item.id} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.08, ease: 'easeOut' }}
                whileHover={{ y: -6, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedArticle(item)}
                className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)] flex flex-col justify-between cursor-pointer hover:border-indigo-200 hover:shadow-lg transition-all group relative overflow-hidden"
              >
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full uppercase">
                        {item.category}
                      </span>
                      {role === 'admin' && item.isWarningPopup && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 bg-rose-100 text-rose-700 border border-rose-200 rounded-full">
                          <AlertTriangle className="w-2.5 h-2.5" />
                          <span>Popup Peringatan</span>
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                      <Clock className="w-3 h-3" />
                      <span>{item.duration}</span>
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base mb-2 leading-snug group-hover:text-indigo-600 transition-colors">
                    {item.title}
                  </h3>
                  <div className="flex items-center justify-between mt-4 pt-2">
                    <p className="text-xs text-indigo-600 font-semibold flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                      <span>Baca Artikel</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </p>
                    <motion.div
                      whileHover={{ rotate: 15 }}
                      className="w-8 h-8 rounded-lg bg-indigo-50/70 text-indigo-600 flex items-center justify-center"
                    >
                      <Sparkles className="w-4 h-4 text-indigo-500" />
                    </motion.div>
                  </div>
                </div>

                {role === 'admin' && (
                  <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={(e) => handleStartEdit(item, e)}
                      className="flex-1 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Sunting</span>
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteArticle(item.id);
                      }}
                      className="flex-1 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Hapus</span>
                    </motion.button>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {/* Modal Baca Artikel Lengkap dengan AnimatePresence & Spring Expansion */}
        <AnimatePresence>
          {selectedArticle && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setSelectedArticle(null)}
            >
              <motion.div
                initial={{ scale: 0.88, opacity: 0, y: 25 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 15 }}
                transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white max-w-lg w-full p-6 sm:p-8 rounded-3xl shadow-2xl border border-slate-100 space-y-4 max-h-[85vh] overflow-y-auto"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full uppercase">
                      {selectedArticle.category}
                    </span>
                    <h2 className="text-xl font-bold text-slate-900 mt-2">{selectedArticle.title}</h2>
                    <span className="text-[11px] text-slate-400 mt-0.5 block">{selectedArticle.duration}</span>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.15, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setSelectedArticle(null)}
                    className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </motion.button>
                </div>

                <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                  {selectedArticle.content}
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setSelectedArticle(null)}
                    className="px-5 py-2.5 bg-[#5B5CE6] hover:bg-[#4F46E5] text-white font-semibold text-xs rounded-xl shadow-xs transition cursor-pointer"
                  >
                    Selesai Membaca
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
