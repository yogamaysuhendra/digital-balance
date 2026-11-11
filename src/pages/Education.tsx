import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

interface Article {
  id: number;
  title: string;
  category: string;
  duration: string;
  content: string;
}

export default function Education() {
  const role = localStorage.getItem('user_role') || 'user';
  const [articles, setArticles] = useState<Article[]>([]);
  
  // State Form Admin (Ditambah tracking ID untuk mode Edit)
  const [editId, setEditId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Kesehatan Mental');
  const [duration, setDuration] = useState('5 min baca');
  const [content, setContent] = useState('');

  // State untuk Modal Detail Artikel
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  useEffect(() => {
    const loadArticles = () => {
      try {
        const saved = localStorage.getItem('custom_education_articles');
        const parsed = saved ? JSON.parse(saved) : [];
        setArticles(Array.isArray(parsed) ? parsed : []);
        if (!saved) localStorage.setItem('custom_education_articles', JSON.stringify([]));
      } catch {
        setArticles([]);
      }
    };
    loadArticles();
    // Sinkronisasi otomatis jika Admin mengubah konten dari tab browser lain.
    window.addEventListener('storage', loadArticles);
    return () => window.removeEventListener('storage', loadArticles);
  }, []);

  const handleSaveArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    let updated = [];
    if (editId !== null) {
      // Logika Edit Artikel yang sudah ada
      updated = articles.map(art => 
        art.id === editId ? { ...art, title, category, duration, content } : art
      );
      setEditId(null);
    } else {
      // Logika Tambah Artikel Baru
      const newArticle: Article = {
        id: Date.now(),
        title,
        category,
        duration,
        content
      };
      updated = [newArticle, ...articles];
    }

    setArticles(updated);
    localStorage.setItem('custom_education_articles', JSON.stringify(updated));
    window.dispatchEvent(new Event('digital-balance-education-updated'));
    
    // Reset Form Input
    setTitle('');
    setContent('');
    setCategory('Kesehatan Mental');
    setDuration('5 min baca');
  };

  const handleStartEdit = (item: Article, e: React.MouseEvent) => {
    e.stopPropagation(); // Mencegah modal terbuka saat tombol edit diklik
    setEditId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setDuration(item.duration);
    setContent(item.content);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setTitle('');
    setContent('');
    setCategory('Kesehatan Mental');
    setDuration('5 min baca');
  };

  const handleDeleteArticle = (id: number) => {
    const updated = articles.filter(a => a.id !== id);
    setArticles(updated);
    localStorage.setItem('custom_education_articles', JSON.stringify(updated));
    window.dispatchEvent(new Event('digital-balance-education-updated'));
    if (editId === id) {
      handleCancelEdit();
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7fe] flex font-sans text-slate-800">
      <Sidebar />
      <main className="flex-1 p-8 overflow-y-auto">
        <Header />

        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {role === 'admin' ? '🛠️ Kelola Edukasi & Artikel' : '📚 Pusat Edukasi Digital'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {role === 'admin'
                ? 'Tambah dan kelola konten artikel edukasi secara manual untuk pengguna.'
                : 'Tingkatkan kesadaran penggunaan teknologi dengan panduan praktis.'}
            </p>
          </div>
        </div>

        {/* Form Tambah / Edit Artikel Khusus Admin */}
        {role === 'admin' && (
          <form onSubmit={handleSaveArticle} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm mb-8 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-900 text-sm">
                {editId !== null ? '✏️ Edit Artikel' : '➕ Tambah Artikel Baru'}
              </h3>
              {editId !== null && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="text-[10px] font-bold text-slate-400 hover:text-slate-600 underline cursor-pointer"
                >
                  Batal Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Judul Artikel"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-blue-600"
                required
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none"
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
                className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none"
              />
            </div>
            <textarea
              placeholder="Isi / Konten Lengkap Artikel..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-blue-600"
              required
            ></textarea>
            
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-6 py-3 bg-[#0e2a47] text-white font-bold text-xs rounded-xl shadow-md hover:bg-blue-900 transition cursor-pointer"
              >
                {editId !== null ? 'Simpan Perubahan' : 'Publikasikan Artikel'}
              </button>
              {editId !== null && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-6 py-3 bg-slate-100 text-slate-600 font-bold text-xs rounded-xl hover:bg-slate-200 transition cursor-pointer"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        )}

        {/* Daftar Kartu Artikel */}
        {articles.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl text-center border border-slate-100">
            <span className="text-4xl">📚</span>
            <p className="text-xs text-slate-400 font-bold mt-2">Belum ada artikel edukasi yang ditambahkan oleh Admin.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {articles.map((item) => (
              <div 
                key={item.id} 
                onClick={() => setSelectedArticle(item)}
                className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between cursor-pointer hover:border-blue-200 hover:shadow-md transition"
              >
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-extrabold px-3 py-1 bg-blue-50 text-blue-700 rounded-full uppercase">
                      {item.category}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">{item.duration}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm mb-2 leading-snug">{item.title}</h3>
                  <p className="text-xs text-blue-600 font-semibold mt-4 flex items-center gap-1">
                    📖 Klik untuk baca artikel →
                  </p>
                </div>

                {role === 'admin' && (
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={(e) => handleStartEdit(item, e)}
                      className="flex-1 py-2 bg-amber-50 text-amber-700 font-bold text-xs rounded-xl hover:bg-amber-100 transition cursor-pointer"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteArticle(item.id);
                      }}
                      className="flex-1 py-2 bg-red-50 text-red-600 font-bold text-xs rounded-xl hover:bg-red-100 transition cursor-pointer"
                    >
                      🗑️ Hapus
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* MODAL POP-UP TENGAH LAYAR UNTUK MEMBACA ARTIKEL */}
        {selectedArticle && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white max-w-lg w-full p-8 rounded-3xl shadow-xl border border-slate-100 space-y-4 animate-in fade-in zoom-in duration-200">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-extrabold px-3 py-1 bg-blue-50 text-blue-700 rounded-full uppercase">
                  {selectedArticle.category}
                </span>
                <span className="text-xs font-bold text-slate-400">{selectedArticle.duration}</span>
              </div>

              <h2 className="text-lg font-bold text-slate-900 leading-snug">
                {selectedArticle.title}
              </h2>

              {/* Ditambahkan whitespace-pre-line agar teks rapi, ada jarak paragraf, dan tidak menggumpal */}
              <div className="max-h-[50vh] overflow-y-auto pr-2 text-xs text-slate-600 leading-relaxed whitespace-pre-line space-y-3 border-y border-slate-100 py-4">
                {selectedArticle.content}
              </div>

              <button
                onClick={() => setSelectedArticle(null)}
                className="w-full py-3 bg-[#0e2a47] text-white font-bold text-xs rounded-xl hover:bg-blue-900 transition shadow-md cursor-pointer"
              >
                Tutup Artikel
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}