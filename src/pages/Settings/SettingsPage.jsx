import React, { useState } from 'react';
import { Volume2, Accessibility, Database, Save, RotateCcw, Download } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { audioService } from '../../services/audio/audioService';
import { storageService } from '../../services/storage/storageService';
import { Button, Modal, Badge } from '../../components/common/UIPrimitives';

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-[var(--border)] last:border-b-0">
      <div>
        <p className="text-sm font-medium text-[var(--text)]">{label}</p>
        {description && <p className="text-xs text-[var(--text-secondary)] mt-0.5">{description}</p>}
      </div>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
          checked ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsPage() {
  const { state, updateSettings, saveProgressManually, resetAllData, pushToast } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);
  const s = state.settings;

  const handleExport = () => {
    const json = storageService.exportJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kova-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Exported local backup file.', 'success');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-12 space-y-6">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text)] tracking-tight">Settings</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Configure audio, accessibility preferences, and local browser data controls.
        </p>
      </div>

      {/* Audio */}
      <section className="card-surface p-6 space-y-2">
        <div className="flex items-center gap-2 mb-2">
          <Volume2 size={18} className="text-[var(--accent)]" />
          <h2 className="text-lg font-semibold text-[var(--text)]">Audio (Howler.js)</h2>
        </div>

        <ToggleRow
          label="Global Mute"
          description="Silence all music and sound effects across the entire platform."
          checked={s.globalMute}
          onChange={(v) => {
            audioService.unlockAndStartMusic();
            updateSettings({ globalMute: v });
          }}
        />
        <ToggleRow
          label="Background Music"
          description="Play the calm ambient loop while exploring and playing."
          checked={s.musicEnabled}
          onChange={(v) => {
            audioService.unlockAndStartMusic();
            updateSettings({ musicEnabled: v });
          }}
        />
        <ToggleRow
          label="Sound Effects"
          description="Unique tactile audio feedback for every game, coins, and achievements."
          checked={s.sfxEnabled}
          onChange={(v) => updateSettings({ sfxEnabled: v })}
        />

        <div className="pt-3 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <div className="flex justify-between text-xs font-medium text-[var(--text)] mb-1.5">
              <span>Music Volume</span>
              <span className="tabular-nums">{Math.round(s.musicVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={s.musicVolume}
              onChange={(e) => {
                audioService.unlockAndStartMusic();
                updateSettings({ musicVolume: Number(e.target.value) });
              }}
              className="w-full accent-[var(--accent)] cursor-pointer"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-medium text-[var(--text)] mb-1.5">
              <span>SFX Volume</span>
              <span className="tabular-nums">{Math.round(s.sfxVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={s.sfxVolume}
              onChange={(e) => updateSettings({ sfxVolume: Number(e.target.value) })}
              className="w-full accent-[var(--accent)] cursor-pointer"
            />
            <button
              type="button"
              onClick={() => audioService.play('coin')}
              className="text-xs text-[var(--accent)] font-medium mt-1.5 hover:underline cursor-pointer"
            >
              Test sound effect
            </button>
          </div>
        </div>
      </section>

      {/* Accessibility */}
      <section className="card-surface p-6 space-y-2">
        <div className="flex items-center gap-2 mb-2">
          <Accessibility size={18} className="text-[var(--accent)]" />
          <h2 className="text-lg font-semibold text-[var(--text)]">Accessibility</h2>
        </div>

        <ToggleRow
          label="Reduced Motion"
          description="Minimize decorative transitions, floats, and kinetic effects."
          checked={s.reducedMotion}
          onChange={(v) => updateSettings({ reducedMotion: v })}
        />
        <ToggleRow
          label="High Contrast Mode"
          description="Strengthen text, border, and focus contrast for crisp legibility."
          checked={s.highContrast}
          onChange={(v) => updateSettings({ highContrast: v })}
        />

        <div className="pt-3 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[var(--text)]">Text Size</p>
            <p className="text-xs text-[var(--text-secondary)]">Adjust global interface typography scale.</p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)] text-xs font-semibold">
            {[['sm', 'Compact'], ['md', 'Default'], ['lg', 'Large']].map(([val, label]) => (
              <button
                key={val}
                onClick={() => updateSettings({ textSize: val })}
                className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                  s.textSize === val ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm' : 'text-[var(--text-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Data Management */}
      <section className="card-surface p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database size={18} className="text-[var(--accent)]" />
            <h2 className="text-lg font-semibold text-[var(--text)]">Local Progress & Storage</h2>
          </div>
          <Badge tone="neutral">Schema v{state.schemaVersion}</Badge>
        </div>

        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          All profiles, leaderboards, achievements, coins, and unlocked themes live locally in your browser.
          {state.lastSavedAt && ` Last saved: ${new Date(state.lastSavedAt).toLocaleString()}.`}
        </p>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <Button variant="primary" onClick={() => saveProgressManually()}>
            <Save size={15} /> Save Progress
          </Button>
          <Button variant="secondary" onClick={handleExport}>
            <Download size={15} /> Export JSON Backup
          </Button>
          <Button variant="danger" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={15} /> Reset All Data
          </Button>
        </div>
      </section>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset All Local Data?"
        subtitle="This permanently clears your XP, coins, history, achievements, leaderboards, and settings."
        maxWidth="max-w-sm"
      >
        <div className="flex gap-2.5 pt-2">
          <Button variant="secondary" className="flex-1" onClick={() => setConfirmReset(false)}>Cancel</Button>
          <Button
            variant="danger"
            className="flex-1"
            onClick={() => {
              resetAllData();
              setConfirmReset(false);
            }}
          >
            Yes, Reset Everything
          </Button>
        </div>
      </Modal>
    </div>
  );
}
