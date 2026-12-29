import React from 'react';
import { useLang } from '../i18n/lang';

interface PigpenGlyphProps {
  letter: 'O' | 'R' | 'K' | 'A' | 'N';
  size?: number;
  color?: string;
}

// Standard Masonic Pigpen Cipher SVG symbols:
// Grid 1 (A-I, no dot): A=bottom+right (┘)
// Grid 2 (J-R, with dot): K=left+bottom+right+dot (⊔•), N=all 4+dot (□•), O=top+left+bottom+dot (⊏•), R=top+left+dot (┌•)
export const PigpenGlyph: React.FC<PigpenGlyphProps> = ({
  letter,
  size = 42,
  color = '#7dd3fc',
}) => {
  const sw = 3.2;
  switch (letter) {
    case 'O':
      // Top + Left + Bottom + Dot
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <path d="M28 6 H8 V30 H28" stroke={color} strokeWidth={sw} strokeLinecap="square" strokeLinejoin="miter" />
          <circle cx="19" cy="18" r="3.4" fill={color} />
        </svg>
      );
    case 'R':
      // Top + Left + Dot
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <path d="M29 8 H8 V29" stroke={color} strokeWidth={sw} strokeLinecap="square" strokeLinejoin="miter" />
          <circle cx="20" cy="20" r="3.4" fill={color} />
        </svg>
      );
    case 'K':
      // Left + Bottom + Right + Dot
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <path d="M6 8 V28 H30 V8" stroke={color} strokeWidth={sw} strokeLinecap="square" strokeLinejoin="miter" />
          <circle cx="18" cy="17" r="3.4" fill={color} />
        </svg>
      );
    case 'A':
      // Bottom + Right (NO dot!)
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <path d="M28 7 V28 H7" stroke={color} strokeWidth={sw} strokeLinecap="square" strokeLinejoin="miter" />
        </svg>
      );
    case 'N':
      // All 4 sides + Dot
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <rect x="7" y="7" width="22" height="22" stroke={color} strokeWidth={sw} />
          <circle cx="18" cy="18" r="3.4" fill={color} />
        </svg>
      );
  }
};

// Full Pigpen Reference Diagram (for Maschinenraum Rechts after KIEL is unlocked!)
export const PigpenReferenceKey: React.FC = () => {
  const { t } = useLang();
  return (
  <div className="pigpen-key-wrap">
    <div className="pigpen-key-grid-box">
      <div className="pk-title">{t('OHNE PUNKT (A–I)', 'NO DOT (A–I)')}</div>
      <div className="pk-tic-tac">
        {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'].map((ch) => (
          <div key={ch} className="pk-cell">
            {ch}
          </div>
        ))}
      </div>
    </div>

    <div className="pigpen-key-grid-box">
      <div className="pk-title">{t('MIT PUNKT • (J–R)', 'WITH DOT • (J–R)')}</div>
      <div className="pk-tic-tac">
        {['J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R'].map((ch) => (
          <div key={ch} className="pk-cell has-dot">
            <span>{ch}</span>
            <i>•</i>
          </div>
        ))}
      </div>
    </div>

    <div className="pigpen-key-x-box">
      <div className="pk-title">{t('X-KREUZE (S–Z)', 'X-CROSSES (S–Z)')}</div>
      <div className="pk-x-pair">
        <svg viewBox="0 0 80 80" width="76" height="76">
          <line x1="10" y1="10" x2="70" y2="70" stroke="#fde68a" strokeWidth="2.5" />
          <line x1="70" y1="10" x2="10" y2="70" stroke="#fde68a" strokeWidth="2.5" />
          <text x="40" y="24" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontFamily="monospace">S</text>
          <text x="19" y="45" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontFamily="monospace">T</text>
          <text x="61" y="45" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontFamily="monospace">U</text>
          <text x="40" y="66" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontFamily="monospace">V</text>
        </svg>
        <svg viewBox="0 0 80 80" width="76" height="76">
          <line x1="10" y1="10" x2="70" y2="70" stroke="#fde68a" strokeWidth="2.5" />
          <line x1="70" y1="10" x2="10" y2="70" stroke="#fde68a" strokeWidth="2.5" />
          <text x="40" y="22" textAnchor="middle" fill="#fde047" fontSize="12" fontFamily="monospace">W•</text>
          <text x="19" y="45" textAnchor="middle" fill="#fde047" fontSize="12" fontFamily="monospace">X•</text>
          <text x="61" y="45" textAnchor="middle" fill="#fde047" fontSize="12" fontFamily="monospace">Y•</text>
          <text x="40" y="67" textAnchor="middle" fill="#fde047" fontSize="12" fontFamily="monospace">Z•</text>
        </svg>
      </div>
    </div>
  </div>
  );
};
