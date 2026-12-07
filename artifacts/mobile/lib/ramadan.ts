import { RAMADAN_DAYS, RAMADAN_STARTS } from '@/constants/data';

export function parseDayKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function toDayKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

const DAY_MS = 86_400_000;
const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY_MS);

export interface RamadanSeason {
  hijri: number;
  start: Date;
  end: Date;
  /** dayKeys for day 1..30 */
  keys: string[];
}

function season(entry: { hijri: number; start: string }): RamadanSeason {
  const start = parseDayKey(entry.start);
  const keys = Array.from({ length: RAMADAN_DAYS }, (_, i) => toDayKey(addDays(start, i)));
  return { hijri: entry.hijri, start, end: addDays(start, RAMADAN_DAYS - 1), keys };
}

export type RamadanInfo =
  | { phase: 'during'; season: RamadanSeason; day: number }
  | { phase: 'before'; next: RamadanSeason; daysUntil: number; previous: RamadanSeason | null };

/** Where today sits relative to Ramadan */
export function ramadanInfo(todayKey: string): RamadanInfo {
  const today = parseDayKey(todayKey);
  const seasons = RAMADAN_STARTS.map(season);
  const current = seasons.find((s) => today >= s.start && today <= s.end);
  if (current) {
    return { phase: 'during', season: current, day: daysBetween(current.start, today) + 1 };
  }
  const next = seasons.find((s) => s.start > today) ?? seasons[seasons.length - 1]!;
  const previous = [...seasons].reverse().find((s) => s.end < today) ?? null;
  return { phase: 'before', next, daysUntil: Math.max(0, daysBetween(today, next.start)), previous };
}

/** The Ramadan to log fasts and summarise: the current one, else the last one */
export function focusSeason(info: RamadanInfo): RamadanSeason | null {
  return info.phase === 'during' ? info.season : info.previous;
}

const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const shortDate = (d: Date) => `${d.getDate()} ${MONTH[d.getMonth()]}`;
export const seasonRange = (s: RamadanSeason) =>
  `${shortDate(s.start)} to ${shortDate(s.end)} ${s.end.getFullYear()}`;

/** How close Ramadan is, within which the app leans into preparation */
export const PREPARE_WINDOW_DAYS = 60;

/**
 * The app's focus for a given day:
 * - `ramadan`: during the month
 * - `preparing`: Ramadan is within PREPARE_WINDOW_DAYS
 * - `everyday`: the rest of the year, focused on ongoing practice
 */
export type SeasonMode = 'ramadan' | 'preparing' | 'everyday';

export function seasonMode(info: RamadanInfo): SeasonMode {
  if (info.phase === 'during') return 'ramadan';
  return info.daysUntil <= PREPARE_WINDOW_DAYS ? 'preparing' : 'everyday';
}

/** True when the given day falls inside any known Ramadan */
export function isRamadanDay(key: string): boolean {
  return ramadanInfo(key).phase === 'during';
}
