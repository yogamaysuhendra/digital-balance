export interface DailyUsage {
  date: string;
  totalMinutes: number;
  apps?: {
    tiktok: number;
    instagram: number;
    youtube: number;
    game: number;
    whatsapp: number;
    others: number;
  };
}

// Data default murni 0 menit untuk seluruh hari (tidak ada data dummy/seed)
const CLEAN_WEEKLY_DATA: DailyUsage[] = [
  { date: 'Senin', totalMinutes: 0 },
  { date: 'Selasa', totalMinutes: 0 },
  { date: 'Rabu', totalMinutes: 0 },
  { date: 'Kamis', totalMinutes: 0 },
  { date: 'Jumat', totalMinutes: 0 },
  { date: 'Sabtu', totalMinutes: 0 },
  { date: 'Minggu', totalMinutes: 0 },
];

/**
 * Menghitung ISO Week Key saat ini dalam format YYYY-Www (contoh: '2026-W48')
 * Menggunakan acuan waktu lokal Indonesia (WIB / Asia/Jakarta, UTC+7).
 * Pekan ISO 8601 dimulai tepat hari Senin pukul 00:00:00 WIB.
 */
export function getWIBCurrentWeekKey(customDate?: Date): string {
  // Dapatkan tanggal dan jam dalam zona waktu Asia/Jakarta (WIB)
  const now = customDate || new Date();
  const wibString = now.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' });
  const d = new Date(wibString);

  // Normalisasi ke hari Kamis di minggu yang sama untuk perhitungan tahun & nomor minggu ISO 8601
  // Day: 0 (Min), 1 (Sen), ..., 6 (Sab) -> ISO Day: 1 (Sen) .. 7 (Min)
  const day = d.getDay();
  const isoDay = day === 0 ? 7 : day;
  
  // Geser tanggal ke hari Kamis minggu ISO ini
  d.setDate(d.getDate() + 4 - isoDay);
  
  // Tahun ISO sesuai posisi hari Kamis
  const isoYear = d.getFullYear();
  
  // Awal tahun (1 Januari)
  const yearStart = new Date(isoYear, 0, 1);
  
  // Hitung selisih hari
  const diffDays = Math.floor((d.getTime() - yearStart.getTime()) / (24 * 60 * 60 * 1000));
  
  // Nomor minggu ISO (1..53)
  const weekNumber = Math.ceil((diffDays + 1) / 7);
  const weekStr = String(weekNumber).padStart(2, '0');

  return `${isoYear}-W${weekStr}`;
}

export function getUserId(): string {
  const email = localStorage.getItem('user_email');
  if (email && email.trim() !== '') {
    return email.trim().toLowerCase();
  }
  const name = localStorage.getItem('user_name');
  if (name && name.trim() !== '') {
    return name.trim().toLowerCase();
  }
  return 'guest';
}

/**
 * Kunci partisi penyimpanan log harian berdasarkan userId dan currentWeekKey.
 * Format: digital_balance_logs_{userId}_{currentWeekKey}
 * Siap dipetakan ke kolom user_id dan week_key di database MySQL.
 */
export function getWeeklyStorageKey(customWeekKey?: string): string {
  const userId = getUserId();
  const weekKey = customWeekKey || getWIBCurrentWeekKey();
  return `digital_balance_logs_${userId}_${weekKey}`;
}

export function getWeeklyData(targetWeekKey?: string): DailyUsage[] {
  const currentWeek = targetWeekKey || getWIBCurrentWeekKey();
  const key = getWeeklyStorageKey(currentWeek);
  const saved = localStorage.getItem(key);

  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length === 7) {
        return parsed;
      }
    } catch {
      // ignore
    }
  }

  // Cek backward compatibility dari format key lama jika ada (hanya untuk minggu berjalan saat migrasi)
  const legacyKey = `digital_balance_weekly_${getUserId()}`;
  const legacySaved = localStorage.getItem(legacyKey);
  if (legacySaved && !targetWeekKey) {
    try {
      const parsedLegacy = JSON.parse(legacySaved);
      if (Array.isArray(parsedLegacy) && parsedLegacy.length === 7) {
        localStorage.setItem(key, JSON.stringify(parsedLegacy));
        return parsedLegacy;
      }
    } catch {
      // ignore
    }
  }

  // Jika belum ada data untuk minggu ini (misal hari Senin minggu baru / user baru), inisialisasikan data kosong 0 jam
  const initialData: DailyUsage[] = CLEAN_WEEKLY_DATA.map(d => ({ ...d }));
  localStorage.setItem(key, JSON.stringify(initialData));
  return initialData;
}

export function saveDailyUsage(
  dayName: string, 
  appsDataOrMinutes: number | { tiktok?: number; instagram?: number; youtube?: number; game?: number; whatsapp?: number; others?: number },
  targetWeekKey?: string
) {
  const currentWeek = targetWeekKey || getWIBCurrentWeekKey();
  const currentData = getWeeklyData(currentWeek);
  const total = typeof appsDataOrMinutes === 'number'
    ? appsDataOrMinutes
    : Object.values(appsDataOrMinutes).reduce((a, b) => a + Number(b || 0), 0);
  
  const updated = currentData.map(item => {
    if (item.date.toLowerCase() === dayName.toLowerCase()) {
      return {
        ...item,
        totalMinutes: total,
      };
    }
    return item;
  });

  const key = getWeeklyStorageKey(currentWeek);
  localStorage.setItem(key, JSON.stringify(updated));
}

export function formatMinutes(mins: number): string {
  if (mins === 0) return '0 menit';
  const hours = Math.floor(mins / 60);
  const minutes = mins % 60;
  if (hours === 0) return `${minutes} menit`;
  if (minutes === 0) return `${hours} jam`;
  return `${hours} jam ${minutes} menit`;
}
