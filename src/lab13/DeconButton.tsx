import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useLang } from '../i18n/lang';
import { LAB_SYNC_ONLINE_MS, LAB_SYNC_SOLO_MS } from './constants';
import { Lab13State, PlayerRole } from './types';

interface DeconButtonProps {
  state: Lab13State;
  role: PlayerRole;
  isSolo: boolean;
  onPress: () => void;
}

export const DeconButton: React.FC<DeconButtonProps> = ({
  state,
  role,
  isSolo,
  onPress,
}) => {
  const { t } = useLang();
  const [now, setNow] = useState(() => Date.now());
  const windowMs = isSolo ? LAB_SYNC_SOLO_MS : LAB_SYNC_ONLINE_MS;

  const myRemoteTs = state.finalDeconPressedAt[role];
  const partnerRole: PlayerRole = role === 'p1' ? 'p2' : 'p1';
  const partnerRemoteTs = state.finalDeconPressedAt[partnerRole];

  const [localArmed, setLocalArmed] = useState<{ p1: number | null; p2: number | null }>({
    p1: null,
    p2: null,
  });
  const seenRemoteRef = useRef<{ p1: number | null; p2: number | null }>({
    p1: null,
    p2: null,
  });

  useEffect(() => {
    const p1Ts = state.finalDeconPressedAt.p1;
    const p2Ts = state.finalDeconPressedAt.p2;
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
  }, [state.finalDeconPressedAt.p1, state.finalDeconPressedAt.p2]);

  const myRemaining = localArmed[role] ? Math.max(0, windowMs - (now - localArmed[role]!)) : 0;
  const partnerRemaining = localArmed[partnerRole]
    ? Math.max(0, windowMs - (now - localArmed[partnerRole]!))
    : 0;

  useEffect(() => {
    if (!state.codeSolved || state.phase === 'escaped') return;
    if (!myRemoteTs && !partnerRemoteTs) return;
    const id = window.setInterval(() => setNow(Date.now()), 80);
    return () => window.clearInterval(id);
  }, [state.codeSolved, state.phase, myRemoteTs, partnerRemoteTs]);

  const unlocked = state.codeSolved;
  const myArmed = myRemaining > 0;
  const partnerArmed = partnerRemaining > 0;

  return (
    <div className={`lab-panel lab-finale-box ${unlocked ? 'is-unlocked' : ''}`}>
      <div className="lab-title-bar">
        <span>{t('DEKONTAMINATION · AUSGANG', 'DECONTAMINATION · EXIT')}</span>
        <span className={`mini-led ${unlocked ? 'led-green pulse' : 'led-red'}`} />
      </div>
      <div className="lab-finale-body">
        {!unlocked ? (
          <div className="lab-lock-placeholder">
            <ShieldCheck size={30} color="#475569" />
            <span>{t('QUARANTÄNE AKTIV', 'QUARANTINE ACTIVE')}</span>
            <small>{t('CODEWORT AUF KAMMER B EINGEBEN', 'ENTER CODEWORD IN CHAMBER B')}</small>
          </div>
        ) : (
          <div className="emergency-active-wrap">
            <button
              type="button"
              className={`decon-cyan-btn ${myArmed ? 'is-armed' : ''}`}
              onClick={onPress}
            >
              <span>{t('SCHLEUSE', 'OPEN')}</span>
              <span>{t('ÖFFNEN', 'AIRLOCK')}</span>
            </button>
            <div className="sync-status-text">
              {partnerArmed ? (
                <span className="sync-urgent">
                  {t(
                    `PARTNER BEREIT! (${(partnerRemaining / 1000).toFixed(1)}s)`,
                    `PARTNER READY! (${(partnerRemaining / 1000).toFixed(1)}s)`
                  )}
                </span>
              ) : myArmed ? (
                <span className="sync-waiting">
                  {t(
                    `AKTIV (${(myRemaining / 1000).toFixed(1)}s) – PARTNER JETZT!`,
                    `ACTIVE (${(myRemaining / 1000).toFixed(1)}s) – PARTNER NOW!`
                  )}
                </span>
              ) : (
                <span>
                  {isSolo
                    ? t(
                        `Drücken & innerhalb 8s auf Kammer ${role === 'p1' ? 'B' : 'A'} drücken`,
                        `Press & press in Chamber ${role === 'p1' ? 'B' : 'A'} within 8s`
                      )
                    : t(
                        'Gleichzeitig mit Partner drücken (2,5s Fenster)',
                        'Press simultaneously with partner (2.5s window)'
                      )}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
