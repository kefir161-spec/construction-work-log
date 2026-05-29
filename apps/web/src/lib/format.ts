/** ISO YYYY-MM-DD → отображение «29.05.2026». */
export function isoToRuDate(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

/** Строка «29.05.2026» или «29.5.2026» → ISO или null при ошибке. */
export function ruDateToIso(ru: string): string | null {
  const trimmed = ru.trim();
  if (!trimmed) return '';
  const match = trimmed.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const check = new Date(`${iso}T00:00:00.000Z`);
  if (Number.isNaN(check.getTime())) return null;
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() + 1 !== month ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return iso;
}

/** Форматирует дату YYYY-MM-DD в локализованный вид «29 мая 2026». */
export function formatDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/** Краткий формат даты «29.05.2026» для компактных мест. */
export function formatDateShort(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  return new Intl.DateTimeFormat('ru-RU').format(date);
}

/** Форматирует число с разделителями групп разрядов. */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 3 }).format(value);
}

/** Возвращает сегодняшнюю дату в формате YYYY-MM-DD (локальное время). */
export function todayIso(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

/** ISO YYYY-MM-DD → UTC Date (полночь). Безопасно для арифметики дат. */
export function isoToDate(iso: string): Date {
  return new Date(`${iso}T00:00:00.000Z`);
}

/** UTC Date → ISO YYYY-MM-DD. */
export function dateToIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Прибавляет дни к ISO-дате. */
export function addDaysIso(iso: string, days: number): string {
  const d = isoToDate(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return dateToIso(d);
}

/** Первый день месяца для ISO-даты. */
export function startOfMonthIso(iso: string): string {
  return `${iso.slice(0, 7)}-01`;
}
