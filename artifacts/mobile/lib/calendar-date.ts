export interface CalendarDatePair {
  hijri: string;
  gregorian: string;
}

export function formatCalendarDatePair(dayKey: string): CalendarDatePair {
  const [year, month, day] = dayKey.split('-').map(Number);
  const date = new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
  const hijri = new Intl.DateTimeFormat('en-GB-u-ca-islamic-umalqura', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
  const gregorian = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);

  return { hijri, gregorian };
}
