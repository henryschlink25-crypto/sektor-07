import React, { useEffect, useState } from 'react';
import { Lightbulb, X } from 'lucide-react';
import { HintSet } from '../game/types';
import { useLang } from '../i18n/lang';

interface HintModalProps {
  phase: 1 | 2 | 3 | 4 | 'escaped';
  unlockedHintTier: Record<number, number>;
  hints: Record<number, HintSet>;
  modalTitle?: string;
  topicLabels?: string[];
  onUnlockHint: (phase: number, targetTier: number) => void;
  onClose: () => void;
}

export const HintModal: React.FC<HintModalProps> = ({
  phase,
  unlockedHintTier,
  hints,
  modalTitle,
  topicLabels,
  onUnlockHint,
  onClose,
}) => {
  const { t } = useLang();
  const initialTopic = phase === 'escaped' ? 4 : phase;
  const [selectedTopic, setSelectedTopic] = useState<number>(initialTopic);

  useEffect(() => {
    const maxTopic = topicLabels ? topicLabels.length : Object.keys(hints).length;
    if (selectedTopic < 1 || selectedTopic > maxTopic || !hints[selectedTopic]) {
      setSelectedTopic(1);
    }
  }, [hints, topicLabels, selectedTopic]);

  const activeTopic = selectedTopic;
  const hintSet = hints[activeTopic] ?? Object.values(hints)[0];
  const unlockedTier = unlockedHintTier[activeTopic] ?? 0;

  if (!hintSet) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <Lightbulb size={20} color="#fbbf24" />
            <h2>{modalTitle ?? t('HINWEIS-HANDBUCH', 'HINT MANUAL')}</h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label={t('Schließen', 'Close')}
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {topicLabels && (
            <div className="hint-seal-tabs">
              {topicLabels.map((lbl, idx) => (
                <button
                  key={lbl}
                  type="button"
                  className={`hint-seal-tab ${activeTopic === idx + 1 ? 'is-active' : ''}`}
                  onClick={() => setSelectedTopic(idx + 1)}
                >
                  {lbl}
                </button>
              ))}
            </div>
          )}

          <div className="hint-phase-badge">{hintSet.title}</div>
          <p className="hint-intro">
            {t(
              'Wenn ihr gemeinsam feststeckt, könnt ihr schrittweise bis zu 3 Hinweise aufdecken.',
              'If you are stuck together, unlock up to 3 progressive hints below.'
            )}
          </p>

          <div className="hint-tiers">
            {[0, 1, 2].map((idx) => {
              const tierNum = idx + 1;
              const isUnlocked = unlockedTier >= tierNum;
              const canUnlock = unlockedTier === idx;
              const labels = [
                t('Stufe 1 · Leichter Schubs', 'Tier 1 · Gentle Nudge'),
                t('Stufe 2 · Konkreter Tipp', 'Tier 2 · Concrete Clue'),
                t('Stufe 3 · Komplette Lösung', 'Tier 3 · Full Solution'),
              ];
              return (
                <div key={tierNum} className={`hint-card ${isUnlocked ? 'is-open' : ''}`}>
                  <div className="hint-card-top">
                    <strong>{labels[idx]}</strong>
                    {!isUnlocked && (
                      <button
                        type="button"
                        className="industrial-btn amber-btn sm-btn"
                        disabled={!canUnlock}
                        onClick={() => onUnlockHint(activeTopic, tierNum)}
                      >
                        {t('FREISCHALTEN', 'UNLOCK')}
                      </button>
                    )}
                  </div>
                  {isUnlocked ? (
                    <p className="hint-text">{hintSet.tiers[idx]}</p>
                  ) : (
                    <p className="hint-locked-txt">
                      {canUnlock
                        ? t('Klicken zum Aufdecken', 'Click to reveal')
                        : t('Erst vorherige Stufe aufdecken', 'Unlock previous tier first')}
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
