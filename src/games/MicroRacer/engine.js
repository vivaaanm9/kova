/**
 * Micro Racer Canvas lane-dodger engine.
 */
export const RACER_CONFIG = {
  Easy: { lanes: 3, baseSpeed: 230, spawnInterval: 1.05, lives: 3, targetDist: 900, mult: 1.0 },
  Medium: { lanes: 3, baseSpeed: 295, spawnInterval: 0.85, lives: 2, targetDist: 1200, mult: 1.35 },
  Hard: { lanes: 4, baseSpeed: 350, spawnInterval: 0.72, lives: 2, targetDist: 1500, mult: 1.75 },
  Expert: { lanes: 4, baseSpeed: 410, spawnInterval: 0.6, lives: 1, targetDist: 1800, mult: 2.25 },
};

let entityId = 0;

export function spawnTrafficEntity(lanes, blockedLane = -1) {
  entityId += 1;
  const isPickup = Math.random() < 0.28;
  let lane = Math.floor(Math.random() * lanes);
  if (!isPickup && lane === blockedLane) lane = (lane + 1) % lanes;

  const kinds = ['sedan', 'truck', 'barrier'];
  const kind = isPickup ? 'star' : kinds[Math.floor(Math.random() * kinds.length)];

  return {
    id: entityId,
    lane,
    y: -70,
    kind,
    height: kind === 'truck' ? 76 : kind === 'barrier' ? 28 : kind === 'star' ? 26 : 56,
    widthFactor: kind === 'barrier' ? 0.72 : 0.56,
    speedFactor: kind === 'truck' ? 0.92 : kind === 'sedan' ? 1.08 : 1.0,
  };
}
