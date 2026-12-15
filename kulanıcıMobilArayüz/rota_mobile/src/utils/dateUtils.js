export const TR_DAYS = [
  'PAZAR',
  'PAZARTESİ',
  'SALI',
  'ÇARŞAMBA',
  'PERŞEMBE',
  'CUMA',
  'CUMARTESİ',
];

export const TR_DAYS_SHORT = ['PZR', 'PZT', 'SAL', 'ÇAR', 'PER', 'CUM', 'CMT'];

export const TR_DAYS_TITLE = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
];

export const TR_MONTHS = [
  'OCAK',
  'ŞUBAT',
  'MART',
  'NİSAN',
  'MAYIS',
  'HAZİRAN',
  'TEMMUZ',
  'AĞUSTOS',
  'EYLÜL',
  'EKİM',
  'KASIM',
  'ARALIK',
];

export const TR_MONTHS_SHORT = [
  'OCA',
  'ŞUB',
  'MAR',
  'NİS',
  'MAY',
  'HAZ',
  'TEM',
  'AĞU',
  'EYL',
  'EKİ',
  'KAS',
  'ARA',
];

export const TR_MONTHS_TITLE = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

export const formatDateKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;

export const getTurkishDateInfo = (now = new Date()) => {
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const dayNum = now.getDate();
  const dayPadded = String(dayNum).padStart(2, '0');
  const monthName = TR_MONTHS[now.getMonth()];
  const monthShort = TR_MONTHS_SHORT[now.getMonth()];
  const weekdayName = TR_DAYS[now.getDay()];
  const year = now.getFullYear();

  const yDayPadded = String(yesterday.getDate()).padStart(2, '0');
  const yMonthName = TR_MONTHS[yesterday.getMonth()];
  const timeNow = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  return {
    homeHeader: `${dayNum} ${monthName} ${weekdayName}`,
    resultHeader: `GENEL DENEME · ${dayNum} ${monthName} ${year}`,
    dayPadded,
    monthShort,
    todayBadge: `${dayPadded} ${monthName}`,
    yesterdayBadge: `${yDayPadded} ${yMonthName}`,
    timeNow,
    nowMinutes: now.getHours() * 60 + now.getMinutes(),
    todayKey: formatDateKey(now),
  };
};
