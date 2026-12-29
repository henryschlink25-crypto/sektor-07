import React, { useEffect, useRef, useState } from 'react';
import { SYNC_WINDOW_ONLINE_MS, SYNC_WINDOW_SOLO_MS } from '../game/constants';
import { GameState, PlayerRole } from '../game/types';
import { useLang } from '../i18n/lang';

interface EmergencyButtonProps {
  state: GameState;
  role: PlayerRole;
  isSolo: boolean;
  onPress: () => void;
}

export const EmergencyButton: React.FC<EmergencyButtonProps> = ({
  state,
  role,
  isSolo,
  onPress,
}) => {
  const { t } = useLang();
  const [now, setNow] = useState(() => Date.now());
  const windowMs = isSolo ? SYNC_WINDOW_SOLO_MS : SYNC_WINDOW_ONLINE_MS;

  const myRemoteTs = state.finalButtonPressedAt[role];
  const partnerRole: PlayerRole = role === 'p1' ? 'p2' : 'p1';
  const partnerRemoteTs = state.finalButtonPressedAt[partnerRole];

  // Track local observation time whenever either remote timestamp changes (immune to cross-device clock skew)
  const [localArmed, setLocalArmed] = useState<{ p1: number | null; p2: number | null }>({
    p1: null,
    p2: null,
  });
  const seenRemoteRef = useRef<{ p1: number | null; p2: number | null }>({
    p1: null,
    p2: null,
  });

  useEffect(() => {
    const p1Ts = state.finalButtonPressedAt.p1;
    const p2Ts = state.finalButtonPressedAt.p2;
    const nowTs = Date.now();
    let changed = false;
    const nextLocal = { ...localArmed };

    if (p1Ts !== seenRemoteRef.current.p1) {
      seenRemoteRef.current.p1 = p1Ts;
      nextLocal.p1 = p1Ts ? nowTs : null;
      changed = true;
    }
    if (p2Ts !== seenRemoteRef.current.p2) {
      seenRemoteRef.current.p2 = p2Ts;
      nextLocal.p2 = p2Ts ? nowTs : null;
      changed = true;
    }
    if (changed) {
      setLocalArmed(nextLocal);
      setNow(nowTs);
    }
  }, [state.finalButtonPressedAt.p1, state.finalButtonPressedAt.p2]);

  const myLocalTime = localArmed[role];
  const partnerLocalTime = localArmed[partnerRole];

  const myRemaining = myLocalTime ? Math.max(0, windowMs - (now - myLocalTime)) : 0;
  const partnerRemaining = partnerLocalTime ? Math.max(0, windowMs - (now - partnerLocalTime)) : 0;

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
    <div className={`emergency-box ${unlocked ? 'is-unlocked' : 'is-locked'}`}>
      <div className="panel-screw tl" />
      <div className="panel-screw tr" />
      <div className="panel-screw bl" />
      <div className="panel-screw br" />

      <div className="emergency-header">
        <span>{t('NOT-ENTRIEGELUNG', 'EMERGENCY RELEASE')}</span>
        <span className={`mini-led ${unlocked ? 'led-green pulse' : 'led-red'}`} />
      </div>

      <div className="emergency-body">
        {!unlocked ? (
          <div className="hazard-cover">
            <div className="hazard-stripes" />
            <div className="hazard-text">
              {t('GESPERRT', 'LOCKED')}
              <small>{t('CODEWORT ERFORDERLICH', 'CODEWORD REQUIRED')}</small>
            </div>
          </div>
        ) : (
          <div className="emergency-active-wrap">
            <button
              type="button"
              className={`big-red-btn ${myArmed ? 'is-armed' : ''}`}
              onClick={onPress}
            >
              <span>{t('SCHOTT', 'OPEN')}</span>
              <span>{t('ÖFFNEN', 'HATCH')}</span>
            </button>
            <div className="sync-status-text">
              {partnerArmed ? (
                <span className="sync-urgent">
                  {t('PARTNER BEREIT!', 'PARTNER READY!')} ({(partnerRemaining / 1000).toFixed(1)}s)
                </span>
              ) : myArmed ? (
                <span className="sync-waiting">
                  {t('AKTIV', 'ARMED')} ({(myRemaining / 1000).toFixed(1)}s) – {t('PARTNER JETZT!', 'PARTNER NOW!')}
                </span>
              ) : (
                <span>
                  {isSolo
                    ? t(
                        'Drücken & innerhalb 8s auf anderer Konsole drücken',
                        'Press & hit the other console within 8s'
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
