import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Brain, ShieldCheck, Layers, ArrowRight } from 'lucide-react';
import { BRAND_CONFIG, BRAND_NAME_SUGGESTIONS } from '../../constants/brand';
import { GAMES, GAME_CATEGORIES } from '../../constants/games';
import { Button, Badge } from '../../components/common/UIPrimitives';

export function AboutPage() {
  const navigate = useNavigate();
  const originals = GAMES.filter((g) => g.isOriginal);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 pb-12 space-y-8">
      <div className="card-surface p-8 sm:p-10 space-y-4" style={{ backgroundImage: 'var(--hero-pattern)' }}>
        <Badge tone="accent">About {BRAND_CONFIG.name}</Badge>
        <h1 className="text-3xl sm:text-5xl font-bold text-[var(--text)] tracking-tight leading-tight">
          Play designed for clarity, craft, and quiet joy.
        </h1>
        <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
          {BRAND_CONFIG.name} brings together 11 handcrafted games across arcade reflexes, brain training, logic puzzles, vocabulary, strategy, and classics — free of cluttered menus, forced logins, or manipulative streaks.
        </p>
        <div className="pt-2">
          <Button variant="dark" onClick={() => navigate('/explore')}>
            Explore All 11 Games <ArrowRight size={15} />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[
          {
            icon: Brain,
            title: 'Entertainment Meets Growth',
            desc: 'Each game blends immediate responsiveness with measurable cognitive skills — memory, reaction speed, vocabulary, spatial planning, and deduction.',
          },
          {
            icon: ShieldCheck,
            title: 'Fair, Transparent Progression',
            desc: 'XP and coins are granted strictly for completed games. Power-ups remain optional and transparently record a −8% ranked leaderboard score adjustment.',
          },
          {
            icon: Layers,
            title: 'Modular & Local-First',
            desc: 'Every record, achievement, setting, and theme unlock persists safely in versioned local storage, structured cleanly behind service interfaces for future cloud sync.',
          },
          {
            icon: Sparkles,
            title: 'Minimalist Aesthetic',
            desc: 'Warm gallery cream surfaces, balanced typography, accessible high-contrast and reduced-motion modes, and calm synthesized soundscapes powered by Howler.js.',
          },
        ].map((item) => (
          <div key={item.title} className="card-surface p-6">
            <item.icon size={20} className="text-[var(--accent)] mb-3" />
            <h2 className="text-lg font-semibold text-[var(--text)]">{item.title}</h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="card-surface p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-semibold text-[var(--text)]">Original Game Concepts</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {originals.map((g) => (
            <button
              key={g.id}
              onClick={() => navigate(`/play/${g.id}`)}
              className="text-left p-4 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] hover:border-[var(--accent)] cursor-pointer transition-colors"
            >
              <Badge tone="accent" className="mb-2 text-[10px]">Original</Badge>
              <h3 className="text-sm font-semibold text-[var(--text)]">{g.name}</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{g.shortDescription}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="card-surface p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-semibold text-[var(--text)]">Game Categories</h2>
        <div className="flex flex-wrap gap-2">
          {GAME_CATEGORIES.filter((c) => c !== 'All Games').map((c) => (
            <Badge key={c} tone="neutral">{c}</Badge>
          ))}
        </div>
      </div>

      <div className="card-surface p-6 text-sm text-[var(--text-secondary)] space-y-2">
        <h3 className="font-semibold text-[var(--text)]">Brand Identity Explorations</h3>
        <p>
          Working name <strong className="text-[var(--text)]">{BRAND_CONFIG.name}</strong> was selected from 10 short, original one-word candidates (configurable in <code>src/constants/brand.js</code>):
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {BRAND_NAME_SUGGESTIONS.map((name) => (
            <Badge key={name} tone={name === BRAND_CONFIG.name ? 'dark' : 'neutral'}>{name}</Badge>
          ))}
        </div>
      </div>
    </div>
  );
}
