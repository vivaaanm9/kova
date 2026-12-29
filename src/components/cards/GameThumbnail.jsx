import React from 'react';

/**
 * Bespoke, minimalist illustrated SVG thumbnails for all 11 games.
 * Each game owns a unique geometric composition — zero generic emojis or recycled art.
 */
export function GameThumbnail({ gameId, className = '' }) {
  const wrap = `w-full h-full object-cover ${className}`;

  switch (gameId) {
    case 'memory-matrix':
      return (
        <svg viewBox="0 0 320 200" className={wrap} aria-hidden="true">
          <rect width="320" height="200" fill="#F2EEFD" />
          <circle cx="270" cy="40" r="90" fill="#E3D9FB" opacity="0.65" />
          <g transform="translate(88, 28)">
            {[0, 1, 2, 3].map((r) =>
              [0, 1, 2, 3].map((c) => {
                const lit = (r === 0 && c === 1) || (r === 1 && c === 2) || (r === 2 && c === 0) || (r === 2 && c === 2) || (r === 3 && c === 3);
                return (
                  <rect
                    key={`${r}-${c}`}
                    x={c * 37}
                    y={r * 37}
                    width="30"
                    height="30"
                    rx="7"
                    fill={lit ? '#7C63E6' : '#FFFFFF'}
                    stroke={lit ? '#684ED8' : '#DCD4F2'}
                    strokeWidth="1.5"
                  />
                );
              })
            )}
          </g>
        </svg>
      );

    case 'fusion-2048':
      return (
        <svg viewBox="0 0 320 200" className={wrap} aria-hidden="true">
          <rect width="320" height="200" fill="#FBF0EC" />
          <circle cx="52" cy="175" r="78" fill="#F5D7CC" opacity="0.7" />
          <g transform="translate(86, 26)">
            <rect width="148" height="148" rx="18" fill="#EDE1DA" />
            {[
              { x: 10, y: 10, v: '2', bg: '#FFFFFF', fg: '#5B4E47' },
              { x: 78, y: 10, v: '64', bg: '#E39A7D', fg: '#FFFFFF' },
              { x: 10, y: 78, v: '16', bg: '#F2C6B5', fg: '#623829' },
              { x: 78, y: 78, v: '2048', bg: '#C25E44', fg: '#FFFFFF' },
            ].map((t) => (
              <g key={t.v}>
                <rect x={t.x} y={t.y} width="60" height="60" rx="12" fill={t.bg} />
                <text
                  x={t.x + 30}
                  y={t.y + 37}
                  textAnchor="middle"
                  fontFamily="Poppins, sans-serif"
                  fontWeight="700"
                  fontSize={t.v.length > 3 ? '18' : '22'}
                  fill={t.fg}
                >
                  {t.v}
                </text>
              </g>
            ))}
          </g>
        </svg>
      );

    case 'reflex-rush':
      return (
        <svg viewBox="0 0 320 200" className={wrap} aria-hidden="true">
          <rect width="320" height="200" fill="#ECFDF5" />
          <circle cx="160" cy="100" r="78" fill="none" stroke="#A7F3D0" strokeWidth="2" />
          <circle cx="160" cy="100" r="56" fill="none" stroke="#6EE7B7" strokeWidth="2" strokeDasharray="8 6" />
          <circle cx="160" cy="100" r="38" fill="#0E9F6E" />
          <path d="M164 80L148 103H160L156 120L172 97H160L164 80Z" fill="#FFFFFF" />
          <rect x="218" y="34" width="66" height="24" rx="12" fill="#FFFFFF" stroke="#A7F3D0" />
          <text x="251" y="50" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="600" fontSize="11" fill="#065F46">
            184 ms
          </text>
        </svg>
      );

    case 'word-detective':
      return (
        <svg viewBox="0 0 320 200" className={wrap} aria-hidden="true">
          <rect width="320" height="200" fill="#EFF6FF" />
          <circle cx="285" cy="175" r="80" fill="#DBEAFE" opacity="0.8" />
          <g transform="translate(52, 46)">
            {['O', 'R', 'B', 'I', 'T'].map((ch, idx) => (
              <g key={ch} transform={`translate(${idx * 44}, 0)`}>
                <rect width="38" height="44" rx="9" fill={idx === 0 || idx === 3 ? '#2B6CB0' : idx === 2 ? '#D97706' : '#FFFFFF'} stroke="#BFDBFE" />
                <text x="19" y="29" textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="18" fill={idx === 1 || idx === 4 ? '#1E3A5F' : '#FFFFFF'}>
                  {ch}
                </text>
              </g>
            ))}
            <rect x="0" y="64" width="214" height="10" rx="5" fill="#BFDBFE" />
            <rect x="0" y="84" width="142" height="10" rx="5" fill="#DBEAFE" />
          </g>
        </svg>
      );

    case 'precision-strike':
      return (
        <svg viewBox="0 0 320 200" className={wrap} aria-hidden="true">
          <rect width="320" height="200" fill="#FFFBEB" />
          <g transform="translate(160, 100)">
            <circle r="66" fill="#FFFFFF" stroke="#FDE68A" strokeWidth="10" />
            <circle r="44" fill="#F59E0B" opacity="0.18" />
            <circle r="28" fill="#D97706" />
            <circle r="11" fill="#FFFFFF" />
            <line x1="-82" y1="0" x2="-48" y2="0" stroke="#92400E" strokeWidth="2" />
            <line x1="48" y1="0" x2="82" y2="0" stroke="#92400E" strokeWidth="2" />
            <line x1="0" y1="-82" x2="0" y2="-48" stroke="#92400E" strokeWidth="2" />
            <line x1="0" y1="48" x2="0" y2="82" stroke="#92400E" strokeWidth="2" />
          </g>
          <circle cx="64" cy="48" r="14" fill="#DC2626" opacity="0.85" />
          <text x="64" y="53" textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="14" fill="#FFFFFF">×</text>
        </svg>
      );

    case 'trivia-arena':
      return (
        <svg viewBox="0 0 320 200" className={wrap} aria-hidden="true">
          <rect width="320" height="200" fill="#ECFEFF" />
          <rect x="44" y="32" width="232" height="136" rx="20" fill="#FFFFFF" stroke="#A5F3FC" strokeWidth="2" />
          <rect x="66" y="54" width="132" height="12" rx="6" fill="#0891B2" opacity="0.2" />
          <rect x="66" y="76" width="186" height="10" rx="5" fill="#CFFAFE" />
          <g transform="translate(66, 102)">
            <rect width="88" height="24" rx="8" fill="#F0F9FF" stroke="#BAE6FD" />
            <rect x="100" width="88" height="24" rx="8" fill="#0891B2" />
            <rect y="32" width="88" height="24" rx="8" fill="#F0F9FF" stroke="#BAE6FD" />
            <rect x="100" y="32" width="88" height="24" rx="8" fill="#F0F9FF" stroke="#BAE6FD" />
          </g>
          <circle cx="242" cy="60" r="16" fill="#0891B2" />
          <text x="242" y="66" textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="17" fill="#FFFFFF">?</text>
        </svg>
      );

    case 'micro-racer':
      return (
        <svg viewBox="0 0 320 200" className={wrap} aria-hidden="true">
          <rect width="320" height="200" fill="#FFF1F2" />
          <rect x="92" y="0" width="136" height="200" fill="#27272A" />
          <line x1="137" y1="0" x2="137" y2="200" stroke="#52525B" strokeWidth="2" strokeDasharray="16 14" />
          <line x1="183" y1="0" x2="183" y2="200" stroke="#52525B" strokeWidth="2" strokeDasharray="16 14" />
          <rect x="101" y="32" width="26" height="44" rx="7" fill="#52525B" />
          <circle cx="206" cy="86" r="9" fill="#FBBF24" />
          <rect x="147" y="122" width="26" height="48" rx="8" fill="#E11D48" />
          <rect x="152" y="132" width="16" height="12" rx="3" fill="#FFE4E6" />
        </svg>
      );

    case 'tic-tac-toe-pro':
      return (
        <svg viewBox="0 0 320 200" className={wrap} aria-hidden="true">
          <rect width="320" height="200" fill="#EEF2FF" />
          <g transform="translate(90, 30)">
            <line x1="47" y1="0" x2="47" y2="140" stroke="#C7D2FE" strokeWidth="4" strokeLinecap="round" />
            <line x1="93" y1="0" x2="93" y2="140" stroke="#C7D2FE" strokeWidth="4" strokeLinecap="round" />
            <line x1="0" y1="47" x2="140" y2="47" stroke="#C7D2FE" strokeWidth="4" strokeLinecap="round" />
            <line x1="0" y1="93" x2="140" y2="93" stroke="#C7D2FE" strokeWidth="4" strokeLinecap="round" />
            <path d="M12 12L34 34M34 12L12 34" stroke="#4F46E5" strokeWidth="5" strokeLinecap="round" />
            <path d="M59 59L81 81M81 59L59 81" stroke="#4F46E5" strokeWidth="5" strokeLinecap="round" />
            <path d="M106 106L128 128M128 106L106 128" stroke="#4F46E5" strokeWidth="5" strokeLinecap="round" />
            <circle cx="117" cy="23" r="12" fill="none" stroke="#20201F" strokeWidth="4.5" />
            <circle cx="23" cy="117" r="12" fill="none" stroke="#20201F" strokeWidth="4.5" />
            <line x1="8" y1="8" x2="132" y2="132" stroke="#8B70F5" strokeWidth="3" strokeDasharray="6 4" />
          </g>
        </svg>
      );

    case 'pattern-breaker':
      return (
        <svg viewBox="0 0 320 200" className={wrap} aria-hidden="true">
          <rect width="320" height="200" fill="#F5F3FF" />
          <g transform="translate(44, 72)">
            <circle cx="26" cy="26" r="22" fill="#8B70F5" />
            <rect x="64" y="4" width="44" height="44" rx="10" fill="#20201F" />
            <polygon points="148,4 172,48 124,48" fill="#C4B5FD" />
            <rect x="186" y="4" width="44" height="44" rx="10" fill="#FFFFFF" stroke="#8B70F5" strokeWidth="3" strokeDasharray="6 4" />
            <text x="208" y="34" textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="22" fill="#8B70F5">?</text>
          </g>
          <path d="M70 150H250" stroke="#DDD6FE" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'orbit-escape':
      return (
        <svg viewBox="0 0 320 200" className={wrap} aria-hidden="true">
          <rect width="320" height="200" fill="#1C1928" />
          <circle cx="160" cy="100" r="72" fill="none" stroke="#4C3B80" strokeWidth="2" />
          <circle cx="160" cy="100" r="46" fill="none" stroke="#6D52DC" strokeWidth="2" strokeDasharray="6 6" />
          <path d="M160 28 A72 72 0 0 1 232 100" fill="none" stroke="#F43F5E" strokeWidth="7" strokeLinecap="round" />
          <path d="M122 128 A46 46 0 0 1 114 100" fill="none" stroke="#F43F5E" strokeWidth="7" strokeLinecap="round" />
          <circle cx="160" cy="100" r="14" fill="#8B70F5" />
          <circle cx="160" cy="28" r="8" fill="#F5F2EB" />
          <circle cx="206" cy="100" r="5" fill="#FBBF24" />
        </svg>
      );

    case 'sudoku-mini':
    default:
      return (
        <svg viewBox="0 0 320 200" className={wrap} aria-hidden="true">
          <rect width="320" height="200" fill="#F0FDFA" />
          <g transform="translate(92, 32)">
            <rect width="136" height="136" rx="14" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2.5" />
            <line x1="45" y1="0" x2="45" y2="136" stroke="#99F6E4" strokeWidth="2" />
            <line x1="91" y1="0" x2="91" y2="136" stroke="#99F6E4" strokeWidth="2" />
            <line x1="0" y1="45" x2="136" y2="45" stroke="#99F6E4" strokeWidth="2" />
            <line x1="0" y1="91" x2="136" y2="91" stroke="#99F6E4" strokeWidth="2" />
            {[
              [22, 29, '5', '#0F766E'],
              [68, 29, '3', '#20201F'],
              [114, 74, '9', '#0F766E'],
              [22, 119, '7', '#20201F'],
              [68, 74, '4', '#8B70F5'],
              [114, 119, '1', '#20201F'],
            ].map(([x, y, txt, col]) => (
              <text key={`${x}-${y}`} x={x} y={y} textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="20" fill={col}>
                {txt}
              </text>
            ))}
          </g>
        </svg>
      );
  }
}
