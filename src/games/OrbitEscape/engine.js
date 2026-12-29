/**
 * Orbit Escape original orbital timing engine.
 */
export const ORBIT_CONFIG = {
  Easy: { omega: 1.55, spawnEvery: 1.8, arcSpan: 0.48, targetSec: 30, mult: 1.0 },
  Medium: { omega: 1.85, spawnEvery: 1.5, arcSpan: 0.56, targetSec: 40, mult: 1.35 },
  Hard: { omega: 2.15, spawnEvery: 1.25, arcSpan: 0.62, targetSec: 50, mult: 1.75 },
  Expert: { omega: 2.5, spawnEvery: 1.05, arcSpan: 0.68, targetSec: 60, mult: 2.25 },
};

export function normalizeAngle(a) {
  const tau = Math.PI * 2;
  return ((a % tau) + tau) % tau;
}

export function angleDiff(a, b) {
  const d = Math.abs(normalizeAngle(a) - normalizeAngle(b));
  return Math.min(d, Math.PI * 2 - d);
}
