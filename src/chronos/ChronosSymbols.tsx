import React from 'react';

interface ChronosSymbolProps {
  id: string;
  size?: number;
  color?: string;
}

export const ChronosSymbol: React.FC<ChronosSymbolProps> = ({
  id,
  size = 26,
  color = 'currentColor',
}) => {
  switch (id) {
    case 'sun':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="6" fill={color} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="16"
              y1="3"
              x2="16"
              y2="7"
              stroke={color}
              strokeWidth="2.4"
              strokeLinecap="round"
              transform={`rotate(${deg} 16 16)`}
            />
          ))}
        </svg>
      );
    case 'moon':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path
            d="M22.5 21.5A9.5 9.5 0 0 1 11 8.5a9.5 9.5 0 1 0 11.5 13Z"
            fill={color}
          />
        </svg>
      );
    case 'star':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <polygon
            points="16,3 19.6,11.5 28.8,12.2 21.8,18.2 24,27.2 16,22.4 8,27.2 10.2,18.2 3.2,12.2 12.4,11.5"
            fill={color}
          />
        </svg>
      );
    case 'crown':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path
            d="M4 23 L6 10 L12 16 L16 7 L20 16 L26 10 L28 23 Z"
            stroke={color}
            strokeWidth="2.4"
            strokeLinejoin="round"
            fill="none"
          />
          <line x1="5" y1="26" x2="27" y2="26" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'feather':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path
            d="M25 5 C17 5, 11 11, 8 22 L6 27 M8 22 C16 22, 23 16, 25 5 Z"
            stroke={color}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <line x1="11" y1="19" x2="21" y2="9" stroke={color} strokeWidth="2" />
        </svg>
      );
    case 'hourglass':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <line x1="7" y1="5" x2="25" y2="5" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="7" y1="27" x2="25" y2="27" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M9 5 C9 12, 16 15, 16 16 C16 17, 9 20, 9 27" stroke={color} strokeWidth="2.2" />
          <path d="M23 5 C23 12, 16 15, 16 16 C16 17, 23 20, 23 27" stroke={color} strokeWidth="2.2" />
        </svg>
      );
    case 'hammer':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M10 8 L20 4 L23 10 L17 13 L13 11 Z" fill={color} />
          <line x1="15" y1="12" x2="7" y2="27" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'compass':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="11" stroke={color} strokeWidth="2.4" />
          <polygon points="16,7 19,16 16,25 13,16" stroke={color} strokeWidth="1.8" fill={color} opacity="0.85" />
        </svg>
      );
    case 'lantern':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path d="M12 7 C12 4, 20 4, 20 7" stroke={color} strokeWidth="2.2" />
          <rect x="9" y="8" width="14" height="16" rx="3" stroke={color} strokeWidth="2.3" />
          <circle cx="16" cy="16" r="3" fill={color} />
          <line x1="8" y1="26" x2="24" y2="26" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
};
