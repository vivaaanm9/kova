import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Clock } from 'lucide-react';
import { STRIKE_CONFIG, spawnTarget } from './engine';
import { DifficultySelector } from '../../components/game-ui/GameUI';
import { Button, Badge } from '../../components/common/UIPrimitives';
import { useGameTimer } from '../../hooks/useGameTimer';

export default function PrecisionStrike({
  game,
  difficulty,
  onDifficultyChange,
  paused,
  onHudUpdate,
  onComplete,
  powerUpSignal,
  playSfx,
}) {
  const cfg = STRIKE_CONFIG[difficulty];
  const [started, setStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [combo, setCombo] = useState(0);
  const [slowRemaining, setSlowRemaining] = useState(0);
  const [done, setDone] = useState(false);

  const canvasRef = useRef(null);
  const targetsRef = useRef([]);
  const particlesRef = useRef([]);
  const scoreRef = useRef(0);
  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const comboRef = useRef(0);
  const slowRef = useRef(0);
  const spawnAccumRef = useRef(0);
  const lastPuSeqRef = useRef(null);

  const finishRun = useCallback(() => {
    setDone(true);
    const total = hitsRef.current + missesRef.current;
    const accuracy = total > 0 ? Math.round((hitsRef.current / total) * 100) : 0;
    onComplete({
      rawScore: scoreRef.current,
      completed: true,
      won: hitsRef.current >= Math.round(cfg.durationSec * 0.35),
      accuracy,
      durationSec: cfg.durationSec,
      meta: { hits: hitsRef.current, misses: missesRef.current },
    });
  }, [onComplete, cfg.durationSec]);

  const timer = useGameTimer({
    running: started && !done,
    paused,
    countdownFrom: cfg.durationSec,
    onExpire: finishRun,
  });

  useEffect(() => {
    const total = hits + misses;
    const acc = total > 0 ? Math.round((hits / total) * 100) : 100;
    onHudUpdate({
      score,
      timerDisplay: `${started ? timer.displayRemaining : cfg.durationSec}s`,
      timerLabel: 'Left',
      progressLabel: started ? `Combo ×${1 + Math.min(4, Math.floor(combo / 3))} · Acc ${acc}%` : `${cfg.durationSec}s Timed Wave`,
    });
  }, [score, hits, misses, combo, started, timer.displayRemaining, cfg.durationSec, onHudUpdate]);

  // Power-Up: Time Dilation
  useEffect(() => {
    if (!powerUpSignal || powerUpSignal.id !== 'ps-slow') return;
    if (powerUpSignal.seq === lastPuSeqRef.current) return;
    lastPuSeqRef.current = powerUpSignal.seq;
    slowRef.current = 6.0;
    setSlowRemaining(6);
  }, [powerUpSignal]);

  // Main Canvas animation loop
  useEffect(() => {
    if (!started || done || paused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    let last = performance.now();

    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = canvas.width;
      const h = canvas.height;

      if (slowRef.current > 0) {
        slowRef.current = Math.max(0, slowRef.current - dt);
        setSlowRemaining(Math.ceil(slowRef.current));
      }
      const timeScale = slowRef.current > 0 ? 0.38 : 1;

      // Spawn new targets
      spawnAccumRef.current += dt;
      if (targetsRef.current.length < cfg.maxTargets && spawnAccumRef.current >= 0.48) {
        spawnAccumRef.current = 0;
        targetsRef.current.push(spawnTarget(w, h, cfg));
      }

      // Clear background
      ctx.fillStyle = '#FAF8F4';
      ctx.fillRect(0, 0, w, h);

      // Subtle crosshair grid
      ctx.strokeStyle = 'rgba(220, 214, 204, 0.55)';
      ctx.lineWidth = 1;
      for (let gx = 60; gx < w; gx += 60) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
      }
      for (let gy = 60; gy < h; gy += 60) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }

      // Update & draw targets
      targetsRef.current = targetsRef.current.filter((t) => {
        t.life -= dt * timeScale;
        if (t.life <= 0) return false;
        t.x += t.vx * dt * timeScale;
        t.y += t.vy * dt * timeScale;
        if (t.x < t.radius || t.x > w - t.radius) {
          t.vx *= -1;
          t.x = Math.max(t.radius, Math.min(w - t.radius, t.x));
        }
        if (t.y < t.radius || t.y > h - t.radius) {
          t.vy *= -1;
          t.y = Math.max(t.radius, Math.min(h - t.radius, t.y));
        }

        const lifePct = Math.max(0.25, t.life / t.maxLife);
        const r = t.radius * (0.7 + 0.3 * lifePct);

        if (t.type === 'standard') {
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#8B70F5';
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(t.x, t.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#8B70F5';
          ctx.beginPath(); ctx.arc(t.x, t.y, r * 0.42, 0, Math.PI * 2); ctx.fill();
        } else if (t.type === 'bonus') {
          ctx.fillStyle = '#D97706';
          ctx.strokeStyle = '#FDE68A';
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(t.x, t.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 13px Poppins, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('★', t.x, t.y + 1);
        } else {
          ctx.fillStyle = '#DC2626';
          ctx.beginPath(); ctx.arc(t.x, t.y, r, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(t.x - 7, t.y - 7); ctx.lineTo(t.x + 7, t.y + 7);
          ctx.moveTo(t.x + 7, t.y - 7); ctx.lineTo(t.x - 7, t.y + 7);
          ctx.stroke();
        }
        return true;
      });

      // Update & draw hit particles
      particlesRef.current = particlesRef.current.filter((p) => {
        p.life -= dt;
        if (p.life <= 0) return false;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = Math.max(0, p.life / 0.35);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        return true;
      });

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [started, done, paused, cfg]);

  const spawnBurst = (x, y, color) => {
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      particlesRef.current.push({ x, y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, life: 0.35, color });
    }
  };

  const handleCanvasClick = (e) => {
    if (!started || done || paused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    const hitIdx = targetsRef.current.findIndex((t) => Math.hypot(t.x - x, t.y - y) <= t.radius + 6);
    if (hitIdx === -1) {
      missesRef.current += 1;
      comboRef.current = 0;
      setMisses(missesRef.current);
      setCombo(0);
      playSfx('error');
      return;
    }

    const target = targetsRef.current[hitIdx];
    targetsRef.current.splice(hitIdx, 1);

    if (target.type === 'penalty') {
      missesRef.current += 1;
      comboRef.current = 0;
      scoreRef.current = Math.max(0, scoreRef.current - 50);
      setMisses(missesRef.current);
      setCombo(0);
      setScore(scoreRef.current);
      spawnBurst(target.x, target.y, '#DC2626');
      playSfx('error');
    } else {
      hitsRef.current += 1;
      comboRef.current += 1;
      const mult = 1 + Math.min(4, Math.floor(comboRef.current / 3));
      const base = target.type === 'bonus' ? 60 : 25;
      scoreRef.current += Math.round(base * mult * cfg.mult);
      setHits(hitsRef.current);
      setCombo(comboRef.current);
      setScore(scoreRef.current);
      spawnBurst(target.x, target.y, target.type === 'bonus' ? '#D97706' : '#8B70F5');
      playSfx('strike-hit');
    }
  };

  const startGame = () => {
    playSfx('click');
    timer.reset();
    targetsRef.current = [];
    particlesRef.current = [];
    scoreRef.current = 0;
    hitsRef.current = 0;
    missesRef.current = 0;
    comboRef.current = 0;
    slowRef.current = 0;
    setScore(0);
    setHits(0);
    setMisses(0);
    setCombo(0);
    setSlowRemaining(0);
    setDone(false);
    setStarted(true);
  };

  if (!started) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-8">
        <div className="space-y-2 max-w-md">
          <Badge tone="accent">Arcade & Action</Badge>
          <h2 className="text-3xl font-bold text-[var(--text)]">Precision Strike</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Hit violet rings and golden stars (★) while avoiding red penalty X nodes for {cfg.durationSec} seconds.
          </p>
        </div>
        <DifficultySelector value={difficulty} onChange={onDifficultyChange} difficulties={game.difficulties} />
        <Button variant="dark" size="lg" onClick={startGame}>
          <Play size={16} fill="currentColor" /> Start Wave
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <Badge tone="success">Hits: {hits}</Badge>
        <Badge tone="danger">Misses: {misses}</Badge>
        <Badge tone="accent">Streak: {combo}</Badge>
        {slowRemaining > 0 && (
          <Badge tone="info"><Clock size={11} /> Slow Motion {slowRemaining}s</Badge>
        )}
      </div>

      <canvas
        ref={canvasRef}
        width={760}
        height={400}
        onPointerDown={handleCanvasClick}
        className="w-full max-w-3xl aspect-[19/10] rounded-3xl border border-[var(--border)] cursor-crosshair shadow-[var(--shadow-sm)] touch-none"
      />
    </div>
  );
}
