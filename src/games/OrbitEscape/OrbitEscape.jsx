import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Shield, Sparkles } from 'lucide-react';
import { ORBIT_CONFIG, normalizeAngle, angleDiff } from './engine';
import { DifficultySelector } from '../../components/game-ui/GameUI';
import { Button, Badge } from '../../components/common/UIPrimitives';
import { useGameTimer } from '../../hooks/useGameTimer';

const INNER_R = 92;
const OUTER_R = 148;

export default function OrbitEscape({
  game,
  difficulty,
  onDifficultyChange,
  mode,
  onModeChange,
  paused,
  onHudUpdate,
  onComplete,
  powerUpSignal,
  playSfx,
}) {
  const cfg = ORBIT_CONFIG[difficulty];
  const isTimed = mode === 'Timed Challenge';

  const [started, setStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [orbsCollected, setOrbsCollected] = useState(0);
  const [nearMisses, setNearMisses] = useState(0);
  const [shieldActive, setShieldActive] = useState(false);
  const [done, setDone] = useState(false);

  const canvasRef = useRef(null);
  const angleRef = useRef(-Math.PI / 2);
  const ringRef = useRef(1); // 0 inner, 1 outer
  const radiusLerpRef = useRef(OUTER_R);
  const obstaclesRef = useRef([]);
  const orbsRef = useRef([]);
  const particlesRef = useRef([]);
  const spawnTimerRef = useRef(0);
  const scoreRef = useRef(0);
  const orbsCountRef = useRef(0);
  const nearMissRef = useRef(0);
  const shieldRef = useRef(false);
  const invulnRef = useRef(0);
  const lastPuSeqRef = useRef(null);
  const trailRef = useRef([]);

  const finishRun = useCallback(
    (won) => {
      setDone(true);
      onComplete({
        rawScore: Math.round(scoreRef.current),
        completed: true,
        won,
        accuracy: null,
        durationSec: timerElapsedRef.current,
        meta: { orbs: orbsCountRef.current, nearMisses: nearMissRef.current },
      });
    },
    [onComplete]
  );

  const timer = useGameTimer({
    running: started && !done,
    paused,
    countdownFrom: isTimed ? cfg.targetSec : null,
    onExpire: () => finishRun(true),
  });

  const timerElapsedRef = useRef(0);
  timerElapsedRef.current = timer.elapsedSec;

  useEffect(() => {
    onHudUpdate({
      score: Math.round(score),
      timerDisplay: isTimed && started ? `${timer.displayRemaining}s` : `${timer.displayElapsed}s`,
      timerLabel: isTimed ? 'Goal' : 'Survived',
      progressLabel: started ? `Orbs ${orbsCollected} · Near-Miss ${nearMisses}` : `Inner / Outer Ring Timing`,
    });
  }, [score, timer.displayElapsed, timer.displayRemaining, isTimed, started, orbsCollected, nearMisses, onHudUpdate]);

  const toggleOrbit = useCallback(() => {
    if (!started || done || paused) return;
    ringRef.current = ringRef.current === 1 ? 0 : 1;
    playSfx('orbit-dash');
  }, [started, done, paused, playSfx]);

  useEffect(() => {
    if (!started || done || paused) return;
    const onKey = (e) => {
      if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        toggleOrbit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, done, paused, toggleOrbit]);

  // Power-Up: Phase Shield
  useEffect(() => {
    if (!powerUpSignal || powerUpSignal.id !== 'oe-shield') return;
    if (powerUpSignal.seq === lastPuSeqRef.current) return;
    lastPuSeqRef.current = powerUpSignal.seq;
    shieldRef.current = true;
    setShieldActive(true);
  }, [powerUpSignal]);

  useEffect(() => {
    if (!started || done || paused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    let last = performance.now();

    const spawnWave = () => {
      const targetRing = Math.random() < 0.5 ? 0 : 1;
      const aheadAngle = normalizeAngle(angleRef.current + Math.PI * (0.95 + Math.random() * 0.45));
      obstaclesRef.current.push({
        ring: targetRing,
        angle: aheadAngle,
        span: cfg.arcSpan,
        drift: (Math.random() - 0.5) * 0.35,
        nearMissed: false,
      });
      if (Math.random() < 0.85) {
        orbsRef.current.push({
          ring: 1 - targetRing,
          angle: normalizeAngle(aheadAngle + (Math.random() - 0.5) * 0.3),
        });
      }
    };

    const burst = (x, y, color) => {
      for (let i = 0; i < 10; i++) {
        const a = (Math.PI * 2 * i) / 10;
        particlesRef.current.push({ x, y, vx: Math.cos(a) * 95, vy: Math.sin(a) * 95, life: 0.42, color });
      }
    };

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = canvas.width;
      const H = canvas.height;
      const cx = W / 2;
      const cy = H / 2;

      const speedBoost = 1 + Math.min(0.65, timerElapsedRef.current / 70);
      const omega = cfg.omega * speedBoost;
      angleRef.current = normalizeAngle(angleRef.current + omega * dt);
      scoreRef.current += 12 * dt * cfg.mult * speedBoost;
      if (invulnRef.current > 0) invulnRef.current = Math.max(0, invulnRef.current - dt);

      const targetR = ringRef.current === 1 ? OUTER_R : INNER_R;
      radiusLerpRef.current += (targetR - radiusLerpRef.current) * Math.min(1, dt * 18);

      spawnTimerRef.current += dt;
      const interval = Math.max(0.68, cfg.spawnEvery / speedBoost);
      if (spawnTimerRef.current >= interval) {
        spawnTimerRef.current = 0;
        spawnWave();
      }

      // Draw deep calm space canvas
      ctx.fillStyle = '#191624';
      ctx.fillRect(0, 0, W, H);

      // Faint decorative starfield rings
      ctx.strokeStyle = 'rgba(139, 112, 245, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, 184, 0, Math.PI * 2); ctx.stroke();

      // Core planet
      const grad = ctx.createRadialGradient(cx - 8, cy - 8, 6, cx, cy, 42);
      grad.addColorStop(0, '#B7A4FC');
      grad.addColorStop(1, '#583FC4');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(cx, cy, 38, 0, Math.PI * 2); ctx.fill();

      // Track rings
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, INNER_R, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, OUTER_R, 0, Math.PI * 2); ctx.stroke();

      const px = cx + Math.cos(angleRef.current) * radiusLerpRef.current;
      const py = cy + Math.sin(angleRef.current) * radiusLerpRef.current;

      // Save luminous trail
      trailRef.current.push({ x: px, y: py });
      if (trailRef.current.length > 14) trailRef.current.shift();
      trailRef.current.forEach((pt, idx) => {
        ctx.fillStyle = `rgba(167, 139, 250, ${(idx / trailRef.current.length) * 0.45})`;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 4 + (idx / 14) * 5, 0, Math.PI * 2); ctx.fill();
      });

      // Energy Orbs
      orbsRef.current = orbsRef.current.filter((orb) => {
        const r = orb.ring === 1 ? OUTER_R : INNER_R;
        const ox = cx + Math.cos(orb.angle) * r;
        const oy = cy + Math.sin(orb.angle) * r;
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath(); ctx.arc(ox, oy, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(ox, oy, 11, 0, Math.PI * 2); ctx.stroke();

        if (Math.hypot(px - ox, py - oy) < 22) {
          orbsCountRef.current += 1;
          scoreRef.current += Math.round(45 * cfg.mult);
          setOrbsCollected(orbsCountRef.current);
          burst(ox, oy, '#FBBF24');
          playSfx('coin');
          return false;
        }
        return true;
      });
      if (orbsRef.current.length > 5) orbsRef.current.shift();

      // Barrier Arcs
      let crashed = false;
      obstaclesRef.current = obstaclesRef.current.filter((obs) => {
        obs.angle = normalizeAngle(obs.angle + obs.drift * dt);
        const r = obs.ring === 1 ? OUTER_R : INNER_R;
        ctx.strokeStyle = '#F43F5E';
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy, r, obs.angle - obs.span / 2, obs.angle + obs.span / 2);
        ctx.stroke();

        const diff = angleDiff(angleRef.current, obs.angle);
        const onSameRing = Math.abs(radiusLerpRef.current - r) < 16;

        if (onSameRing && diff < obs.span / 2 + 0.05 && invulnRef.current <= 0) {
          if (shieldRef.current) {
            shieldRef.current = false;
            setShieldActive(false);
            invulnRef.current = 1.2;
            burst(px, py, '#8B70F5');
            playSfx('coin');
            return false;
          }
          crashed = true;
          return false;
        }

        // Near-miss bonus when safely grazing on opposite ring
        if (!obs.nearMissed && !onSameRing && diff < 0.14) {
          obs.nearMissed = true;
          nearMissRef.current += 1;
          scoreRef.current += Math.round(25 * cfg.mult);
          setNearMisses(nearMissRef.current);
        }
        return true;
      });
      if (obstaclesRef.current.length > 6) obstaclesRef.current.shift();

      // Particles
      particlesRef.current = particlesRef.current.filter((pt) => {
        pt.life -= dt;
        if (pt.life <= 0) return false;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        ctx.globalAlpha = Math.max(0, pt.life / 0.42);
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        return true;
      });

      // Player Satellite
      ctx.fillStyle = shieldRef.current ? '#38BDF8' : '#F5F2EB';
      ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.fill();
      if (shieldRef.current) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(px, py, 16, 0, Math.PI * 2); ctx.stroke();
      }

      setScore(scoreRef.current);

      if (crashed) {
        burst(px, py, '#F43F5E');
        playSfx('error');
        finishRun(isTimed && timerElapsedRef.current >= cfg.targetSec);
        return;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [started, done, paused, cfg, isTimed, finishRun, playSfx]);

  const startGame = () => {
    playSfx('click');
    timer.reset();
    angleRef.current = -Math.PI / 2;
    ringRef.current = 1;
    radiusLerpRef.current = OUTER_R;
    obstaclesRef.current = [];
    orbsRef.current = [];
    particlesRef.current = [];
    trailRef.current = [];
    scoreRef.current = 0;
    orbsCountRef.current = 0;
    nearMissRef.current = 0;
    shieldRef.current = false;
    invulnRef.current = 0;
    spawnTimerRef.current = 0;
    setScore(0);
    setOrbsCollected(0);
    setNearMisses(0);
    setShieldActive(false);
    setDone(false);
    setStarted(true);
  };

  if (!started) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-8">
        <div className="space-y-2 max-w-md">
          <Badge tone="dark">Kova Original · Orbital Arcade</Badge>
          <h2 className="text-3xl font-bold text-[var(--text)]">Orbit Escape</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Snap cleanly between the inner and outer orbital rings to slip past crimson barrier arcs, gather golden energy motes, and score near-miss bonuses.
          </p>
        </div>
        <DifficultySelector value={difficulty} onChange={onDifficultyChange} difficulties={game.difficulties} />
        <div className="flex gap-2">
          {game.modes.map((m) => (
            <button
              key={m}
              onClick={() => onModeChange(m)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                mode === m
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]'
                  : 'bg-[var(--surface-muted)] text-[var(--text-secondary)] border-[var(--border)]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <Button variant="dark" size="lg" onClick={startGame}>
          <Play size={16} fill="currentColor" /> Launch Satellite
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <Badge tone="warning">Orbs: {orbsCollected}</Badge>
        <Badge tone="accent"><Sparkles size={11} /> Near-Miss: {nearMisses}</Badge>
        {shieldActive && <Badge tone="info"><Shield size={11} /> Phase Shield Active</Badge>}
      </div>

      <canvas
        ref={canvasRef}
        width={480}
        height={390}
        onPointerDown={toggleOrbit}
        className="w-full max-w-md aspect-[48/39] rounded-3xl border border-[var(--border)] cursor-pointer shadow-[var(--shadow-md)] touch-none"
      />

      <Button variant="secondary" size="sm" onClick={toggleOrbit}>
        Tap / Space — Switch Orbit Ring
      </Button>
    </div>
  );
}
