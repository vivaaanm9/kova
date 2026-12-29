import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ArrowRight, Sparkles, Trophy, Brain, Gamepad2 } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { Button } from '../../components/common/UIPrimitives';
import { useApp } from '../../contexts/AppContext';
import { BRAND_CONFIG } from '../../constants/brand';

export function WelcomePage() {
  const { state, enterArcade, updateNickname, skipOnboarding } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(state.playerProfile.enteredArcade ? 'nickname' : 'hero');
  const [nicknameInput, setNicknameInput] = useState(state.playerProfile.nickname || '');
  const orbRef = useRef(null);

  useEffect(() => {
    if (state.settings.reducedMotion || !orbRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to('.welcome-float', {
        y: -14,
        rotation: 2,
        duration: 4.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        stagger: 0.4,
      });
    }, orbRef);
    return () => ctx.revert();
  }, [state.settings.reducedMotion]);

  const handleEnter = () => {
    enterArcade();
    if (state.playerProfile.onboarded) {
      navigate('/home');
    } else {
      setStep('nickname');
    }
  };

  const handleSaveNickname = (e) => {
    e.preventDefault();
    updateNickname(nicknameInput);
    navigate('/home');
  };

  const handleSkip = () => {
    skipOnboarding();
    navigate('/home');
  };

  return (
    <div
      ref={orbRef}
      className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center px-4 py-12"
      style={{ backgroundImage: 'var(--hero-pattern)' }}
    >
      {/* Subtle geometric ambient shapes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="welcome-float absolute -top-20 -right-16 w-80 h-80 rounded-full border border-[var(--border-strong)]/60 opacity-70" />
        <div className="welcome-float absolute top-[18%] left-[8%] w-16 h-16 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/20 rotate-12 opacity-80" />
        <div className="welcome-float absolute bottom-[14%] right-[12%] w-20 h-20 rounded-full bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-md)] opacity-90" />
        <div className="welcome-float absolute -bottom-24 -left-20 w-96 h-96 rounded-full border border-[var(--accent)]/15" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-2xl w-full text-center"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-xs font-medium text-[var(--text-secondary)] shadow-[var(--shadow-sm)] mb-8">
          <Sparkles size={13} className="text-[var(--accent)]" />
          11 Handcrafted Games · Zero Sign-Up Required
        </div>

        <div className="flex justify-center mb-6">
          <BrandLogo size="lg" />
        </div>

        {step === 'hero' ? (
          <>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-[var(--text)] leading-[1.08]">
              Play with focus.
              <br />
              <span className="text-[var(--accent)]">Master every craft.</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[var(--text-secondary)] max-w-lg mx-auto leading-relaxed">
              {BRAND_CONFIG.tagline} Explore arcade reflexes, brain puzzles, word deduction, strategy, and original games in one calm, responsive space.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button variant="dark" size="lg" onClick={handleEnter} className="min-w-[200px]">
                Enter Arcade <ArrowRight size={18} />
              </Button>
            </div>

            <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
              {[
                { icon: Gamepad2, title: '11 Complete Games', desc: 'Original concepts alongside refined classics, each with real engines.' },
                { icon: Brain, title: 'Skill & Learning', desc: 'Built for memory, deduction, reflexes, knowledge, and spatial calm.' },
                { icon: Trophy, title: 'Local Mastery', desc: 'Transparent scoring, personal bests, achievements, and reward store.' },
              ].map((feat) => (
                <div key={feat.title} className="card-surface p-4 bg-[var(--surface)]/90 backdrop-blur-sm">
                  <feat.icon size={18} className="text-[var(--accent)] mb-2" />
                  <h3 className="text-sm font-semibold text-[var(--text)]">{feat.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{feat.desc}</p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="card-surface max-w-md mx-auto p-7 text-left shadow-[var(--shadow-lg)] mt-4"
          >
            <h2 className="text-2xl font-bold text-[var(--text)]">Welcome to {BRAND_CONFIG.name}</h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
              Every game is unlocked right away. Optionally add a nickname for your local leaderboards — no login or account needed.
            </p>
            <form onSubmit={handleSaveNickname} className="mt-5 space-y-4">
              <div>
                <label htmlFor="nickname-input" className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)] mb-1.5">
                  Player Nickname (Optional)
                </label>
                <input
                  id="nickname-input"
                  type="text"
                  maxLength={24}
                  autoFocus
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  placeholder="e.g. Alex, Nova, Tactician…"
                  className="w-full px-4 py-3 rounded-[var(--radius-control)] bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] outline-none"
                />
              </div>
              <div className="flex items-center gap-2.5">
                <Button type="submit" variant="primary" className="flex-1">
                  Enter Universe <ArrowRight size={15} />
                </Button>
                <Button type="button" variant="ghost" onClick={handleSkip}>
                  Skip
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
