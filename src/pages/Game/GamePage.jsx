import React, { Suspense, useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, Trophy, Sparkles, ArrowLeft } from 'lucide-react';
import { GAMES_BY_ID } from '../../constants/games';
import { useApp } from '../../contexts/AppContext';
import { GAME_COMPONENTS } from '../../games/registry';
import {
  GameHUD,
  PauseOverlay,
  TutorialModal,
  ResultsModal,
  PowerUpBar,
} from '../../components/game-ui/GameUI';
import { Button, Badge } from '../../components/common/UIPrimitives';
import { audioService } from '../../services/audio/audioService';
import { leaderboardService } from '../../services/leaderboard/leaderboardService';

export function GamePage() {
  const { gameId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    state,
    updateSettings,
    markTutorialCompleted,
    consumePowerUp,
    recordGameResult,
  } = useApp();

  const game = GAMES_BY_ID[gameId];
  const GameComponent = game ? GAME_COMPONENTS[gameId] : null;

  const initialDiff = game?.difficulties.includes(searchParams.get('difficulty'))
    ? searchParams.get('difficulty')
    : 'Easy';

  const [difficulty, setDifficulty] = useState(initialDiff);
  const [mode, setMode] = useState(game?.modes?.[0] || 'Single Player');
  const [sessionKey, setSessionKey] = useState(0);
  const [runId, setRunId] = useState(() => `run_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const [paused, setPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [timerDisplay, setTimerDisplay] = useState('0s');
  const [timerLabel, setTimerLabel] = useState('Time');
  const [progressLabel, setProgressLabel] = useState('');
  const [powerUpsUsed, setPowerUpsUsed] = useState([]);
  const [powerUpSignal, setPowerUpSignal] = useState(null); // { id, seq }
  const [showTutorial, setShowTutorial] = useState(false);
  const [result, setResult] = useState(null);
  const completedRef = useRef(false);

  // Reset cleanly whenever switching to a new game
  useEffect(() => {
    if (!game) return;
    setDifficulty(
      game.difficulties.includes(searchParams.get('difficulty'))
        ? searchParams.get('difficulty')
        : 'Easy'
    );
    setMode(game.modes?.[0] || 'Single Player');
    setPaused(false);
    setScore(0);
    setTimerDisplay('0s');
    setTimerLabel('Time');
    setProgressLabel('');
    setPowerUpsUsed([]);
    setPowerUpSignal(null);
    setResult(null);
    completedRef.current = false;
    setRunId(`run_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
    setSessionKey((k) => k + 1);

    // Pause background music softly? Keep consistent BGM per spec, unlocked cleanly
    audioService.unlockAndStartMusic();

    if (!state.tutorialProgress?.[game.id]) {
      setShowTutorial(true);
    } else {
      setShowTutorial(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId]);

  // Pause audio cue when paused
  useEffect(() => {
    if (paused) audioService.pauseMusic();
    else audioService.resumeMusic();
    return () => audioService.resumeMusic();
  }, [paused]);

  // Keyboard shortcut: P or Escape toggles pause (when not in tutorial/results)
  useEffect(() => {
    const onKey = (e) => {
      if (showTutorial || result) return;
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        if (document.activeElement?.tagName === 'INPUT') return;
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showTutorial, result]);

  const handleRestart = useCallback(() => {
    audioService.play('click');
    setPaused(false);
    setScore(0);
    setTimerDisplay('0s');
    setProgressLabel('');
    setPowerUpsUsed([]);
    setPowerUpSignal(null);
    setResult(null);
    completedRef.current = false;
    setRunId(`run_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
    setSessionKey((k) => k + 1);
  }, []);

  const handleExit = useCallback(() => {
    audioService.stopAllSfx();
    audioService.resumeMusic();
    audioService.play('click');
    navigate('/home');
  }, [navigate]);

  const handleHudUpdate = useCallback((patch) => {
    if (patch.score !== undefined) setScore(patch.score);
    if (patch.timerDisplay !== undefined) setTimerDisplay(patch.timerDisplay);
    if (patch.timerLabel !== undefined) setTimerLabel(patch.timerLabel);
    if (patch.progressLabel !== undefined) setProgressLabel(patch.progressLabel);
  }, []);

  const handleGameComplete = useCallback(
    (payload) => {
      if (completedRef.current) return;
      completedRef.current = true;
      setPaused(false);
      const outcome = recordGameResult({
        runId,
        gameId: game.id,
        difficulty,
        mode,
        powerUpsUsed,
        ...payload,
      });
      if (outcome) setResult(outcome);
    },
    [recordGameResult, runId, game, difficulty, mode, powerUpsUsed]
  );

  const handleTriggerPowerUp = useCallback(
    (pu) => {
      if (paused || result || showTutorial) return;
      const res = consumePowerUp(pu.id, pu.cost);
      if (res.ok) {
        setPowerUpsUsed((prev) => [...prev, pu.id]);
        setPowerUpSignal({ id: pu.id, seq: Date.now() });
      }
    },
    [paused, result, showTutorial, consumePowerUp]
  );

  if (!game || !GameComponent) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[var(--text)]">Game Not Found</h1>
        <p className="text-sm text-[var(--text-secondary)]">That game does not exist in the Kova universe.</p>
        <Button variant="primary" onClick={() => navigate('/explore')}>
          <ArrowLeft size={15} /> Back to Explore
        </Button>
      </div>
    );
  }

  const bestForDiff = leaderboardService.getBestForGame(state.gameLeaderboards, game.id, difficulty);

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 pt-5 pb-12">
      <GameHUD
        game={game}
        score={score}
        timerDisplay={timerDisplay}
        timerLabel={timerLabel}
        progressLabel={progressLabel || `${difficulty} · ${mode}`}
        powerUpsUsedCount={powerUpsUsed.length}
        isPaused={paused}
        onPause={() => setPaused((p) => !p)}
        onOpenTutorial={() => {
          setPaused(true);
          setShowTutorial(true);
        }}
        onExit={handleExit}
        isMuted={state.settings.globalMute}
        onToggleMute={() => updateSettings({ globalMute: !state.settings.globalMute })}
        playerCoins={state.playerWallet.coins}
        extraBadges={
          bestForDiff ? (
            <Badge tone="neutral" className="hidden xl:inline-flex">
              <Trophy size={11} className="text-[var(--warning)]" /> Best {bestForDiff.adjustedScore.toLocaleString()}
            </Badge>
          ) : null
        }
      />

      {/* Focused Game Stage */}
      <div className="relative card-surface p-4 sm:p-6 min-h-[470px] flex flex-col">
        <PauseOverlay
          open={paused && !showTutorial && !result}
          onResume={() => setPaused(false)}
          onRestart={handleRestart}
          onExit={handleExit}
        />

        <Suspense
          fallback={
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-[var(--text-secondary)] py-20">
              <Loader2 size={28} className="animate-spin text-[var(--accent)]" />
              <p className="text-sm font-medium">Loading {game.name}…</p>
            </div>
          }
        >
          <GameComponent
            key={`${game.id}_${sessionKey}`}
            game={game}
            difficulty={difficulty}
            onDifficultyChange={setDifficulty}
            mode={mode}
            onModeChange={setMode}
            paused={paused || showTutorial || Boolean(result)}
            onHudUpdate={handleHudUpdate}
            onComplete={handleGameComplete}
            onRestart={handleRestart}
            powerUpSignal={powerUpSignal}
            playSfx={(name) => audioService.play(name || game.sfx)}
          />
        </Suspense>
      </div>

      {/* Power-up bar */}
      <PowerUpBar
        powerUps={game.powerUps}
        inventory={state.powerUpInventory}
        coins={state.playerWallet.coins}
        onTrigger={handleTriggerPowerUp}
        disabled={paused || showTutorial || Boolean(result)}
      />

      {/* Controls footer strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)] px-1">
        <span><strong className="text-[var(--text-secondary)]">Controls:</strong> {game.controls}</span>
        <span className="inline-flex items-center gap-1">
          <Sparkles size={12} className="text-[var(--accent)]" /> Press <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text)]">P</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text)]">Esc</kbd> to pause
        </span>
      </div>

      <TutorialModal
        open={showTutorial}
        game={game}
        onStart={() => {
          markTutorialCompleted(game.id);
          setShowTutorial(false);
          setPaused(false);
        }}
        onClose={() => {
          markTutorialCompleted(game.id);
          setShowTutorial(false);
          setPaused(false);
        }}
      />

      <ResultsModal
        result={result}
        game={game}
        onReplay={handleRestart}
        onExit={handleExit}
      />
    </div>
  );
}
