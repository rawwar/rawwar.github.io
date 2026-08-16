const locale = 'en-US';
const timeZone = 'UTC';

export function formatLongUtcDate(date: Date): string {
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone,
  });
}

export function formatCompactUtcDate(date: Date): string {
  return date.toLocaleDateString(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone,
  });
}

export function formatTimelineUtcDate(date: Date): string {
  return date.toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    timeZone,
  });
}
