import React from 'react';
import { Lightbulb, X } from 'lucide-react';
import { HintSet } from '../game/types';

interface HintModalProps {
  phase: 1 | 2 | 3 | 4 | 'escaped';
  unlockedHintTier: Record<number, number>;
  hints: Record<number, HintSet>;
  modalTitle?: string;
  onUnlockHint: (phase: number) => void;
  onClose: () => void;
}

export const HintModal: React.FC<HintModalProps> = ({
  phase,
  unlockedHintTier,
  hints,
  modalTitle = 'HINWEIS-HANDBUCH',
  onUnlockHint,
  onClose,
}) => {
  const currentPhaseNum = phase === 'escaped' ? 4 : phase;
  const hintSet = hints[currentPhaseNum];
  const unlockedTier = unlockedHintTier[currentPhaseNum] ?? 0;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <Lightbulb size={20} color="#fbbf24" />
            <h2>{modalTitle}</h2>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Schließen">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="hint-phase-badge">{hintSet.title}</div>
          <p className="hint-intro">
            Wenn ihr gemeinsam feststeckt, könnt ihr schrittweise bis zu 3 Hinweise für die aktuelle Phase freischalten.
          </p>

          <div className="hint-tiers">
            {[0, 1, 2].map((idx) => {
              const tierNum = idx + 1;
              const isUnlocked = unlockedTier >= tierNum;
              const canUnlock = unlockedTier === idx;
              const labels = ['Stufe 1 · Leichter Schubs', 'Stufe 2 · Konkreter Tipp', 'Stufe 3 · Komplette Lösung'];
              return (
                <div key={tierNum} className={`hint-card ${isUnlocked ? 'is-open' : ''}`}>
                  <div className="hint-card-top">
                    <strong>{labels[idx]}</strong>
                    {!isUnlocked && (
                      <button
                        type="button"
                        className="industrial-btn amber-btn sm-btn"
                        disabled={!canUnlock}
                        onClick={() => onUnlockHint(currentPhaseNum)}
                      >
                        FREISCHALTEN
                      </button>
                    )}
                  </div>
                  {isUnlocked ? (
                    <p className="hint-text">{hintSet.tiers[idx]}</p>
                  ) : (
                    <p className="hint-locked-txt">
                      {canUnlock ? 'Klicken zum Aufdecken' : 'Erst vorherige Stufe aufdecken'}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
