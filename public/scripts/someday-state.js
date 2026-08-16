export function createLatestTransitionScheduler(overrides = {}) {
  const requestFrame = overrides.requestFrame || ((callback) => requestAnimationFrame(callback));
  const cancelFrame = overrides.cancelFrame || ((id) => cancelAnimationFrame(id));
  const setTimer = overrides.setTimer || ((callback, delay) => setTimeout(callback, delay));
  const clearTimer = overrides.clearTimer || ((id) => clearTimeout(id));
  const pendingFrames = new Set();
  const pendingTimers = new Set();
  let generation = 0;

  function cancelPending() {
    pendingFrames.forEach((id) => cancelFrame(id));
    pendingTimers.forEach((id) => clearTimer(id));
    pendingFrames.clear();
    pendingTimers.clear();
  }

  function isCurrent(candidate) {
    return candidate === generation;
  }

  return {
    begin() {
      cancelPending();
      generation += 1;
      return generation;
    },
    frame(candidate, callback) {
      if (!isCurrent(candidate)) return;
      let id;
      id = requestFrame(() => {
        pendingFrames.delete(id);
        if (isCurrent(candidate)) callback();
      });
      pendingFrames.add(id);
    },
    timer(candidate, callback, delay) {
      if (!isCurrent(candidate)) return;
      let id;
      id = setTimer(() => {
        pendingTimers.delete(id);
        if (isCurrent(candidate)) callback();
      }, delay);
      pendingTimers.add(id);
    },
  };
}

export function calculateOrbitRadius({
  width,
  height,
  diskOuter,
  eccentricity,
  size,
  orbitFactor,
}) {
  const normalizedFactor = Math.max(0, Math.min(1, orbitFactor));
  const glowInset = Math.max(24, size * 6 + 8);
  const maxHorizontalRadius = Math.max(0, width / 2 - glowInset);
  const maxVerticalRadius = Math.max(0, (height / 2 - glowInset) / Math.max(eccentricity, 0.01));
  const maxRadius = Math.min(maxHorizontalRadius, maxVerticalRadius);
  const preferredMinRadius = diskOuter + Math.max(18, size * 5);
  const minRadius = Math.min(preferredMinRadius, maxRadius);

  return minRadius + (maxRadius - minRadius) * normalizedFactor;
}
