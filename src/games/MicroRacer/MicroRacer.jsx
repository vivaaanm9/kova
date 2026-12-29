import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, ArrowLeft, ArrowRight, Shield, Heart } from 'lucide-react';
import { RACER_CONFIG, spawnTrafficEntity } from './engine';
import { DifficultySelector } from '../../components/game-ui/GameUI';
import { Button, Badge } from '../../components/common/UIPrimitives';
import { useGameTimer } from '../../hooks/useGameTimer';

export default function MicroRacer({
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
  const cfg = RACER_CONFIG[difficulty];
  const isEndless = mode === 'Endless';

  const [started, setStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [distance, setDistance] = useState(0);
  const [lives, setLives] = useState(cfg.lives);
  const [stars, setStars] = useState(0);
  const [done, setDone] = useState(false);

  const canvasRef = useRef(null);
  const playerLaneRef = useRef(Math.floor(cfg.lanes / 2));
  const visualXRef = useRef(Math.floor(cfg.lanes / 2));
  const entitiesRef = useRef([]);
  const roadOffsetRef = useRef(0);
  const spawnTimerRef = useRef(0);
  const lastBlockedRef = useRef(-1);
  const distRef = useRef(0);
  const scoreRef = useRef(0);
  const livesRef = useRef(cfg.lives);
  const starsRef = useRef(0);
  const invulnRef = useRef(0);
  const lastPuSeqRef = useRef(null);

  const timer = useGameTimer({ running: started && !done, paused });

  const finishRun = useCallback(
    (won) => {
      setDone(true);
      onComplete({
        rawScore: Math.round(scoreRef.current),
        completed: true,
        won,
        accuracy: null,
        durationSec: timer.elapsedSec,
        meta: { distance: Math.round(distRef.current), stars: starsRef.current },
      });
    },
    [onComplete, timer.elapsedSec]
  );

  useEffect(() => {
    onHudUpdate({
      score: Math.round(score),
      timerDisplay: `${timer.displayElapsed}s`,
      timerLabel: 'Time',
      progressLabel: started
        ? `${Math.round(distance)}m${isEndless ? '' : ` / ${cfg.targetDist}m`} · Stars ${stars}`
        : `${cfg.lanes} Lanes · ${cfg.lives} Hull`,
    });
  }, [score, timer.displayElapsed, started, distance, isEndless, cfg.targetDist, cfg.lanes, cfg.lives, stars, onHudUpdate]);

  const shiftLane = useCallback(
    (delta) => {
      if (!started || done || paused) return;
      const next = Math.max(0, Math.min(cfg.lanes - 1, playerLaneRef.current + delta));
      if (next !== playerLaneRef.current) {
        playerLaneRef.current = next;
        playSfx('click');
      }
    },
    [started, done, paused, cfg.lanes, playSfx]
  );

  useEffect(() => {
    if (!started || done || paused) return;
    const onKey = (e) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        e.preventDefault();
        shiftLane(-1);
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault();
        shiftLane(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, done, paused, shiftLane]);

  // Power-Up: Bump Guard (+1 shield/life)
  useEffect(() => {
    if (!powerUpSignal || powerUpSignal.id !== 'mr-shield') return;
    if (powerUpSignal.seq === lastPuSeqRef.current) return;
    lastPuSeqRef.current = powerUpSignal.seq;
    livesRef.current += 1;
    setLives(livesRef.current);
  }, [powerUpSignal]);

  // Canvas loop
  useEffect(() => {
    if (!started || done || paused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    let last = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const W = canvas.width;
      const H = canvas.height;
      const roadW = Math.min(340, W * 0.72);
      const roadX = (W - roadW) / 2;
      const laneW = roadW / cfg.lanes;

      const speedRamp = 1 + Math.min(0.85, distRef.current / 2200);
      const speed = cfg.baseSpeed * speedRamp;

      distRef.current += speed * dt * 0.16;
      scoreRef.current += speed * dt * 0.08 * cfg.mult * (1 + starsRef.current * 0.03);
      roadOffsetRef.current = (roadOffsetRef.current + speed * dt) % 64;
      if (invulnRef.current > 0) invulnRef.current = Math.max(0, invulnRef.current - dt);

      // Smooth lane lerp
      visualXRef.current += (playerLaneRef.current - visualXRef.current) * Math.min(1, dt * 16);

      // Spawner
      spawnTimerRef.current += dt;
      const interval = Math.max(0.36, cfg.spawnInterval / (0.85 + speedRamp * 0.25));
      if (spawnTimerRef.current >= interval) {
        spawnTimerRef.current = 0;
        const ent = spawnTrafficEntity(cfg.lanes, lastBlockedRef.current);
        if (ent.kind !== 'star') lastBlockedRef.current = ent.lane;
        entitiesRef.current.push(ent);
      }

      // Draw shoulders & asphalt
      ctx.fillStyle = '#EFECE5';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#252528';
      ctx.fillRect(roadX, 0, roadW, H);
      ctx.fillStyle = '#8B70F5';
      ctx.fillRect(roadX - 5, 0, 5, H);
      ctx.fillRect(roadX + roadW, 0, 5, H);

      // Dashed lane dividers
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.setLineDash([28, 36]);
      ctx.lineDashOffset = -roadOffsetRef.current;
      for (let i = 1; i < cfg.lanes; i++) {
        const lx = roadX + i * laneW;
        ctx.beginPath();
        ctx.moveTo(lx, -64);
        ctx.lineTo(lx, H + 64);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Player hitbox
      const pW = laneW * 0.56;
      const pH = 60;
      const pCenterX = roadX + (visualXRef.current + 0.5) * laneW;
      const pX = pCenterX - pW / 2;
      const pY = H - pH - 28;

      // Update & draw entities
      let collided = false;
      entitiesRef.current = entitiesRef.current.filter((e) => {
        e.y += speed * e.speedFactor * dt;
        if (e.y > H + 90) return false;

        const ew = laneW * e.widthFactor;
        const ex = roadX + (e.lane + 0.5) * laneW - ew / 2;

        if (e.kind === 'star') {
          const cx = roadX + (e.lane + 0.5) * laneW;
          const cy = e.y + 13;
          ctx.fillStyle = '#FBBF24';
          ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 12px Poppins, sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('★', cx, cy + 1);
        } else if (e.kind === 'barrier') {
          ctx.fillStyle = '#D97706';
          ctx.beginPath(); ctx.roundRect(ex, e.y, ew, e.height, 6); ctx.fill();
          ctx.fillStyle = '#FEF3C7';
          ctx.fillRect(ex + 6, e.y + 9, ew - 12, 6);
        } else {
          ctx.fillStyle = e.kind === 'truck' ? '#52525B' : '#71717A';
          ctx.beginPath(); ctx.roundRect(ex, e.y, ew, e.height, 10); ctx.fill();
          ctx.fillStyle = '#3F3F46';
          ctx.beginPath(); ctx.roundRect(ex + 5, e.y + e.height - 20, ew - 10, 12, 4); ctx.fill();
        }

        // Collision AABB (slightly forgiving inset)
        const inset = 5;
        const hit =
          pX + inset < ex + ew - inset &&
          pX + pW - inset > ex + inset &&
          pY + inset < e.y + e.height - inset &&
          pY + pH - inset > e.y + inset;

        if (hit) {
          if (e.kind === 'star') {
            starsRef.current += 1;
            scoreRef.current += Math.round(55 * cfg.mult);
            setStars(starsRef.current);
            playSfx('racer-pickup');
            return false;
          } else if (invulnRef.current <= 0) {
            collided = true;
            return false;
          }
        }
        return true;
      });

      if (collided) {
        livesRef.current -= 1;
        invulnRef.current = 1.4;
        setLives(livesRef.current);
        playSfx('error');
        if (livesRef.current <= 0) {
          setScore(scoreRef.current);
          setDistance(distRef.current);
          finishRun(!isEndless && distRef.current >= cfg.targetDist);
          return;
        }
      }

      // Draw Player Car
      const blink = invulnRef.current > 0 && Math.floor(now / 90) % 2 === 0;
      if (!blink) {
        ctx.fillStyle = '#E11D48';
        ctx.beginPath(); ctx.roundRect(pX, pY, pW, pH, 11); ctx.fill();
        ctx.fillStyle = '#FFE4E6';
        ctx.beginPath(); ctx.roundRect(pX + 6, pY + 12, pW - 12, 16, 5); ctx.fill();
        ctx.fillStyle = '#8B70F5';
        ctx.fillRect(pX + pW / 2 - 3, pY + 32, 6, 18);
      }

      // Update React HUD lightly every frame
      setScore(scoreRef.current);
      setDistance(distRef.current);

      if (!isEndless && distRef.current >= cfg.targetDist) {
        finishRun(true);
        return;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [started, done, paused, cfg, isEndless, finishRun, playSfx]);

  const startGame = () => {
    playSfx('click');
    timer.reset();
    playerLaneRef.current = Math.floor(cfg.lanes / 2);
    visualXRef.current = playerLaneRef.current;
    entitiesRef.current = [];
    distRef.current = 0;
    scoreRef.current = 0;
    livesRef.current = cfg.lives;
    starsRef.current = 0;
    invulnRef.current = 0;
    spawnTimerRef.current = 0;
    setScore(0);
    setDistance(0);
    setLives(cfg.lives);
    setStars(0);
    setDone(false);
    setStarted(true);
  };

  if (!started) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-8">
        <div className="space-y-2 max-w-md">
          <Badge tone="accent">Sports & Racing</Badge>
          <h2 className="text-3xl font-bold text-[var(--text)]">Micro Racer</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {cfg.lanes} lanes · {cfg.lives} hull integrity · Collect golden stars (★) and dodge traffic to reach {isEndless ? 'your personal best' : `${cfg.targetDist}m`}.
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
          <Play size={16} fill="currentColor" /> Start Race
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3">
      <div className="flex items-center gap-3 text-xs">
        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--surface-muted)] border border-[var(--border)]">
          {Array.from({ length: Math.max(lives, cfg.lives) }).map((_, i) => (
            <Heart key={i} size={13} className={i < lives ? 'text-[var(--danger)] fill-[var(--danger)]' : 'text-[var(--border-strong)]'} />
          ))}
        </div>
        <Badge tone="warning">★ {stars}</Badge>
        <Badge tone="neutral">{Math.round(distance)}m</Badge>
        {lives > cfg.lives && <Badge tone="accent"><Shield size={11} /> Guard</Badge>}
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={390}
        className="w-full max-w-lg aspect-[4/3] rounded-3xl border border-[var(--border)] shadow-[var(--shadow-sm)]"
      />

      <div className="flex items-center gap-3">
        <Button variant="secondary" size="sm" onClick={() => shiftLane(-1)} aria-label="Steer left">
          <ArrowLeft size={16} /> Left
        </Button>
        <Button variant="secondary" size="sm" onClick={() => shiftLane(1)} aria-label="Steer right">
          Right <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  );
}
