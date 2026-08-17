import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateOrbitRadius,
  createLatestTransitionScheduler,
} from '../public/scripts/someday-state.js';

test('only callbacks owned by the latest view transition may run', () => {
  let nextId = 1;
  const frames = new Map();
  const timers = new Map();
  const cancelledFrames = [];
  const cancelledTimers = [];
  const scheduler = createLatestTransitionScheduler({
    requestFrame(callback) {
      const id = nextId++;
      frames.set(id, callback);
      return id;
    },
    cancelFrame(id) {
      cancelledFrames.push(id);
    },
    setTimer(callback) {
      const id = nextId++;
      timers.set(id, callback);
      return id;
    },
    clearTimer(id) {
      cancelledTimers.push(id);
    },
  });
  const mutations = [];

  const stale = scheduler.begin();
  scheduler.frame(stale, () => mutations.push('stale frame'));
  scheduler.timer(stale, () => mutations.push('stale timer'), 1300);
  const latest = scheduler.begin();
  scheduler.frame(latest, () => mutations.push('latest frame'));
  scheduler.timer(latest, () => mutations.push('latest timer'), 1300);

  frames.forEach((callback) => callback());
  timers.forEach((callback) => callback());

  assert.deepEqual(mutations, ['latest frame', 'latest timer']);
  assert.deepEqual(cancelledFrames, [1]);
  assert.deepEqual(cancelledTimers, [2]);
});

test('responsive orbit radii remain outside the disk and inside the viewport', () => {
  const star = { eccentricity: 1.2, size: 4, orbitFactor: 1 };
  const desktop = calculateOrbitRadius({
    ...star,
    width: 1440,
    height: 900,
    diskOuter: 190,
  });
  const mobile = calculateOrbitRadius({
    ...star,
    width: 390,
    height: 844,
    diskOuter: 130,
  });
  const glowInset = Math.max(24, star.size * 6 + 8);

  assert.ok(mobile > 130);
  assert.ok(mobile < desktop);
  assert.ok(mobile + glowInset <= 390 / 2);
  assert.ok(mobile * star.eccentricity + glowInset <= 844 / 2);
});
