import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { storageService } from '../services/storage/storageService';
import { audioService } from '../services/audio/audioService';
import { computeAdjustedScore, getPerformanceRating } from '../services/scoring/scoringService';
import { calculateGameRewards, checkLevelUp } from '../services/rewards/rewardService';
import { evaluateAchievements } from '../services/achievements/achievementService';
import { leaderboardService } from '../services/leaderboard/leaderboardService';
import { getDailyChallenge, getTodayKey } from '../services/analytics/analyticsService';
import { getLevelFromXp } from '../constants/progression';
import { GAMES_BY_ID } from '../constants/games';
import { STORE_ITEMS } from '../constants/store';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(() => storageService.load());
  const [toasts, setToasts] = useState([]);
  const [celebration, setCelebration] = useState(null); // { type: 'levelup' | 'achievement', title, subtitle, meta }
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Apply theme, background texture, and accessibility attributes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', state.equippedItems?.theme || 'cream');
    root.setAttribute('data-bg-style', state.equippedItems?.background || 'clean');
    root.setAttribute('data-high-contrast', state.settings?.highContrast ? 'true' : 'false');
    root.setAttribute('data-reduced-motion', state.settings?.reducedMotion ? 'true' : 'false');
    root.setAttribute('data-text-size', state.settings?.textSize || 'md');
    audioService.applySettings(state.settings);
  }, [state.equippedItems, state.settings]);

  // Persist helper — saves immediately on commits so browser refreshes never lose real game progress,
  // while also exposing an explicit manual Save Progress button per spec.
  const commitState = useCallback((updater, { autoSave = true } = {}) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (autoSave) {
        storageService.save(next);
        setHasUnsavedChanges(false);
      } else {
        setHasUnsavedChanges(true);
      }
      return next;
    });
  }, []);

  const pushToast = useCallback((message, tone = 'info', duration = 3400) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const dismissCelebration = useCallback(() => {
    setCelebration(null);
  }, []);

  const saveProgressManually = useCallback(() => {
    const res = storageService.save(stateRef.current);
    if (res.ok) {
      setState((prev) => ({ ...prev, lastSavedAt: res.savedAt }));
      setHasUnsavedChanges(false);
      audioService.play('click');
      pushToast('Progress saved safely to local storage.', 'success');
    } else {
      pushToast(`Save failed: ${res.error}`, 'danger');
    }
    return res;
  }, [pushToast]);

  const resetAllData = useCallback(() => {
    const fresh = storageService.reset();
    setState(fresh);
    setHasUnsavedChanges(false);
    setCelebration(null);
    pushToast('All local progress and records have been reset.', 'warning');
  }, [pushToast]);

  const enterArcade = useCallback(() => {
    audioService.unlockAndStartMusic();
    audioService.play('click');
    commitState((prev) => ({
      ...prev,
      playerProfile: {
        ...prev.playerProfile,
        enteredArcade: true,
      },
    }));
  }, [commitState]);

  const updateNickname = useCallback((nickname) => {
    const clean = (nickname || '').trim().slice(0, 24);
    commitState((prev) => {
      const next = {
        ...prev,
        playerProfile: {
          ...prev.playerProfile,
          nickname: clean,
          onboarded: true,
        },
      };
      const { newlyUnlocked } = evaluateAchievements(next);
      if (newlyUnlocked.length > 0) {
        const now = new Date().toISOString();
        const unlocked = { ...next.achievements.unlocked };
        let bonusCoins = 0;
        let bonusXp = 0;
        newlyUnlocked.forEach((a) => {
          unlocked[a.id] = { unlockedAt: now };
          bonusCoins += a.rewardCoins || 0;
          bonusXp += a.rewardXp || 0;
        });
        next.achievements = { unlocked };
        next.playerWallet = {
          ...next.playerWallet,
          coins: Math.max(0, next.playerWallet.coins + bonusCoins),
          lifetimeCoinsEarned: next.playerWallet.lifetimeCoinsEarned + bonusCoins,
        };
        next.playerProgress = {
          ...next.playerProgress,
          totalXp: next.playerProgress.totalXp + bonusXp,
        };
        window.setTimeout(() => {
          audioService.play('achievement');
          pushToast(`Achievement Unlocked: ${newlyUnlocked[0].name}!`, 'accent');
        }, 120);
      }
      return next;
    });
  }, [commitState, pushToast]);

  const skipOnboarding = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      playerProfile: {
        ...prev.playerProfile,
        onboarded: true,
        enteredArcade: true,
      },
    }));
  }, [commitState]);

  const updateSettings = useCallback((patch) => {
    commitState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  }, [commitState]);

  const markTutorialCompleted = useCallback((gameId) => {
    commitState((prev) => ({
      ...prev,
      tutorialProgress: {
        ...prev.tutorialProgress,
        [gameId]: true,
      },
    }));
  }, [commitState]);

  const consumePowerUp = useCallback((powerUpId, fallbackCost = 40) => {
    let ok = false;
    let source = 'none';
    commitState((prev) => {
      const currentCharges = prev.powerUpInventory?.[powerUpId] || 0;
      if (currentCharges > 0) {
        ok = true;
        source = 'inventory';
        return {
          ...prev,
          powerUpInventory: {
            ...prev.powerUpInventory,
            [powerUpId]: Math.max(0, currentCharges - 1),
          },
        };
      }
      if (prev.playerWallet.coins >= fallbackCost) {
        ok = true;
        source = 'coins';
        return {
          ...prev,
          playerWallet: {
            ...prev.playerWallet,
            coins: Math.max(0, prev.playerWallet.coins - fallbackCost),
            lifetimeCoinsSpent: prev.playerWallet.lifetimeCoinsSpent + fallbackCost,
          },
        };
      }
      return prev;
    });
    if (ok) {
      audioService.play('coin');
    } else {
      audioService.play('error');
      pushToast('Not enough coins or charges for this power-up.', 'warning');
    }
    return { ok, source };
  }, [commitState, pushToast]);

  const purchaseStoreItem = useCallback((itemId) => {
    const item = STORE_ITEMS.find((i) => i.id === itemId);
    if (!item) return { ok: false, reason: 'Item not found' };
    const current = stateRef.current;

    const isConsumable = item.category === 'Power-Ups';
    if (!isConsumable && current.purchasedItems.includes(item.id)) {
      return { ok: false, reason: 'Already owned' };
    }
    if (current.playerWallet.coins < item.price) {
      audioService.play('error');
      pushToast('Insufficient coin balance for this item.', 'warning');
      return { ok: false, reason: 'Insufficient coins' };
    }

    commitState((prev) => {
      if (prev.playerWallet.coins < item.price) return prev;
      const next = {
        ...prev,
        playerWallet: {
          ...prev.playerWallet,
          coins: Math.max(0, prev.playerWallet.coins - item.price),
          lifetimeCoinsSpent: prev.playerWallet.lifetimeCoinsSpent + item.price,
        },
        purchaseHistory: [
          {
            id: `pur_${Date.now()}`,
            itemId: item.id,
            name: item.name,
            category: item.category,
            price: item.price,
            purchasedAt: new Date().toISOString(),
          },
          ...(prev.purchaseHistory || []),
        ].slice(0, 150),
      };

      if (isConsumable) {
        next.powerUpInventory = {
          ...prev.powerUpInventory,
          [item.powerUpId]: (prev.powerUpInventory?.[item.powerUpId] || 0) + (item.charges || 1),
        };
      } else {
        next.purchasedItems = Array.from(new Set([...prev.purchasedItems, item.id]));
      }

      const { newlyUnlocked } = evaluateAchievements(next);
      if (newlyUnlocked.length > 0) {
        const now = new Date().toISOString();
        const unlocked = { ...next.achievements.unlocked };
        let bCoins = 0;
        let bXp = 0;
        newlyUnlocked.forEach((a) => {
          unlocked[a.id] = { unlockedAt: now };
          bCoins += a.rewardCoins || 0;
          bXp += a.rewardXp || 0;
        });
        next.achievements = { unlocked };
        next.playerWallet.coins += bCoins;
        next.playerWallet.lifetimeCoinsEarned += bCoins;
        next.playerProgress = {
          ...next.playerProgress,
          totalXp: next.playerProgress.totalXp + bXp,
        };
        window.setTimeout(() => {
          audioService.play('achievement');
          setCelebration({
            type: 'achievement',
            title: newlyUnlocked[0].name,
            subtitle: newlyUnlocked[0].description,
            meta: `+${newlyUnlocked[0].rewardCoins} coins · +${newlyUnlocked[0].rewardXp} XP`,
          });
        }, 200);
      }

      return next;
    });

    audioService.play('coin');
    pushToast(`Purchased ${item.name}!`, 'success');
    return { ok: true };
  }, [commitState, pushToast]);

  const equipStoreItem = useCallback((item) => {
    if (!stateRef.current.purchasedItems.includes(item.id) && !item.defaultOwned) return;
    audioService.play('click');
    commitState((prev) => ({
      ...prev,
      equippedItems: {
        ...prev.equippedItems,
        ...(item.themeKey ? { theme: item.themeKey } : {}),
        ...(item.bgKey ? { background: item.bgKey } : {}),
        ...(item.effectKey ? { effect: item.effectKey } : {}),
      },
    }));
    pushToast(`Equipped ${item.name}.`, 'accent');
  }, [commitState, pushToast]);

  /**
   * Central game completion recorder.
   * Handles transparent scoring adjustment, XP/coins (ONLY if completed),
   * duplicate claim protection, leaderboard updates, stats, history,
   * daily challenge completion, achievements, and level-up checks.
   */
  const recordGameResult = useCallback((payload) => {
    const {
      runId,
      gameId,
      difficulty = 'Easy',
      mode = 'Single Player',
      rawScore = 0,
      completed = false,
      won = false,
      accuracy = null,
      durationSec = 0,
      powerUpsUsed = [],
      meta = {},
    } = payload;

    const current = stateRef.current;
    if (runId && current.rewardClaims.includes(runId)) {
      return null; // Already claimed — prevent duplicates
    }

    const game = GAMES_BY_ID[gameId];
    if (!game) return null;

    const scoring = computeAdjustedScore({ rawScore, powerUpsUsed });
    const prevBest = leaderboardService.getBestForGame(current.gameLeaderboards, gameId, difficulty);
    const isPersonalBest = completed && (!prevBest || scoring.adjustedScore > prevBest.adjustedScore);

    const daily = getDailyChallenge(current.dailyChallengeState);
    const isDailyHit =
      completed &&
      !daily.completedToday &&
      daily.game.id === gameId &&
      scoring.adjustedScore >= daily.targetScore;

    const rewards = calculateGameRewards({
      gameId,
      difficulty,
      completed,
      won,
      adjustedScore: scoring.adjustedScore,
      accuracy,
      isPersonalBest,
      isDailyChallenge: isDailyHit,
    });

    const rating = getPerformanceRating({
      won,
      completed,
      accuracy,
      adjustedScore: scoring.adjustedScore,
      difficulty,
    });

    const now = new Date().toISOString();
    const record = {
      id: runId || `run_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      gameId,
      gameName: game.name,
      difficulty,
      mode,
      rawScore: scoring.rawScore,
      powerUpsUsed: scoring.powerUpsUsed,
      adjustmentPct: scoring.adjustmentPct,
      adjustedScore: scoring.adjustedScore,
      accuracy: typeof accuracy === 'number' ? Math.max(0, Math.min(100, Math.round(accuracy))) : null,
      durationSec: Math.max(0, Math.round(durationSec)),
      completed,
      won,
      xpEarned: rewards.xpEarned,
      coinsEarned: rewards.coinsEarned,
      completedAt: now,
      nickname: current.playerProfile.nickname || 'Player',
      meta,
    };

    let unlockedAchievements = [];
    let levelInfo = { leveledUp: false };

    commitState((prev) => {
      const prevXp = prev.playerProgress.totalXp;
      let nextXp = prevXp + rewards.xpEarned;
      let nextCoins = Math.max(0, prev.playerWallet.coins + rewards.coinsEarned);
      let nextEarned = prev.playerWallet.lifetimeCoinsEarned + rewards.coinsEarned;

      const byGame = { ...(prev.gameStatistics?.byGame || {}) };
      const gStat = {
        plays: 0,
        completions: 0,
        wins: 0,
        totalScore: 0,
        bestScore: 0,
        bestAdjustedScore: 0,
        totalPlaytimeSec: 0,
        totalAccuracy: 0,
        accuracySamples: 0,
        lastPlayedAt: now,
        ...(byGame[gameId] || {}),
      };
      gStat.plays += 1;
      gStat.totalPlaytimeSec += record.durationSec;
      gStat.lastPlayedAt = now;
      if (completed) {
        gStat.completions += 1;
        if (won) gStat.wins += 1;
        gStat.totalScore += scoring.adjustedScore;
        gStat.bestScore = Math.max(gStat.bestScore, scoring.rawScore);
        gStat.bestAdjustedScore = Math.max(gStat.bestAdjustedScore, scoring.adjustedScore);
        if (record.accuracy != null) {
          gStat.totalAccuracy += record.accuracy;
          gStat.accuracySamples += 1;
        }
      }
      byGame[gameId] = gStat;

      const nextLeaderboards = completed
        ? leaderboardService.recordEntry(prev.gameLeaderboards, record)
        : prev.gameLeaderboards;

      const nextDaily = isDailyHit
        ? {
            lastCompletedDate: getTodayKey(),
            completedDates: Array.from(new Set([...(prev.dailyChallengeState?.completedDates || []), getTodayKey()])),
          }
        : prev.dailyChallengeState;

      let next = {
        ...prev,
        playerProgress: {
          ...prev.playerProgress,
          totalXp: nextXp,
          totalGamesPlayed: prev.playerProgress.totalGamesPlayed + 1,
          completedGames: prev.playerProgress.completedGames + (completed ? 1 : 0),
          totalPlaytimeSec: prev.playerProgress.totalPlaytimeSec + record.durationSec,
        },
        playerWallet: {
          ...prev.playerWallet,
          coins: nextCoins,
          lifetimeCoinsEarned: nextEarned,
        },
        gameHistory: [record, ...(prev.gameHistory || [])].slice(0, 250),
        gameStatistics: { byGame },
        gameLeaderboards: nextLeaderboards,
        dailyChallengeState: nextDaily,
        rewardClaims: runId ? [...(prev.rewardClaims || []), runId].slice(-300) : prev.rewardClaims,
      };

      const { newlyUnlocked } = evaluateAchievements(next);
      if (newlyUnlocked.length > 0) {
        unlockedAchievements = newlyUnlocked;
        const unlockedMap = { ...next.achievements.unlocked };
        let achCoins = 0;
        let achXp = 0;
        newlyUnlocked.forEach((a) => {
          unlockedMap[a.id] = { unlockedAt: now };
          achCoins += a.rewardCoins || 0;
          achXp += a.rewardXp || 0;
        });
        next.achievements = { unlocked: unlockedMap };
        next.playerWallet = {
          ...next.playerWallet,
          coins: Math.max(0, next.playerWallet.coins + achCoins),
          lifetimeCoinsEarned: next.playerWallet.lifetimeCoinsEarned + achCoins,
        };
        next.playerProgress = {
          ...next.playerProgress,
          totalXp: next.playerProgress.totalXp + achXp,
        };
        nextXp = next.playerProgress.totalXp;
      }

      levelInfo = checkLevelUp(prevXp, nextXp);
      return next;
    });

    // Audio & celebratory feedback
    if (completed) {
      audioService.play(won ? 'victory' : 'gameover');
      if (levelInfo.leveledUp) {
        window.setTimeout(() => {
          audioService.play('levelup');
          setCelebration({
            type: 'levelup',
            title: `Level ${levelInfo.newLevel}`,
            subtitle: `Promoted to ${levelInfo.newTitle}`,
            meta: 'Keep exploring to unlock higher milestones.',
          });
        }, 550);
      } else if (unlockedAchievements.length > 0) {
        window.setTimeout(() => {
          audioService.play('achievement');
          setCelebration({
            type: 'achievement',
            title: unlockedAchievements[0].name,
            subtitle: unlockedAchievements[0].description,
            meta: `+${unlockedAchievements[0].rewardCoins} coins · +${unlockedAchievements[0].rewardXp} XP`,
          });
        }, 550);
      }
    }

    return {
      record,
      scoring,
      rewards,
      rating,
      isPersonalBest,
      isDailyHit,
      unlockedAchievements,
      levelInfo,
    };
  }, [commitState]);

  const levelData = useMemo(() => getLevelFromXp(state.playerProgress?.totalXp || 0), [state.playerProgress?.totalXp]);

  const value = useMemo(
    () => ({
      state,
      levelData,
      toasts,
      celebration,
      hasUnsavedChanges,
      searchOpen,
      setSearchOpen,
      pushToast,
      dismissToast,
      dismissCelebration,
      saveProgressManually,
      resetAllData,
      enterArcade,
      updateNickname,
      skipOnboarding,
      updateSettings,
      markTutorialCompleted,
      consumePowerUp,
      purchaseStoreItem,
      equipStoreItem,
      recordGameResult,
    }),
    [
      state,
      levelData,
      toasts,
      celebration,
      hasUnsavedChanges,
      searchOpen,
      pushToast,
      dismissToast,
      dismissCelebration,
      saveProgressManually,
      resetAllData,
      enterArcade,
      updateNickname,
      skipOnboarding,
      updateSettings,
      markTutorialCompleted,
      consumePowerUp,
      purchaseStoreItem,
      equipStoreItem,
      recordGameResult,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
