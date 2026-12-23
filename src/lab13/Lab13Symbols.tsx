import React from 'react';

interface LabSymbolProps {
  id: string;
  size?: number;
  color?: string;
}

export const Lab13Symbol: React.FC<LabSymbolProps> = ({
  id,
  size = 26,
  color = 'currentColor',
}) => {
  switch (id) {
    case 'dna':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M9 4 C9 12, 23 12, 23 20 C23 24, 19 27, 16 28" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M23 4 C23 12, 9 12, 9 20 C9 24, 13 27, 16 28" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="11" y1="8" x2="21" y2="8" stroke={color} strokeWidth="2" />
          <line x1="11" y1="20" x2="21" y2="20" stroke={color} strokeWidth="2" />
          <line x1="12" y1="24" x2="20" y2="24" stroke={color} strokeWidth="2" />
        </svg>
      );
    case 'biohazard':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="11" r="5" stroke={color} strokeWidth="2.4" />
          <circle cx="11" cy="20" r="5" stroke={color} strokeWidth="2.4" />
          <circle cx="21" cy="20" r="5" stroke={color} strokeWidth="2.4" />
          <circle cx="16" cy="17" r="2.6" fill={color} />
        </svg>
      );
    case 'molecule':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="4" fill={color} />
          <circle cx="7" cy="9" r="3" stroke={color} strokeWidth="2.2" />
          <circle cx="25" cy="9" r="3" stroke={color} strokeWidth="2.2" />
          <circle cx="16" cy="26" r="3" stroke={color} strokeWidth="2.2" />
          <line x1="9.5" y1="11" x2="13.5" y2="14" stroke={color} strokeWidth="2.2" />
          <line x1="22.5" y1="11" x2="18.5" y2="14" stroke={color} strokeWidth="2.2" />
          <line x1="16" y1="20" x2="16" y2="23" stroke={color} strokeWidth="2.2" />
        </svg>
      );
    case 'shield':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M16 4 L26 8 V16 C26 22 21 26 16 28 C11 26 6 22 6 16 V8 L16 4 Z" stroke={color} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M12 16 L15 19 L21 13" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'atom':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <ellipse cx="16" cy="16" rx="12" ry="5" stroke={color} strokeWidth="2" transform="rotate(35 16 16)" />
          <ellipse cx="16" cy="16" rx="12" ry="5" stroke={color} strokeWidth="2" transform="rotate(-35 16 16)" />
          <circle cx="16" cy="16" r="2.8" fill={color} />
        </svg>
      );
    case 'pipette':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M21 5 L27 11 L13 25 L6 26 L7 19 Z" stroke={color} strokeWidth="2.3" strokeLinejoin="round" />
          <line x1="17" y1="9" x2="23" y2="15" stroke={color} strokeWidth="2.3" />
        </svg>
      );
    case 'drop':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M16 4 C16 4, 25 14, 25 20 A9 9 0 0 1 7 20 C7 14, 16 4, 16 4 Z" stroke={color} strokeWidth="2.4" />
        </svg>
      );
    case 'leaf':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M7 25 C7 12, 16 6, 26 6 C26 16, 20 25, 7 25 Z" stroke={color} strokeWidth="2.4" strokeLinejoin="round" />
          <line x1="7" y1="25" x2="21" y2="11" stroke={color} strokeWidth="2" />
        </svg>
      );
    case 'flame':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M16 4 C22 10, 25 15, 23 21 A7.5 7.5 0 0 1 9 21 C7 16, 11 11, 13 9 C13 13, 15 14, 16 4 Z" stroke={color} strokeWidth="2.3" strokeLinejoin="round" />
        </svg>
      );
    case 'crystal':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <polygon points="16,3 25,13 16,29 7,13" stroke={color} strokeWidth="2.4" strokeLinejoin="round" />
          <line x1="7" y1="13" x2="25" y2="13" stroke={color} strokeWidth="1.8" />
        </svg>
      );
    case 'capsule':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="6" y="11" width="20" height="10" rx="5" stroke={color} strokeWidth="2.4" transform="rotate(-35 16 16)" />
          <line x1="13" y1="12" x2="19" y2="20" stroke={color} strokeWidth="2.2" />
        </svg>
      );
    default:
      return null;
  }
};
