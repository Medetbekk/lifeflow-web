// Small date helpers. All dates are local "YYYY-MM-DD" strings (never UTC).
import type { ISODate } from '../types';

const pad = (n: number) => String(n).padStart(2, '0');

export function toISO(d: Date): ISODate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
export function parseISO(iso: ISODate): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}
export const todayISO = () => toISO(new Date());

export function addDays(iso: ISODate, n: number): ISODate {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}
export function diffDays(a: ISODate, b: ISODate): number {
  return Math.round((parseISO(a).getTime() - parseISO(b).getTime()) / 86400000);
}
/** Monday of the week that contains the date. */
export function startOfWeek(iso: ISODate): ISODate {
  const d = parseISO(iso);
  const day = (d.getDay() + 6) % 7;
  return addDays(iso, -day);
}
export const weekDays = (iso: ISODate) => Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(iso), i));
export const sameMonth = (a: ISODate, b: ISODate) => a.slice(0, 7) === b.slice(0, 7);

export function fmt(iso: ISODate, opts: Intl.DateTimeFormatOptions): string {
  return parseISO(iso).toLocaleDateString('en-GB', opts);
}
export const fmtLong = (iso: ISODate) => fmt(iso, { weekday: 'long', day: 'numeric', month: 'long' });
export const fmtShort = (iso: ISODate) => fmt(iso, { day: 'numeric', month: 'short' });
export const fmtMonth = (iso: ISODate) => fmt(iso, { month: 'long', year: 'numeric' });
export const dayName = (iso: ISODate) => fmt(iso, { weekday: 'short' });

/** "Today", "Tomorrow", "Yesterday" or "12 Dec". */
export function relativeDay(iso: ISODate | null): string {
  if (!iso) return 'No date';
  const d = diffDays(iso, todayISO());
  if (d === 0) return 'Today';
  if (d === 1) return 'Tomorrow';
  if (d === -1) return 'Yesterday';
  return fmtShort(iso);
}

export function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + (m || 0);
}
/** Sleep length in minutes between bedtime and wake time (handles midnight). */
export function sleepMinutes(bed?: string, wake?: string): number | null {
  if (!bed || !wake) return null;
  let diff = timeToMinutes(wake) - timeToMinutes(bed);
  if (diff <= 0) diff += 24 * 60;
  return diff;
}
export const fmtDuration = (min: number) => `${Math.floor(min / 60)} h ${pad(min % 60)} min`;

export function greeting(): string {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}
