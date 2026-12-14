// Marathon logic: which day and week you are on, today's tasks, streak, progress.
import type { Marathon, MarathonProgress, ISODate } from '../types';
import { addDays, diffDays, todayISO } from './date';

export function marathonDay(p: MarathonProgress, today: ISODate = todayISO()) {
  return diffDays(today, p.joinedAt) + 1; // day 1 = the day you joined
}
export function marathonWeekIndex(m: Marathon, p: MarathonProgress, today: ISODate = todayISO()) {
  return Math.min(Math.floor((marathonDay(p, today) - 1) / 7), m.weeks.length - 1);
}
export function tasksForDay(m: Marathon, p: MarathonProgress, date: ISODate) {
  const w = m.weeks[marathonWeekIndex(m, p, date)];
  return w ? w.tasks : [];
}
export function isDayComplete(m: Marathon, p: MarathonProgress, date: ISODate) {
  const n = tasksForDay(m, p, date).length;
  return n > 0 && (p.completed[date]?.length ?? 0) >= n;
}
/** Days in a row with all tasks done (today counts if done, otherwise starts from yesterday). */
export function streak(m: Marathon, p: MarathonProgress, today: ISODate = todayISO()) {
  let day = isDayComplete(m, p, today) ? today : addDays(today, -1);
  let count = 0;
  while (diffDays(day, p.joinedAt) >= 0 && isDayComplete(m, p, day)) { count++; day = addDays(day, -1); }
  return count;
}
export function completedDays(m: Marathon, p: MarathonProgress) {
  return Object.keys(p.completed).filter(d => isDayComplete(m, p, d)).length;
}
export function marathonPercent(m: Marathon, p: MarathonProgress) {
  return Math.min(100, Math.round((completedDays(m, p) / m.durationDays) * 100));
}
export const isFinished = (m: Marathon, p: MarathonProgress) => marathonDay(p) > m.durationDays;
