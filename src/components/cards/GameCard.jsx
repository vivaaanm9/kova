import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Sparkles, Trophy } from 'lucide-react';
import { GameThumbnail } from './GameThumbnail';
import { Badge } from '../common/UIPrimitives';
import { audioService } from '../../services/audio/audioService';

export function GameCard({ game, bestScore = null, compact = false, lastPlayedLabel = null }) {
  const navigate = useNavigate();

  const handleOpen = () => {
    audioService.play('click');
    navigate(`/play/${game.id}`);
  };

  return (
    <article
      onClick={handleOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleOpen();
        }
      }}
      className={`group card-surface card-surface-hover overflow-hidden flex flex-col cursor-pointer focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
        compact ? 'w-[270px] sm:w-[290px] shrink-0' : 'w-full'
      }`}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[var(--bg-subtle)] border-b border-[var(--border)]">
        <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04]">
          <GameThumbnail gameId={game.id} />
        </div>
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          {game.isOriginal && (
            <Badge tone="dark" className="shadow-sm">
              <Sparkles size={11} /> Original
            </Badge>
          )}
        </div>
        <div className="absolute bottom-3 right-3 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--text)] text-[var(--surface)] shadow-md">
            <Play size={12} fill="currentColor" /> Play
          </span>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
            {game.category}
          </span>
          <span className="text-[11px] font-medium text-[var(--text-muted)]">
            {game.difficulties.length} Tiers
          </span>
        </div>

        <h3 className="text-base font-semibold text-[var(--text)] leading-snug group-hover:text-[var(--accent)] transition-colors">
          {game.name}
        </h3>

        <p className="text-xs text-[var(--text-secondary)] mt-1.5 line-clamp-2 flex-1 leading-relaxed">
          {game.shortDescription}
        </p>

        <div className="mt-3.5 pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs">
          {bestScore != null ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text)]">
              <Trophy size={13} className="text-[var(--warning)]" />
              Best {bestScore.toLocaleString()} {game.scoreUnit}
            </span>
          ) : (
            <span className="text-[var(--text-muted)]">
              {lastPlayedLabel || game.type}
            </span>
          )}
          <span className="font-semibold text-[var(--accent)] group-hover:translate-x-0.5 transition-transform">
            Play →
          </span>
        </div>
      </div>
    </article>
  );
}
