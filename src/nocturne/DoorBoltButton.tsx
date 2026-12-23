import React, { useEffect, useRef, useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { NOCTURNE_SYNC_ONLINE_MS, NOCTURNE_SYNC_SOLO_MS } from './constants';
import { allSealsOpen } from './engine';
import { NocturneState, PlayerRole } from './types';

interface DoorBoltButtonProps {
  state: NocturneState;
  role: PlayerRole;
  isSolo: boolean;
  onPress: () => void;
}

export const DoorBoltButton: React.FC<DoorBoltButtonProps> = ({
  state,
  role,
  isSolo,
  onPress,
}) => {
  const [now, setNow] = useState(() => Date.now());
  const windowMs = isSolo ? NOCTURNE_SYNC_SOLO_MS : NOCTURNE_SYNC_ONLINE_MS;

  const unlocked = allSealsOpen(state);
  const myRemoteTs = state.finalDoorPressedAt[role];
  const partnerRole: PlayerRole = role === 'p1' ? 'p2' : 'p1';
  const partnerRemoteTs = state.finalDoorPressedAt[partnerRole];

  const [localArmed, setLocalArmed] = useState<{ p1: number | null; p2: number | null }>({
    p1: null,
    p2: null,
  });
  const seenRemoteRef = useRef<{ p1: number | null; p2: number | null }>({
    p1: null,
    p2: null,
  });

  useEffect(() => {
    const p1Ts = state.finalDoorPressedAt.p1;
    const p2Ts = state.finalDoorPressedAt.p2;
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
  }, [state.finalDoorPressedAt.p1, state.finalDoorPressedAt.p2]);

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

  const seals = [
    { icon: '📯', ok: state.seal1Solved },
    { icon: '🦉', ok: state.seal2Solved },
    { icon: '❖', ok: state.seal3Solved },
    { icon: '✒', ok: state.seal4Solved },
  ];

  return (
    <div className={`nocturne-panel nocturne-door-box ${unlocked ? 'is-unlocked' : ''}`}>
      <div className="nocturne-title-bar">
        <span>HAUPTTÜR · 4 SIEGEL</span>
        <div className="seal-status-row">
          {seals.map((s) => (
            <span key={s.icon} className={`seal-pip ${s.ok ? 'is-open' : ''}`}>
              {s.icon}
            </span>
          ))}
        </div>
      </div>

      <div className="nocturne-door-body">
        {!unlocked ? (
          <div className="nocturne-door-locked">
            <Lock size={28} color="#9c7a4c" />
            <span>{seals.filter((s) => s.ok).length} / 4 SIEGEL GEBROCHEN</span>
            <small>Beliebige Reihenfolge</small>
          </div>
        ) : (
          <div className="emergency-active-wrap">
            <button
              type="button"
              className={`nocturne-door-btn ${myArmed ? 'is-armed' : ''}`}
              onClick={onPress}
            >
              <Unlock size={24} />
              <span>TÜR</span>
              <span>ÖFFNEN</span>
            </button>
            <div className="sync-status-text">
              {partnerArmed ? (
                <span className="sync-urgent">
                  PARTNER BEREIT! ({(partnerRemaining / 1000).toFixed(1)}s)
                </span>
              ) : myArmed ? (
                <span className="sync-waiting">
                  ENTRIEGELT ({(myRemaining / 1000).toFixed(1)}s) – PARTNER JETZT!
                </span>
              ) : (
                <span>
                  {isSolo
                    ? `Drücken & innerhalb 8s auf Tisch ${role === 'p1' ? 'Ost' : 'West'} drücken`
                    : 'Gleichzeitig mit Partner öffnen (2,5s)'}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
