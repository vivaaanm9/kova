import React from 'react';
import { BRAND_CONFIG } from '../../constants/brand';

export function BrandLogo({ size = 'md', showWordmark = true, className = '' }) {
  const dims = size === 'sm' ? 28 : size === 'lg' ? 48 : 34;
  const textClass =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-3xl tracking-tight' : 'text-xl';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={dims}
        height={dims}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="18" fill="var(--text)" />
        <path
          d="M32 13L49 32L32 51L15 32L32 13Z"
          stroke="var(--accent)"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="32" r="6.5" fill="var(--bg)" />
        <circle cx="44" cy="19" r="3.5" fill="var(--accent)" />
      </svg>
      {showWordmark && (
        <span
          className={`font-display font-bold tracking-tight text-[var(--text)] ${textClass}`}
        >
          {BRAND_CONFIG.name}
        </span>
      )}
    </span>
  );
}
