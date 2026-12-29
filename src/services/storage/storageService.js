/**
 * Centralized, versioned localStorage persistence layer.
 * Designed behind an async-ready repository interface so Firebase, Supabase,
 * or a custom REST backend can replace it without rewriting UI components.
 */
import { BRAND_CONFIG } from '../../constants/brand';

export const STORAGE_SCHEMA_VERSION = 1;
const STORAGE_KEY = `${BRAND_CONFIG.storagePrefix}state_v${STORAGE_SCHEMA_VERSION}`;

export function createInitialState() {
  return {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    lastSavedAt: null,
    playerProfile: {
      nickname: '',
      onboarded: false,
      enteredArcade: false,
      createdAt: new Date().toISOString(),
    },
    playerProgress: {
      totalXp: 0,
      completedGames: 0,
      totalGamesPlayed: 0,
      totalPlaytimeSec: 0,
    },
    playerWallet: {
      coins: 120, // modest welcome starter balance so players can test power-ups cleanly
      lifetimeCoinsEarned: 120,
      lifetimeCoinsSpent: 0,
    },
    achievements: {
      unlocked: {}, // { [achievementId]: { unlockedAt } }
    },
    gameHistory: [], // newest first
    gameStatistics: {
      byGame: {}, // { [gameId]: { plays, completions, wins, totalScore, bestScore, bestAdjustedScore, totalPlaytimeSec, totalAccuracy, accuracySamples, avgReactionMs, reactionSamples, lastPlayedAt } }
    },
    gameLeaderboards: {}, // { [gameId]: [{ id, nickname, difficulty, rawScore, powerUpsUsed, adjustmentPct, adjustedScore, accuracy, durationSec, completedAt, mode }] }
    purchasedItems: ['theme-cream', 'bg-clean', 'fx-classic'],
    purchaseHistory: [], // { id, itemId, name, price, purchasedAt }
    powerUpInventory: {
      'mm-hint': 1,
      'f2-undo': 1,
      'wd-reveal': 1,
      'ps-slow': 1,
      'sm-reveal': 1,
      'oe-shield': 1,
      'ta-fifty': 1,
      'rr-shield': 1,
      'mr-shield': 1,
      'ttt-hint': 1,
      'pb-clue': 1,
    },
    equippedItems: {
      theme: 'cream',
      background: 'clean',
      effect: 'classic',
    },
    settings: {
      musicEnabled: true,
      sfxEnabled: true,
      musicVolume: 0.28,
      sfxVolume: 0.65,
      globalMute: false,
      reducedMotion: false,
      highContrast: false,
      textSize: 'md',
    },
    tutorialProgress: {}, // { [gameId]: true }
    dailyChallengeState: {
      lastCompletedDate: null,
      completedDates: [],
    },
    rewardClaims: [], // prevents duplicate reward claims by runId
  };
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

/**
 * Validates and merges untrusted parsed data safely against the initial schema.
 * Never throws on corrupted or missing fields.
 */
export function validateAndMigrateState(raw) {
  const base = createInitialState();
  if (!isPlainObject(raw)) return base;

  const num = (v, fallback, min = 0) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(min, v) : fallback;

  const str = (v, fallback = '') => (typeof v === 'string' ? v : fallback);
  const bool = (v, fallback = false) => (typeof v === 'boolean' ? v : fallback);

  const pp = isPlainObject(raw.playerProfile) ? raw.playerProfile : {};
  const prog = isPlainObject(raw.playerProgress) ? raw.playerProgress : {};
  const wal = isPlainObject(raw.playerWallet) ? raw.playerWallet : {};
  const ach = isPlainObject(raw.achievements) ? raw.achievements : {};
  const stats = isPlainObject(raw.gameStatistics) ? raw.gameStatistics : {};
  const eq = isPlainObject(raw.equippedItems) ? raw.equippedItems : {};
  const set = isPlainObject(raw.settings) ? raw.settings : {};
  const daily = isPlainObject(raw.dailyChallengeState) ? raw.dailyChallengeState : {};

  return {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    lastSavedAt: str(raw.lastSavedAt, null) || null,
    playerProfile: {
      nickname: str(pp.nickname, '').slice(0, 24),
      onboarded: bool(pp.onboarded, false),
      enteredArcade: bool(pp.enteredArcade, false),
      createdAt: str(pp.createdAt, base.playerProfile.createdAt),
    },
    playerProgress: {
      totalXp: Math.floor(num(prog.totalXp, 0)),
      completedGames: Math.floor(num(prog.completedGames, 0)),
      totalGamesPlayed: Math.floor(num(prog.totalGamesPlayed, 0)),
      totalPlaytimeSec: Math.round(num(prog.totalPlaytimeSec, 0)),
    },
    playerWallet: {
      coins: Math.floor(num(wal.coins, base.playerWallet.coins, 0)), // never negative
      lifetimeCoinsEarned: Math.floor(num(wal.lifetimeCoinsEarned, base.playerWallet.lifetimeCoinsEarned, 0)),
      lifetimeCoinsSpent: Math.floor(num(wal.lifetimeCoinsSpent, 0, 0)),
    },
    achievements: {
      unlocked: isPlainObject(ach.unlocked) ? { ...ach.unlocked } : {},
    },
    gameHistory: Array.isArray(raw.gameHistory) ? raw.gameHistory.slice(0, 250) : [],
    gameStatistics: {
      byGame: isPlainObject(stats.byGame) ? { ...stats.byGame } : {},
    },
    gameLeaderboards: isPlainObject(raw.gameLeaderboards) ? { ...raw.gameLeaderboards } : {},
    purchasedItems: Array.isArray(raw.purchasedItems)
      ? Array.from(new Set([...base.purchasedItems, ...raw.purchasedItems.filter((x) => typeof x === 'string')]))
      : [...base.purchasedItems],
    purchaseHistory: Array.isArray(raw.purchaseHistory) ? raw.purchaseHistory.slice(0, 150) : [],
    powerUpInventory: isPlainObject(raw.powerUpInventory)
      ? { ...base.powerUpInventory, ...Object.fromEntries(Object.entries(raw.powerUpInventory).map(([k, v]) => [k, Math.max(0, Math.floor(num(v, 0)))])) }
      : { ...base.powerUpInventory },
    equippedItems: {
      theme: str(eq.theme, 'cream'),
      background: str(eq.background, 'clean'),
      effect: str(eq.effect, 'classic'),
    },
    settings: {
      musicEnabled: bool(set.musicEnabled, true),
      sfxEnabled: bool(set.sfxEnabled, true),
      musicVolume: Math.min(1, num(set.musicVolume, 0.28, 0)),
      sfxVolume: Math.min(1, num(set.sfxVolume, 0.65, 0)),
      globalMute: bool(set.globalMute, false),
      reducedMotion: bool(set.reducedMotion, false),
      highContrast: bool(set.highContrast, false),
      textSize: ['sm', 'md', 'lg'].includes(set.textSize) ? set.textSize : 'md',
    },
    tutorialProgress: isPlainObject(raw.tutorialProgress) ? { ...raw.tutorialProgress } : {},
    dailyChallengeState: {
      lastCompletedDate: str(daily.lastCompletedDate, null) || null,
      completedDates: Array.isArray(daily.completedDates) ? daily.completedDates.slice(-90) : [],
    },
    rewardClaims: Array.isArray(raw.rewardClaims) ? raw.rewardClaims.slice(-300) : [],
  };
}

export const storageService = {
  load() {
    try {
      const rawText = window.localStorage.getItem(STORAGE_KEY);
      if (!rawText) return createInitialState();
      const parsed = JSON.parse(rawText);
      return validateAndMigrateState(parsed);
    } catch {
      return createInitialState();
    }
  },

  save(state) {
    try {
      const next = {
        ...state,
        schemaVersion: STORAGE_SCHEMA_VERSION,
        lastSavedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return { ok: true, savedAt: next.lastSavedAt };
    } catch (err) {
      return { ok: false, error: err?.message || 'Storage quota exceeded' };
    }
  },

  reset() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage removal errors
    }
    const fresh = createInitialState();
    this.save(fresh);
    return fresh;
  },

  exportJson(state) {
    return JSON.stringify(state, null, 2);
  },
};
