import assert from 'node:assert/strict';
import test from 'node:test';
import { formatCompactUtcDate, formatLongUtcDate } from './date.ts';

test('TIL date labels use the UTC calendar day', () => {
  const instant = new Date('2026-06-13T23:30:00-08:00');

  assert.equal(formatLongUtcDate(instant), 'June 14, 2026');
  assert.equal(formatCompactUtcDate(instant), 'Jun 14, 2026');
});
