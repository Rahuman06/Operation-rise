export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayKey(): string {
  return toLocalDateKey(new Date());
}

export function parseDateKey(dateKey: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return null;
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDaysToKey(dateKey: string, deltaDays: number): string {
  const parsed = parseDateKey(dateKey);
  if (!parsed) return dateKey;
  parsed.setDate(parsed.getDate() + deltaDays);
  return toLocalDateKey(parsed);
}

export function getStartOfWeekKey(dateKey: string): string {
  const parsed = parseDateKey(dateKey) ?? new Date();
  const day = parsed.getDay(); // 0 = Sun, 1 = Mon
  const diffToMonday = day === 0 ? -6 : 1 - day;
  parsed.setDate(parsed.getDate() + diffToMonday);
  return toLocalDateKey(parsed);
}

export function getWeekDateKeys(anchorDateKey: string): string[] {
  const start = getStartOfWeekKey(anchorDateKey);
  return Array.from({ length: 7 }, (_, i) => addDaysToKey(start, i));
}

export function getIsoWeekKey(dateKey: string): string {
  const parsed = parseDateKey(dateKey);
  if (!parsed) return dateKey;
  const utc = new Date(
    Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate())
  );
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(
    ((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7
  );
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getMonthGridDays(year: number, monthIndex: number): {
  dateKey: string;
  inMonth: boolean;
}[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // Monday start
  const gridStart = new Date(year, monthIndex, 1 - startOffset);
  const cells: { dateKey: string; inMonth: boolean }[] = [];

  for (let i = 0; i < 42; i++) {
    const d = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i
    );
    cells.push({
      dateKey: toLocalDateKey(d),
      inMonth: d.getMonth() === monthIndex,
    });
  }
  return cells;
}

export function formatShortDate(dateKey: string): string {
  const parsed = parseDateKey(dateKey);
  if (!parsed) return dateKey;
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function formatWeekdayShort(dateKey: string): string {
  const parsed = parseDateKey(dateKey);
  if (!parsed) return '';
  return parsed.toLocaleDateString(undefined, { weekday: 'short' });
}

export function isDateOverdue(deadline: string, todayKey: string = getTodayKey()): boolean {
  if (!deadline || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return false;
  return deadline < todayKey;
}
