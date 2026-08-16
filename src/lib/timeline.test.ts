import assert from 'node:assert/strict';
import test from 'node:test';
import { buildTimelineTicks, didPointerDrag, isPointerDragActive } from './timeline.ts';

test('a later browser UTC date becomes Today inside a regenerated ruler', () => {
  const entryDates = ['2026-06-13'];
  const buildRuler = buildTimelineTicks(entryDates, new Date('2026-08-17T10:00:00.000Z'));
  const runtimeRuler = buildTimelineTicks(entryDates, new Date('2027-02-04T23:59:59.000Z'));

  assert.equal(buildRuler.ticks.some((tick) => tick.key === '2027-02-04'), false);
  assert.equal(runtimeRuler.todayKey, '2027-02-04');
  assert.equal(runtimeRuler.ticks.at(0)?.key, '2026-06-01');
  assert.equal(runtimeRuler.ticks.at(-1)?.key, '2027-03-11');
  assert.deepEqual(
    runtimeRuler.ticks.filter((tick) => tick.today).map((tick) => tick.key),
    ['2027-02-04'],
  );
});

test('timeline pointer movement must cross the drag threshold', () => {
  assert.equal(didPointerDrag(100, 103), false);
  assert.equal(didPointerDrag(100, 105), true);
  assert.equal(isPointerDragActive(true, 100, 102), true);
});
