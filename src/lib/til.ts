import type { CollectionEntry } from 'astro:content';

export type TilEntry = CollectionEntry<'til'>;

export interface TilDay {
  /** 'YYYY-MM-DD' — the grouping key. Used as a DOM data-attr and route param. */
  dateKey: string;
  /** The Date all entries in this day share (frontmatter dates are date-only). */
  date: Date;
  /** Entries learned on this day, in a stable display order. */
  entries: TilEntry[];
}

/**
 * Canonical day key. UTC-based on purpose: the scroll page and TimelineScroller
 * both key off `date.toISOString().split('T')[0]`, so the timeline dot and its
 * day slide only stay in sync if every key is derived the same way. Never use
 * toLocaleDateString / local getters here — that can shift the key by a day on
 * a build machine in a negative UTC offset.
 */
export function toDateKey(d: Date): string {
  return d.toISOString().split('T')[0];
}

export function isPublishedTil(entry: TilEntry): boolean {
  return entry.data.title.trim().length > 0
    && entry.data.description.trim().length > 0;
}

export function getPublishedTil(entries: TilEntry[]): TilEntry[] {
  return entries
    .filter(isPublishedTil)
    .sort((a, b) => {
      const byDate = b.data.date.getTime() - a.data.date.getTime();
      return byDate || a.data.title.localeCompare(b.data.title);
    });
}

/**
 * Group flat TIL entries by calendar day.
 * - Days are returned newest-first (date descending), matching the rest of the site.
 * - Entries within a day are sorted by title ascending: frontmatter dates are
 *   date-only (midnight) so they can't disambiguate same-day entries, and
 *   glob/filesystem order isn't guaranteed stable across builds. Title also
 *   gives meaningful pill labels in the scroll view.
 */
export function groupByDay(entries: TilEntry[]): TilDay[] {
  const buckets = new Map<string, TilDay>();

  for (const entry of entries) {
    const dateKey = toDateKey(entry.data.date);
    let day = buckets.get(dateKey);
    if (!day) {
      day = { dateKey, date: entry.data.date, entries: [] };
      buckets.set(dateKey, day);
    }
    day.entries.push(entry);
  }

  const days = Array.from(buckets.values());
  for (const day of days) {
    day.entries.sort((a, b) => a.data.title.localeCompare(b.data.title));
  }
  days.sort((a, b) => b.date.getTime() - a.date.getTime());
  return days;
}
