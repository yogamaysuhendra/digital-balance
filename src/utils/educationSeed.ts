export interface EducationArticle {
  id: number;
  title: string;
  category: string;
  duration: string;
  content: string;
  isWarningPopup?: boolean;
  createdAt?: number;
}

// Data awal default dikosongkan murni ([]) tanpa seed artikel bawaan
export const DEFAULT_EDUCATION_SEEDS: EducationArticle[] = [];

/**
 * Mengambil daftar artikel dari localStorage.
 * Mengembalikan array kosong ([]) jika belum ada artikel yang diinput Admin.
 */
export function getStoredArticles(): EducationArticle[] {
  try {
    const saved = localStorage.getItem('custom_education_articles');
    if (!saved) {
      localStorage.setItem('custom_education_articles', JSON.stringify([]));
      return [];
    }
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    localStorage.setItem('custom_education_articles', JSON.stringify([]));
    return [];
  } catch {
    return [];
  }
}

/**
 * Memilih satu materi edukasi untuk ditampilkan pada modal popup peringatan kecanduan.
 * Murni berdasarkan opsi checkbox: "Tampilkan sebagai Peringatan Kecanduan (Popup Iklan)" (isWarningPopup === true).
 * Filter kata kunci otomatis telah dihapus.
 * - Jika ada beberapa artikel yang dicentang Admin, pilih salah satu secara acak.
 * - Jika tidak ada artikel yang dicentang Admin (atau daftar kosong), kembalikan null.
 */
export function getWarningPopupArticle(articles?: EducationArticle[]): EducationArticle | null {
  const list = (articles && articles.length > 0) ? articles : getStoredArticles();
  if (!list || list.length === 0) return null;

  // Filter murni: hanya artikel yang eksplisit dicentang isWarningPopup oleh Admin
  const flaggedArticles = list.filter(a => a.isWarningPopup === true);
  if (flaggedArticles.length > 0) {
    const randomIndex = Math.floor(Math.random() * flaggedArticles.length);
    return flaggedArticles[randomIndex];
  }

  // Tidak ada artikel yang dicentang oleh Admin
  return null;
}
