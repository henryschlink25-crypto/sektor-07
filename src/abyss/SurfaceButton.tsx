import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpCircle } from 'lucide-react';
import { ABYSS_SYNC_ONLINE_MS, ABYSS_SYNC_SOLO_MS } from './constants';
import { countSolvedSystems } from './engine';
import { AbyssState, PlayerRole } from './types';
import { useLang } from '../i18n/lang';

interface SurfaceButtonProps {
  state: AbyssState;
  role: PlayerRole;
  isSolo: boolean;
  onPress: () => void;
}

export const SurfaceButton: React.FC<SurfaceButtonProps> = ({
  state,
  role,
  isSolo,
  onPress,
}) => {
  const { t } = useLang();
  const [now, setNow] = useState(() => Date.now());
  const windowMs = isSolo ? ABYSS_SYNC_SOLO_MS : ABYSS_SYNC_ONLINE_MS;

  const unlocked = state.p8MetaCodeSolved;
  const myRemoteTs = state.finalSurfacePressedAt[role];
  const partnerRole: PlayerRole = role === 'p1' ? 'p2' : 'p1';
  const partnerRemoteTs = state.finalSurfacePressedAt[partnerRole];

  const [localArmed, setLocalArmed] = useState<{ p1: number | null; p2: number | null }>({
    p1: null,
    p2: null,
  });
  const seenRemoteRef = useRef<{ p1: number | null; p2: number | null }>({
    p1: null,
    p2: null,
  });

  useEffect(() => {
    const p1Ts = state.finalSurfacePressedAt.p1;
    const p2Ts = state.finalSurfacePressedAt.p2;
    const ts = Date.now();
    let changed = false;
    const nextLocal = { ...localArmed };
    if (p1Ts !== seenRemoteRef.current.p1) {
      seenRemoteRef.current.p1 = p1Ts;
      nextLocal.p1 = p1Ts ? ts : null;
      changed = true;
    }
    if (p2Ts !== seenRemoteRef.current.p2) {
      seenRemoteRef.current.p2 = p2Ts;
      nextLocal.p2 = p2Ts ? ts : null;
      changed = true;
    }
    if (changed) {
      setLocalArmed(nextLocal);
      setNow(ts);
    }
  }, [state.finalSurfacePressedAt.p1, state.finalSurfacePressedAt.p2]);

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
  const solvedCount = countSolvedSystems(state);

  return (
    <div className={`abyss-panel abyss-finale-box ${unlocked ? 'is-unlocked' : ''}`}>
      <div className="abyss-title-bar">
        <span>{t('NOT-AUFTAUCHEN · BALLAST', 'EMERGENCY SURFACE · BALLAST')}</span>
        <span className={`mini-led ${unlocked ? 'led-green pulse' : 'led-red'}`} />
      </div>
      <div className="abyss-finale-body">
        {!unlocked ? (
          <div className="abyss-finale-locked">
            <ArrowUpCircle size={28} color="#38bdf8" opacity={0.5} />
            <strong>{solvedCount} / 8 {t('SYSTEME BEREIT', 'SYSTEMS READY')}</strong>
            <small>
              {t(
                'Erst alle 7 Systeme + Auftauch-Code (Brücke Mitte) lösen',
                'Solve all 7 systems + Surfacing Code (Bridge Center) first'
              )}
            </small>
          </div>
        ) : (
          <div className="emergency-active-wrap">
            <button
              type="button"
              className={`surface-btn ${myArmed ? 'is-armed' : ''}`}
              onClick={onPress}
            >
              <ArrowUpCircle size={24} />
              <span>{t('BALLAST', 'BLOW')}</span>
              <span>{t('AUSBLASEN', 'BALLAST')}</span>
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
                        `Drücken & innerhalb 8s auf ${role === 'p1' ? 'Maschinenraum' : 'Brücke'} (Mitte) drücken`,
                        `Press & within 8s press on ${role === 'p1' ? 'Engine Room' : 'Bridge'} (Center)`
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
