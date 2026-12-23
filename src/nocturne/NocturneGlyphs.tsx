import React from 'react';
import { GlyphId } from './types';

interface GlyphIconProps {
  id: GlyphId;
  size?: number;
  color?: string;
}

export const NocturneGlyph: React.FC<GlyphIconProps> = ({
  id,
  size = 28,
  color = 'currentColor',
}) => {
  switch (id) {
    case 'sun':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="6" fill={color} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
            <line key={d} x1="16" y1="3" x2="16" y2="7" stroke={color} strokeWidth="2.3" strokeLinecap="round" transform={`rotate(${d} 16 16)`} />
          ))}
        </svg>
      );
    case 'moon':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M22 22A9.5 9.5 0 0 1 11 8.5a9.5 9.5 0 1 0 11 13.5Z" fill={color} />
        </svg>
      );
    case 'eye':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M3 16 C7 9, 25 9, 29 16 C25 23, 7 23, 3 16 Z" stroke={color} strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="16" cy="16" r="4" fill={color} />
        </svg>
      );
    case 'snake':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M8 26 C8 20, 24 20, 24 14 C24 8, 10 8, 10 4" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="10" cy="5" r="2.2" fill={color} />
          <path d="M10 3 L8 1 M10 3 L12 1" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'chalice':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M8 6 H24 L21 16 C20 19, 12 19, 11 16 Z" stroke={color} strokeWidth="2.3" strokeLinejoin="round" />
          <line x1="16" y1="18" x2="16" y2="26" stroke={color} strokeWidth="2.6" />
          <line x1="10" y1="26" x2="22" y2="26" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'dagger':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M16 4 L19 19 H13 Z" fill={color} />
          <line x1="9" y1="19" x2="23" y2="19" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="16" y1="19" x2="16" y2="28" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'scales':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <line x1="16" y1="5" x2="16" y2="26" stroke={color} strokeWidth="2.4" />
          <line x1="10" y1="26" x2="22" y2="26" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="6" y1="10" x2="26" y2="10" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M6 10 L3 18 H9 Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M26 10 L23 18 H29 Z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'raven':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M6 22 C10 12, 16 8, 22 9 L28 11 L22 13 C22 19, 17 24, 11 26 L6 22 Z" fill={color} />
          <circle cx="20.5" cy="11" r="1.2" fill="#0f172a" />
        </svg>
      );
  }
};
