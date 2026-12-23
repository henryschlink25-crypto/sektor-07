import React from 'react';

interface SymbolProps {
  id: string;
  size?: number;
  color?: string;
  className?: string;
}

export const BunkerSymbol: React.FC<SymbolProps> = ({
  id,
  size = 28,
  color = 'currentColor',
  className,
}) => {
  switch (id) {
    // Phase 1 Switch Symbols
    case 'wave':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <path
            d="M3 16 C7 7, 12 7, 16 16 C20 25, 25 25, 29 16"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'triangle':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <polygon
            points="16,5 28,26 4,26"
            stroke={color}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'bolt':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <path
            d="M18 3 L8 17 H16 L13 29 L24 14 H16 L18 3 Z"
            fill={color}
          />
        </svg>
      );
    case 'circle':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <circle cx="16" cy="16" r="10.5" stroke={color} strokeWidth="3" />
        </svg>
      );
    case 'diamond':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <polygon
            points="16,4 28,16 16,28 4,16"
            stroke={color}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        </svg>
      );

    // Phase 2/3 Oscilloscope & Handbook Signal Symbols (+ decoys)
    case 'triangle-dot':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className}>
          <polygon points="18,4 32,30 4,30" stroke={color} strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="18" cy="21" r="3.4" fill={color} />
        </svg>
      );
    case 'triangle-empty':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className}>
          <polygon points="18,4 32,30 4,30" stroke={color} strokeWidth="2.6" strokeLinejoin="round" />
          <line x1="11" y1="23" x2="25" y2="23" stroke={color} strokeWidth="2.4" />
        </svg>
      );
    case 'double-wave':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className}>
          <path d="M4 13 C9 6, 14 6, 18 13 C22 20, 27 20, 32 13" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M4 23 C9 16, 14 16, 18 23 C22 30, 27 30, 32 23" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'single-wave':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className}>
          <path d="M4 18 C9 8, 14 8, 18 18 C22 28, 27 28, 32 18" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="4" y1="18" x2="32" y2="18" stroke={color} strokeWidth="1.4" strokeDasharray="3 3" />
        </svg>
      );
    case 'cross-circle':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className}>
          <circle cx="18" cy="18" r="12" stroke={color} strokeWidth="2.6" />
          <line x1="18" y1="9" x2="18" y2="27" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="9" y1="18" x2="27" y2="18" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'cross-square':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className}>
          <rect x="6" y="6" width="24" height="24" stroke={color} strokeWidth="2.6" />
          <line x1="11" y1="11" x2="25" y2="25" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="25" y1="11" x2="11" y2="25" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    // Phase 4 Keycard Icons
    case 'key':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <circle cx="11" cy="12" r="5.5" stroke={color} strokeWidth="2.6" />
          <path d="M15.5 16 L27 27 M23 23 L26 20 M20 20 L23 17" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'antenna':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M16 11 L16 28 M10 28 L16 16 L22 28 M12 23 H20" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="16" cy="9" r="2.2" fill={color} />
          <path d="M10 6 C8 8.5, 8 11.5, 10 14 M22 6 C24 8.5, 24 11.5, 22 14" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'gear':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <circle cx="16" cy="16" r="5" stroke={color} strokeWidth="2.6" />
          <circle cx="16" cy="16" r="9.5" stroke={color} strokeWidth="3.2" strokeDasharray="3.5 4" />
        </svg>
      );
    case 'eye':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className}>
          <path d="M3 16 C7 9, 25 9, 29 16 C25 23, 7 23, 3 16 Z" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="16" cy="16" r="4" fill={color} />
        </svg>
      );

    default:
      return null;
  }
};
