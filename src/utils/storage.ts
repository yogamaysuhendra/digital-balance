export interface DailyUsage {
  date: string;
  totalMinutes: number;
  apps: {
    tiktok: number;
    instagram: number;
    youtube: number;
    game: number;
    whatsapp: number;
    others: number;
  };
}

const CLEAN_WEEKLY_DATA: DailyUsage[] = [
  { date: 'Senin', totalMinutes: 0, apps: { tiktok: 0, instagram: 0, youtube: 0, game: 0, whatsapp: 0, others: 0 } },
  { date: 'Selasa', totalMinutes: 0, apps: { tiktok: 0, instagram: 0, youtube: 0, game: 0, whatsapp: 0, others: 0 } },
  { date: 'Rabu', totalMinutes: 0, apps: { tiktok: 0, instagram: 0, youtube: 0, game: 0, whatsapp: 0, others: 0 } },
  { date: 'Kamis', totalMinutes: 0, apps: { tiktok: 0, instagram: 0, youtube: 0, game: 0, whatsapp: 0, others: 0 } },
  { date: 'Jumat', totalMinutes: 0, apps: { tiktok: 0, instagram: 0, youtube: 0, game: 0, whatsapp: 0, others: 0 } },
  { date: 'Sabtu', totalMinutes: 0, apps: { tiktok: 0, instagram: 0, youtube: 0, game: 0, whatsapp: 0, others: 0 } },
  { date: 'Minggu', totalMinutes: 0, apps: { tiktok: 0, instagram: 0, youtube: 0, game: 0, whatsapp: 0, others: 0 } },
];

export function getWeeklyData(): DailyUsage[] {
  const saved = localStorage.getItem('digital_balance_weekly');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {
      // ignore
    }
  }
  localStorage.setItem('digital_balance_weekly', JSON.stringify(CLEAN_WEEKLY_DATA));
  return CLEAN_WEEKLY_DATA;
}

export function saveDailyUsage(
  dayName: string, 
  appsData: { tiktok: number; instagram: number; youtube: number; game: number; whatsapp: number; others: number }
) {
  const currentData = getWeeklyData();
  const total = Object.values(appsData).reduce((a, b) => a + Number(b), 0);
  
  const updated = currentData.map(item => {
    if (item.date.toLowerCase() === dayName.toLowerCase()) {
      return {
        ...item,
        totalMinutes: total,
        apps: {
          tiktok: Number(appsData.tiktok),
          instagram: Number(appsData.instagram),
          youtube: Number(appsData.youtube),
          game: Number(appsData.game),
          whatsapp: Number(appsData.whatsapp),
          others: Number(appsData.others),
        }
      };
    }
    return item;
  });

  localStorage.setItem('digital_balance_weekly', JSON.stringify(updated));
}

export function formatMinutes(mins: number): string {
  const hours = Math.floor(mins / 60);
  const minutes = mins % 60;
  if (hours === 0) return `${minutes} menit`;
  if (minutes === 0) return `${hours} jam`;
  return `${hours} jam ${minutes} menit`;
}