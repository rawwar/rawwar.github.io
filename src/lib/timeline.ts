import { formatTimelineUtcDate } from './date.ts';

const DAY = 86_400_000;

export interface TimelineTick {
  key: string;
  label: string;
  entry: boolean;
  today: boolean;
  major: boolean;
}

export interface TimelineRuler {
  todayKey: string;
  ticks: TimelineTick[];
}

function utcMidnight(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function buildTimelineTicks(entryDates: string[], now: Date): TimelineRuler {
  const today = utcMidnight(now);
  const todayKey = dateKey(today);
  const sortedEntries = [...entryDates].sort();
  const earliestEntry = sortedEntries.length
    ? new Date(`${sortedEntries[0]}T00:00:00.000Z`)
    : today;
  const start = new Date(Math.min(earliestEntry.getTime(), today.getTime() - 90 * DAY));
  start.setUTCDate(1);
  const end = new Date(today.getTime() + 35 * DAY);
  const entrySet = new Set(entryDates);
  const ticks: TimelineTick[] = [];

  for (let time = start.getTime(); time <= end.getTime(); time += DAY) {
    const date = new Date(time);
    const key = dateKey(date);
    const isToday = key === todayKey;
    const entry = entrySet.has(key);
    ticks.push({
      key,
      label: formatTimelineUtcDate(date),
      entry,
      today: isToday,
      major: entry || isToday || [1, 8, 15, 22].includes(date.getUTCDate()),
    });
  }

  return { todayKey, ticks };
}

export function didPointerDrag(startX: number, currentX: number, threshold = 4): boolean {
  return Math.abs(currentX - startX) > threshold;
}

export function isPointerDragActive(active: boolean, startX: number, currentX: number): boolean {
  return active || didPointerDrag(startX, currentX);
}
