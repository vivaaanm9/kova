import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { TRIVIA_CATEGORIES } from '../../data/trivia';
import { TRIVIA_CONFIG, buildTriviaRound } from './engine';
import { DifficultySelector } from '../../components/game-ui/GameUI';
import { Button, Badge, ProgressBar } from '../../components/common/UIPrimitives';
import { useGameTimer } from '../../hooks/useGameTimer';

export default function TriviaArena({
  game,
  difficulty,
  onDifficultyChange,
  paused,
  onHudUpdate,
  onComplete,
  powerUpSignal,
  playSfx,
}) {
  const cfg = TRIVIA_CONFIG[difficulty];
  const [category, setCategory] = useState('Mixed Arena');
  const [started, setStarted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null); // option index | 'timeout'
  const [eliminated, setEliminated] = useState([]);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [qRemaining, setQRemaining] = useState(cfg.secPerQ);
  const lastPuSeqRef = useRef(null);

  const q = questions[index];
  const timer = useGameTimer({ running: started && index < questions.length, paused });

  // Per-question countdown
  useEffect(() => {
    if (!started || paused || selected !== null || !q) return;
    const id = window.setInterval(() => {
      setQRemaining((prev) => {
        if (prev <= 1) {
          setSelected('timeout');
          setStreak(0);
          playSfx('error');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, paused, selected, q, playSfx]);

  useEffect(() => {
    onHudUpdate({
      score,
      timerDisplay: started ? `${qRemaining}s` : `${cfg.secPerQ}s/Q`,
      timerLabel: 'Question',
      progressLabel: started ? `Q${Math.min(index + 1, questions.length)}/${questions.length} · Streak ${streak}` : category,
    });
  }, [score, qRemaining, started, index, questions.length, streak, category, cfg.secPerQ, onHudUpdate]);

  // Power-Up: 50/50 Filter
  useEffect(() => {
    if (!powerUpSignal || powerUpSignal.id !== 'ta-fifty') return;
    if (powerUpSignal.seq === lastPuSeqRef.current) return;
    lastPuSeqRef.current = powerUpSignal.seq;
    if (!q || selected !== null) return;
    const wrongs = [0, 1, 2, 3].filter((i) => i !== q.answer);
    const toRemove = wrongs.sort(() => Math.random() - 0.5).slice(0, 2);
    setEliminated(toRemove);
  }, [powerUpSignal, q, selected]);

  const handleAnswer = useCallback(
    (optIdx) => {
      if (!started || paused || selected !== null || !q || eliminated.includes(optIdx)) return;
      setSelected(optIdx);
      if (optIdx === q.answer) {
        const nextStreak = streak + 1;
        const gained = Math.round((80 + qRemaining * 5 + nextStreak * 15) * cfg.mult);
        setCorrectCount((c) => c + 1);
        setStreak(nextStreak);
        setScore((s) => s + gained);
        playSfx('trivia-correct');
      } else {
        setStreak(0);
        playSfx('error');
      }
    },
    [started, paused, selected, q, eliminated, streak, qRemaining, cfg.mult, playSfx]
  );

  // Number keys 1–4
  useEffect(() => {
    if (!started || paused || selected !== null) return;
    const onKey = (e) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 4) handleAnswer(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, paused, selected, handleAnswer]);

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      const acc = Math.round((correctCount / questions.length) * 100);
      onComplete({
        rawScore: score,
        completed: true,
        won: acc >= 60,
        accuracy: acc,
        durationSec: timer.elapsedSec,
        meta: { category, correct: correctCount, total: questions.length },
      });
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
      setEliminated([]);
      setQRemaining(cfg.secPerQ);
      playSfx('click');
    }
  };

  const startGame = () => {
    playSfx('click');
    timer.reset();
    const list = buildTriviaRound({ category, difficulty });
    setQuestions(list);
    setIndex(0);
    setSelected(null);
    setEliminated([]);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setQRemaining(cfg.secPerQ);
    setStarted(true);
  };

  if (!started) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-6">
        <div className="space-y-2 max-w-md">
          <Badge tone="accent">Educational Quiz</Badge>
          <h2 className="text-3xl font-bold text-[var(--text)]">Trivia Arena</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {cfg.count} verified questions · {cfg.secPerQ}s per question · Instant explanations after every answer.
          </p>
        </div>
        <DifficultySelector value={difficulty} onChange={onDifficultyChange} difficulties={game.difficulties} />
        <div className="flex flex-wrap justify-center gap-2 max-w-2xl">
          {TRIVIA_CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                category === c
                  ? 'bg-[var(--text)] text-[var(--surface)] border-transparent'
                  : 'bg-[var(--surface-muted)] text-[var(--text-secondary)] border-[var(--border)] hover:text-[var(--text)]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <Button variant="dark" size="lg" onClick={startGame}>
          <Play size={16} fill="currentColor" /> Enter Arena
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-center max-w-2xl mx-auto w-full gap-5 py-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-medium text-[var(--text-secondary)]">
          <Badge tone="info">{q.category} · {q.difficulty}</Badge>
          <span>Question {index + 1} of {questions.length}</span>
        </div>
        <ProgressBar value={((qRemaining) / cfg.secPerQ) * 100} height="h-2" color={qRemaining <= 5 ? 'var(--danger)' : 'var(--accent)'} />
      </div>

      <h3 className="text-xl sm:text-2xl font-bold text-[var(--text)] leading-snug">{q.question}</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {q.options.map((opt, idx) => {
          const isElim = eliminated.includes(idx);
          const isCorrect = idx === q.answer;
          const isChosen = selected === idx;
          const showResult = selected !== null;

          let cls = 'bg-[var(--surface-muted)] border-[var(--border)] text-[var(--text)] hover:border-[var(--accent)]';
          if (showResult && isCorrect) cls = 'bg-[var(--success-soft)] border-[var(--success)] text-[var(--success)]';
          else if (showResult && isChosen && !isCorrect) cls = 'bg-[var(--danger-soft)] border-[var(--danger)] text-[var(--danger)]';
          else if (isElim) cls = 'opacity-30 line-through bg-[var(--bg-subtle)] border-[var(--border)]';

          return (
            <button
              key={idx}
              type="button"
              disabled={showResult || isElim || paused}
              onClick={() => handleAnswer(idx)}
              className={`p-4 rounded-2xl border-2 text-left text-sm font-medium flex items-center justify-between gap-2 transition-all cursor-pointer disabled:cursor-default ${cls}`}
            >
              <span className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold flex items-center justify-center shrink-0 text-[var(--text)]">
                  {idx + 1}
                </span>
                <span>{opt}</span>
              </span>
              {showResult && isCorrect && <CheckCircle2 size={17} className="shrink-0" />}
              {showResult && isChosen && !isCorrect && <XCircle size={17} className="shrink-0" />}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div className="p-4 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm text-[var(--text)]">
            <p className="font-semibold mb-0.5">
              {selected === q.answer ? 'Correct!' : selected === 'timeout' ? 'Time expired!' : 'Not quite right.'}
            </p>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{q.explanation}</p>
          </div>
          <Button variant="primary" size="sm" onClick={handleNext} className="shrink-0">
            {index + 1 >= questions.length ? 'Finish Quiz' : 'Next'} <ArrowRight size={14} />
          </Button>
        </div>
      )}
    </div>
  );
}
