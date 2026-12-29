import React, { useState, useEffect, useMemo } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Settings,
  Coins,
  Menu,
  X,
  Save,
  Volume2,
  VolumeX,
  User,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { BrandLogo } from '../common/BrandLogo';
import { Button, Badge } from '../common/UIPrimitives';
import { useApp } from '../../contexts/AppContext';
import { GAMES } from '../../constants/games';
import { audioService } from '../../services/audio/audioService';

const PRIMARY_LINKS = [
  { to: '/home', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/explore?tab=categories', label: 'Categories' },
  { to: '/leaderboards', label: 'Leaderboards' },
  { to: '/store', label: 'Rewards' },
  { to: '/profile', label: 'Profile' },
];

export function TopNav() {
  const { state, levelData, setSearchOpen, updateSettings, saveProgressManually, hasUnsavedChanges } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setSearchOpen]);

  const isMuted = state.settings.globalMute;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/88 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button
          onClick={() => {
            audioService.play('click');
            navigate('/home');
          }}
          className="cursor-pointer shrink-0"
          aria-label="Go to home"
        >
          <BrandLogo size="sm" />
        </button>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {PRIMARY_LINKS.map((link) => {
            const active =
              link.to === '/explore?tab=categories'
                ? location.pathname === '/explore' && location.search.includes('categories')
                : link.to === '/explore'
                ? location.pathname === '/explore' && !location.search.includes('categories')
                : location.pathname === link.to;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => audioService.play('click')}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[var(--text)] text-[var(--surface)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {link.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => {
              audioService.play('click');
              setSearchOpen(true);
            }}
            aria-label="Search games"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-strong)] cursor-pointer transition-colors"
          >
            <Search size={15} />
            <span className="hidden xl:inline text-xs">Search</span>
            <kbd className="hidden xl:inline text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-muted)]">
              ⌘K
            </kbd>
          </button>

          <button
            onClick={() => navigate('/store')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)] hover:border-[var(--border-strong)] cursor-pointer"
            title="Available coins"
          >
            <Coins size={14} className="text-[var(--warning)]" />
            {state.playerWallet.coins.toLocaleString()}
          </button>

          <button
            onClick={() => navigate('/profile')}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-semibold cursor-pointer hover:opacity-90"
            title={`Level ${levelData.level} · ${levelData.title}`}
          >
            <span>Lv {levelData.level}</span>
          </button>

          <button
            onClick={() => saveProgressManually()}
            title={hasUnsavedChanges ? 'Save unsaved progress' : 'Save progress manually'}
            aria-label="Save progress"
            className={`hidden sm:inline-flex p-2 rounded-full border transition-colors cursor-pointer ${
              hasUnsavedChanges
                ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-soft)]'
                : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)]'
            }`}
          >
            <Save size={16} />
          </button>

          <button
            onClick={() => {
              audioService.unlockAndStartMusic();
              updateSettings({ globalMute: !isMuted });
            }}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            className="p-2 rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)] cursor-pointer"
          >
            {isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>

          <button
            onClick={() => {
              audioService.play('click');
              navigate('/settings');
            }}
            aria-label="Settings"
            className="p-2 rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)] cursor-pointer"
          >
            <Settings size={17} />
          </button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden p-2 rounded-full text-[var(--text)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden border-t border-[var(--border)] bg-[var(--surface)]"
          >
            <div className="px-4 py-4 flex flex-col gap-1">
              {PRIMARY_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className="px-3 py-2.5 rounded-xl text-sm font-medium text-[var(--text)] hover:bg-[var(--bg-subtle)] flex items-center justify-between"
                >
                  {link.label}
                  <ChevronRight size={15} className="text-[var(--text-muted)]" />
                </NavLink>
              ))}
              <div className="h-px bg-[var(--border)] my-2" />
              <div className="grid grid-cols-2 gap-2">
                <NavLink to="/statistics" className="px-3 py-2 rounded-xl text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text)]">Statistics</NavLink>
                <NavLink to="/achievements" className="px-3 py-2 rounded-xl text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text)]">Achievements</NavLink>
                <NavLink to="/history" className="px-3 py-2 rounded-xl text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text)]">Game History</NavLink>
                <NavLink to="/about" className="px-3 py-2 rounded-xl text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text)]">About</NavLink>
              </div>
              <div className="mt-3 flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <User size={13} /> {state.playerProfile.nickname || 'Guest Player'} · Lv {levelData.level}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Coins size={13} className="text-[var(--warning)]" /> {state.playerWallet.coins}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function SearchModal() {
  const { searchOpen, setSearchOpen } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const navigate = useNavigate();

  useEffect(() => {
    if (!searchOpen) {
      setQuery('');
      setCategory('All');
    }
  }, [searchOpen]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GAMES.filter((g) => {
      const catOk =
        category === 'All' ||
        (category === 'Original' ? g.isOriginal : g.category === category || g.tags.includes(category));
      if (!catOk) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.type.toLowerCase().includes(q) ||
        g.shortDescription.toLowerCase().includes(q) ||
        g.tags.some((t) => t.toLowerCase().includes(q)) ||
        g.difficulties.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setSearchOpen(false)} />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            className="relative z-10 w-full max-w-xl card-surface shadow-[var(--shadow-lg)] overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border)]">
              <Search size={18} className="text-[var(--text-muted)] shrink-0" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search games by name, category, type, or difficulty…"
                className="w-full bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] outline-none"
              />
              <button
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-[var(--border)] overflow-x-auto no-scrollbar">
              {['All', 'Original', 'Arcade', 'Brain and IQ', 'Puzzle', 'Reflex', 'Educational'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium shrink-0 cursor-pointer transition-colors ${
                    category === cat
                      ? 'bg-[var(--text)] text-[var(--surface)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="max-h-[340px] overflow-y-auto p-2">
              {matches.length === 0 ? (
                <div className="py-10 text-center text-sm text-[var(--text-secondary)]">
                  No games match “{query}”. Try searching for “Puzzle”, “Original”, or “Sudoku”.
                </div>
              ) : (
                matches.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => {
                      audioService.play('click');
                      setSearchOpen(false);
                      navigate(`/play/${g.id}`);
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[var(--bg-subtle)] flex items-center justify-between gap-3 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-[var(--text)]">{g.name}</span>
                        {g.isOriginal && (
                          <Badge tone="accent" className="text-[10px] py-0.5 px-1.5">
                            <Sparkles size={9} /> Original
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] truncate">{g.shortDescription}</p>
                    </div>
                    <span className="text-[11px] font-medium text-[var(--text-muted)] shrink-0">{g.category}</span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Footer() {
  const { saveProgressManually } = useApp();
  return (
    <footer className="mt-20 border-t border-[var(--border)] bg-[var(--surface-muted)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row justify-between gap-8">
        <div className="max-w-sm">
          <BrandLogo size="sm" />
          <p className="text-sm text-[var(--text-secondary)] mt-3 leading-relaxed">
            A minimalist, quietly competitive universe of 11 handcrafted games designed for focus, joy, and local mastery.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-10 gap-y-2 text-sm">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1">Play</p>
            <NavLink to="/home" className="text-[var(--text-secondary)] hover:text-[var(--text)]">Home</NavLink>
            <NavLink to="/explore" className="text-[var(--text-secondary)] hover:text-[var(--text)]">Explore Games</NavLink>
            <NavLink to="/leaderboards" className="text-[var(--text-secondary)] hover:text-[var(--text)]">Leaderboards</NavLink>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1">Progress</p>
            <NavLink to="/profile" className="text-[var(--text-secondary)] hover:text-[var(--text)]">Profile</NavLink>
            <NavLink to="/statistics" className="text-[var(--text-secondary)] hover:text-[var(--text)]">Statistics</NavLink>
            <NavLink to="/achievements" className="text-[var(--text-secondary)] hover:text-[var(--text)]">Achievements</NavLink>
            <NavLink to="/history" className="text-[var(--text-secondary)] hover:text-[var(--text)]">Game History</NavLink>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1">Platform</p>
            <NavLink to="/store" className="text-[var(--text-secondary)] hover:text-[var(--text)]">Reward Store</NavLink>
            <NavLink to="/settings" className="text-[var(--text-secondary)] hover:text-[var(--text)]">Settings</NavLink>
            <NavLink to="/about" className="text-[var(--text-secondary)] hover:text-[var(--text)]">About</NavLink>
            <button onClick={() => saveProgressManually()} className="text-left text-[var(--accent)] hover:underline cursor-pointer">
              Save Progress
            </button>
          </div>
        </div>
      </div>
      <div className="border-t border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-[var(--text-muted)]">
          <span>All records and leaderboards are stored locally in your browser.</span>
          <span>11 Handcrafted Games · Zero Account Required</span>
        </div>
      </div>
    </footer>
  );
}
