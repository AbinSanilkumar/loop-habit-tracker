export const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

export const WEEKDAY_SHORT = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
];

export const WEEKDAY_LONG = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function toDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function fromDateKey(value: string): Date | null {
  if (!DATE_KEY_PATTERN.test(value)) {
    return null;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addLocalDays(date: Date, amount: number): Date {
  const next = startOfLocalDay(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function getMondayWeekStart(date: Date = new Date()): Date {
  const start = startOfLocalDay(date);
  const day = start.getDay();
  const offset = day === 0 ? -6 : 1 - day;

  start.setDate(start.getDate() + offset);
  return start;
}

export function getNextLocalDayStart(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
}

export function normalizeWeekdays(days: number[]): number[] {
  const selected = new Set(
    days.filter((day) => Number.isInteger(day) && day >= 0 && day <= 6)
  );

  return WEEKDAY_ORDER.filter((day) => selected.has(day));
}

export function getWeekdayShort(day: number): string {
  return WEEKDAY_SHORT[day] ?? '';
}

export function getWeekdayLong(day: number): string {
  return WEEKDAY_LONG[day] ?? '';
}
