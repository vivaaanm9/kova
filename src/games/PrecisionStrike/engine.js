/**
 * Precision Strike target spawning & physics engine.
 */
export const STRIKE_CONFIG = {
  Easy: { durationSec: 30, maxTargets: 4, baseSpeed: 1.0, penaltyChance: 0.14, bonusChance: 0.18, mult: 1.0 },
  Medium: { durationSec: 35, maxTargets: 5, baseSpeed: 1.35, penaltyChance: 0.2, bonusChance: 0.2, mult: 1.35 },
  Hard: { durationSec: 40, maxTargets: 6, baseSpeed: 1.75, penaltyChance: 0.26, bonusChance: 0.22, mult: 1.75 },
  Expert: { durationSec: 45, maxTargets: 7, baseSpeed: 2.15, penaltyChance: 0.32, bonusChance: 0.24, mult: 2.25 },
};

let seq = 0;

export function spawnTarget(width, height, cfg) {
  seq += 1;
  const r = Math.random();
  const type = r < cfg.penaltyChance ? 'penalty' : r < cfg.penaltyChance + cfg.bonusChance ? 'bonus' : 'standard';
  const radius = type === 'bonus' ? 20 : type === 'penalty' ? 25 : 28;
  const speed = (65 + Math.random() * 65) * cfg.baseSpeed * (type === 'bonus' ? 1.25 : 1);
  const angle = Math.random() * Math.PI * 2;
  const pad = radius + 12;

  return {
    id: seq,
    type,
    radius,
    x: pad + Math.random() * Math.max(40, width - pad * 2),
    y: pad + Math.random() * Math.max(40, height - pad * 2),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: type === 'bonus' ? 2.8 : 4.2,
    maxLife: type === 'bonus' ? 2.8 : 4.2,
  };
}
