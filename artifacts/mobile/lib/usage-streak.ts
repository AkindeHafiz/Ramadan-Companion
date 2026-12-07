export interface UsageStreakLevel {
  days: number;
  name: string;
  badge: string;
}

export const USAGE_STREAK_LEVELS: UsageStreakLevel[] = [
  { days: 1, name: 'First Step', badge: 'First Step' },
  { days: 3, name: 'Finding Your Rhythm', badge: 'Rhythm Keeper' },
  { days: 7, name: 'Steady Companion', badge: 'Seven-Day Companion' },
  { days: 14, name: 'Rooted in Practice', badge: 'Two-Week Companion' },
  { days: 30, name: 'A Month in Step', badge: '30-Day Companion' },
];

function previousDay(key: string): string {
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(year!, month! - 1, day! - 1);
  const nextYear = date.getFullYear();
  const nextMonth = String(date.getMonth() + 1).padStart(2, '0');
  const nextDate = String(date.getDate()).padStart(2, '0');
  return `${nextYear}-${nextMonth}-${nextDate}`;
}

export function getUsageStreak(
  usageDays: Record<string, boolean>,
  todayKey: string,
) {
  const activeDays = new Set(
    Object.entries(usageDays)
      .filter(([, active]) => active)
      .map(([day]) => day),
  );
  const sortedDays = [...activeDays].sort();

  let bestStreak = 0;
  let run = 0;
  let previous: string | null = null;
  for (const key of sortedDays) {
    run = previous && previousDay(key) === previous ? run + 1 : 1;
    bestStreak = Math.max(bestStreak, run);
    previous = key;
  }

  let currentStreak = 0;
  const lastActiveDay = sortedDays[sortedDays.length - 1];
  if (
    lastActiveDay &&
    (lastActiveDay === todayKey || lastActiveDay === previousDay(todayKey))
  ) {
    let key = lastActiveDay;
    while (activeDays.has(key)) {
      currentStreak++;
      key = previousDay(key);
    }
  }

  const earnedLevel =
    [...USAGE_STREAK_LEVELS].reverse().find((level) => bestStreak >= level.days) ?? null;
  const nextLevel = USAGE_STREAK_LEVELS.find((level) => bestStreak < level.days) ?? null;

  return {
    currentStreak,
    bestStreak,
    activeToday: activeDays.has(todayKey),
    earnedLevel,
    nextLevel,
  };
}
