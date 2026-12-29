/**
 * Centralized Howler.js audio engine.
 * - One ambient minimalist background track across the platform
 * - Unique SFX for every game and platform event
 * - Respects browser autoplay rules (unlocks on first user gesture)
 * - Clean volume, mute, pause, and game-exit controls
 */
import { Howl, Howler } from 'howler';

const SFX_FILES = {
  click: '/sounds/click.wav',
  coin: '/sounds/coin.wav',
  victory: '/sounds/victory.wav',
  gameover: '/sounds/gameover.wav',
  achievement: '/sounds/achievement.wav',
  levelup: '/sounds/levelup.wav',
  error: '/sounds/error.wav',
  // Unique per-game sound signatures
  'memory-flip': '/sounds/memory-flip.wav',
  'fusion-merge': '/sounds/fusion-merge.wav',
  'reflex-go': '/sounds/reflex-go.wav',
  'word-reveal': '/sounds/word-reveal.wav',
  'strike-hit': '/sounds/strike-hit.wav',
  'trivia-correct': '/sounds/trivia-correct.wav',
  'racer-pickup': '/sounds/racer-pickup.wav',
  'ttt-place': '/sounds/ttt-place.wav',
  'pattern-lock': '/sounds/pattern-lock.wav',
  'orbit-dash': '/sounds/orbit-dash.wav',
  'sudoku-write': '/sounds/sudoku-write.wav',
};

class AudioService {
  constructor() {
    this.bgm = null;
    this.sfxMap = new Map();
    this.initialized = false;
    this.unlocked = false;
    this.settings = {
      musicEnabled: true,
      sfxEnabled: true,
      musicVolume: 0.28,
      sfxVolume: 0.65,
      globalMute: false,
    };
  }

  init() {
    if (this.initialized) return;
    this.initialized = true;
    try {
      this.bgm = new Howl({
        src: ['/sounds/bgm.wav'],
        loop: true,
        volume: this.settings.musicVolume,
        preload: true,
        html5: false,
      });

      Object.entries(SFX_FILES).forEach(([key, src]) => {
        this.sfxMap.set(
          key,
          new Howl({
            src: [src],
            volume: this.settings.sfxVolume,
            preload: true,
          })
        );
      });
    } catch {
      // Audio failure must never crash the app
    }
  }

  applySettings(next) {
    this.settings = { ...this.settings, ...next };
    try {
      Howler.mute(Boolean(this.settings.globalMute));
      if (this.bgm) {
        this.bgm.volume(this.settings.musicVolume);
        if (!this.settings.musicEnabled || this.settings.globalMute) {
          this.bgm.pause();
        } else if (this.unlocked && !this.bgm.playing()) {
          this.bgm.play();
        }
      }
      this.sfxMap.forEach((howl) => {
        howl.volume(this.settings.sfxVolume);
      });
    } catch {
      // Ignore safely
    }
  }

  unlockAndStartMusic() {
    this.init();
    this.unlocked = true;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume().catch(() => {});
      }
      if (this.bgm && this.settings.musicEnabled && !this.settings.globalMute && !this.bgm.playing()) {
        this.bgm.play();
      }
    } catch {
      // Ignore autoplay rejections gracefully
    }
  }

  pauseMusic() {
    try {
      if (this.bgm && this.bgm.playing()) {
        this.bgm.pause();
      }
    } catch {
      // ignore
    }
  }

  resumeMusic() {
    try {
      if (this.bgm && this.unlocked && this.settings.musicEnabled && !this.settings.globalMute && !this.bgm.playing()) {
        this.bgm.play();
      }
    } catch {
      // ignore
    }
  }

  play(key) {
    if (!this.settings.sfxEnabled || this.settings.globalMute) return;
    this.init();
    try {
      const sound = this.sfxMap.get(key);
      if (sound) {
        sound.volume(this.settings.sfxVolume);
        sound.play();
      }
    } catch {
      // ignore
    }
  }

  stopAllSfx() {
    this.sfxMap.forEach((howl) => {
      try {
        howl.stop();
      } catch {
        // ignore
      }
    });
  }
}

export const audioService = new AudioService();
