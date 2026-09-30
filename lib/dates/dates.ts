/**
 * Date and timezone utilities for FinTrack.
 * Default timezone: Asia/Jakarta (WIB)
 * Standard week: Monday -> Sunday
 */

export const TIMEZONE = "Asia/Jakarta";

export const INDONESIAN_MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

export const INDONESIAN_DAYS = [
  "Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"
];

/**
 * Returns today's date in YYYY-MM-DD string anchored to Asia/Jakarta.
 */
export function getTodayDateString(): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(new Date());
}

/**
 * Returns year and month for today.
 */
export function getCurrentMonthAndYear(): { month: number; year: number } {
  const today = getTodayDateString();
  const [year, month] = today.split("-").map(Number);
  return { month, year };
}

/**
 * Formats YYYY-MM-DD to Indonesian human format, e.g. "30 Sep 2026".
 */
export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-").map(Number);
  if (!year || !month || !day) return dateStr;
  const monthAbbr = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
  ][month - 1] || "";
  return `${day} ${monthAbbr} ${year}`;
}

/**
 * Formats YYYY-MM-DD to full Indonesian format, e.g. "Rabu, 30 September 2026".
 */
export function formatFullDisplayDate(dateStr: string): string {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-").map(Number);
  const dateObj = new Date(Date.UTC(year, month - 1, day));
  const dayName = INDONESIAN_DAYS[dateObj.getUTCDay()];
  const monthName = INDONESIAN_MONTHS[month - 1];
  return `${dayName}, ${day} ${monthName} ${year}`;
}

/**
 * Calculates Monday (start) and Sunday (end) for the given date's week.
 * Standard: Monday -> Sunday
 */
export function getWeekDateRange(dateStr: string): { start: string; end: string } {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  
  // getUTCDay: 0=Sun, 1=Mon, ..., 6=Sat
  const dayOfWeek = date.getUTCDay();
  // Monday is 1, Sunday is 7 in our logic
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  
  const monday = new Date(date);
  monday.setUTCDate(date.getUTCDate() + diffToMonday);
  
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  
  const format = (d: Date) => d.toISOString().split("T")[0];
  return {
    start: format(monday),
    end: format(sunday),
  };
}

/**
 * Returns an array of 7 dates (YYYY-MM-DD) for Monday -> Sunday week.
 */
export function getWeekDates(dateStr: string): { date: string; dayName: string; dayIndex: number }[] {
  const { start } = getWeekDateRange(dateStr);
  const [year, month, day] = start.split("-").map(Number);
  const monday = new Date(Date.UTC(year, month - 1, day));
  
  const days = [];
  for (let i = 0; i < 7; i++) {
    const current = new Date(monday);
    current.setUTCDate(monday.getUTCDate() + i);
    const dateFormatted = current.toISOString().split("T")[0];
    const dayOfWeek = current.getUTCDay();
    days.push({
      date: dateFormatted,
      dayName: INDONESIAN_DAYS[dayOfWeek],
      dayIndex: i, // 0 = Mon, 6 = Sun
    });
  }
  return days;
}

/**
 * Gets start and end dates for a given month and year.
 */
export function getMonthDateRange(month: number, year: number): { start: string; end: string } {
  const pad = (n: number) => n.toString().padStart(2, "0");
  const start = `${year}-${pad(month)}-01`;
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const end = `${year}-${pad(month)}-${pad(lastDay)}`;
  return { start, end };
}
