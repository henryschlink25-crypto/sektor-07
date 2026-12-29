import React, { useEffect, useRef, useState } from 'react';
import { Power } from 'lucide-react';
import { useLang } from '../i18n/lang';
import { CHAPTER_CONFIGS, countChapterSolved } from './chapterEngine';
import { getLocalizedChapterConfig } from './chaptersEn';
import { ChapterState, PlayerRole } from './chapterTypes';

interface ChapterFinaleButtonProps {
  state: ChapterState;
  role: PlayerRole;
  isSolo: boolean;
  onPress: () => void;
}

export const ChapterFinaleButton: React.FC<ChapterFinaleButtonProps> = ({
  state,
  role,
  isSolo,
  onPress,
}) => {
  const { lang, t } = useLang();
  const cfg = getLocalizedChapterConfig(CHAPTER_CONFIGS[state.scenario], lang);
  const [now, setNow] = useState(() => Date.now());
  const windowMs = isSolo ? 8000 : 2500;

  const unlocked = state.sys8Solved;
  const myRemoteTs = state.finalPressedAt[role];
  const partnerRole: PlayerRole = role === 'p1' ? 'p2' : 'p1';
  const partnerRemoteTs = state.finalPressedAt[partnerRole];

  const [localArmed, setLocalArmed] = useState<{ p1: number | null; p2: number | null }>({
    p1: null,
    p2: null,
  });
  const seenRemoteRef = useRef<{ p1: number | null; p2: number | null }>({
    p1: null,
    p2: null,
  });

  useEffect(() => {
    const p1Ts = state.finalPressedAt.p1;
    const p2Ts = state.finalPressedAt.p2;
    const t = Date.now();
    let changed = false;
    const nextLocal = { ...localArmed };
    if (p1Ts !== seenRemoteRef.current.p1) {
      seenRemoteRef.current.p1 = p1Ts;
      nextLocal.p1 = p1Ts ? t : null;
      changed = true;
    }
    if (p2Ts !== seenRemoteRef.current.p2) {
      seenRemoteRef.current.p2 = p2Ts;
      nextLocal.p2 = p2Ts ? t : null;
      changed = true;
    }
    if (changed) {
      setLocalArmed(nextLocal);
      setNow(t);
    }
  }, [state.finalPressedAt.p1, state.finalPressedAt.p2]);

  const myRemaining = localArmed[role] ? Math.max(0, windowMs - (now - localArmed[role]!)) : 0;
  const partnerRemaining = localArmed[partnerRole]
    ? Math.max(0, windowMs - (now - localArmed[partnerRole]!))
    : 0;

  useEffect(() => {
    if (!unlocked || state.phase === 'escaped') return;
    if (!myRemoteTs && !partnerRemoteTs) return;
    const id = window.setInterval(() => setNow(Date.now()), 80);
    return () => window.clearInterval(id);
  }, [unlocked, state.phase, myRemoteTs, partnerRemoteTs]);

  const myArmed = myRemaining > 0;
  const partnerArmed = partnerRemaining > 0;
  const solvedCount = countChapterSolved(state);

  return (
    <div className={`abyss-panel abyss-finale-box ${unlocked ? 'is-unlocked' : ''}`}>
      <div className="abyss-title-bar">
        <span>{cfg.sys8.finaleTitle}</span>
        <span className={`mini-led ${unlocked ? 'led-green pulse' : 'led-red'}`} />
      </div>
      <div className="abyss-finale-body">
        {!unlocked ? (
          <div className="abyss-finale-locked">
            <Power size={28} opacity={0.55} />
            <strong>{solvedCount} / 8 {t('SYSTEME BEREIT', 'SYSTEMS READY')}</strong>
            <small>{t('Erst alle 7 Systeme + 6-stelligen Meta-Code lösen', 'Solve all 7 systems + 6-digit meta code first')}</small>
          </div>
        ) : (
          <div className="emergency-active-wrap">
            <button
              type="button"
              className={`surface-btn chapter-final-btn ${myArmed ? 'is-armed' : ''}`}
              onClick={onPress}
            >
              <Power size={22} />
              <span>{cfg.sys8.finaleBtnLine1}</span>
              <span>{cfg.sys8.finaleBtnLine2}</span>
            </button>
            <div className="sync-status-text">
              {partnerArmed ? (
                <span className="sync-urgent">
                  {t('PARTNER BEREIT!', 'PARTNER READY!')} ({(partnerRemaining / 1000).toFixed(1)}s)
                </span>
              ) : myArmed ? (
                <span className="sync-waiting">
                  {t('AKTIV', 'ACTIVE')} ({(myRemaining / 1000).toFixed(1)}s) – {t('PARTNER JETZT!', 'PARTNER NOW!')}
                </span>
              ) : (
                <span>
                  {isSolo
                    ? t(
                        `Drücken & innerhalb 8s bei ${role === 'p1' ? cfg.p2Name : cfg.p1Name} (Mitte) drücken`,
                        `Press & trigger within 8s at ${role === 'p1' ? cfg.p2Name : cfg.p1Name} (Center)`
                      )
                    : t('Gleichzeitig mit Partner auslösen (2,5s)', 'Trigger simultaneously with partner (2.5s)')}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
