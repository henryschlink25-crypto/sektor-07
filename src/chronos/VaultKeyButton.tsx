import React, { useEffect, useRef, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { CHRONOS_SYNC_ONLINE_MS, CHRONOS_SYNC_SOLO_MS } from './constants';
import { ChronosState, PlayerRole } from './types';
import { useLang } from '../i18n/lang';

interface VaultKeyButtonProps {
  state: ChronosState;
  role: PlayerRole;
  isSolo: boolean;
  onTurn: () => void;
}

export const VaultKeyButton: React.FC<VaultKeyButtonProps> = ({
  state,
  role,
  isSolo,
  onTurn,
}) => {
  const { t } = useLang();
  const [now, setNow] = useState(() => Date.now());
  const windowMs = isSolo ? CHRONOS_SYNC_SOLO_MS : CHRONOS_SYNC_ONLINE_MS;

  const myRemoteTs = state.finalKeyTurnedAt[role];
  const partnerRole: PlayerRole = role === 'p1' ? 'p2' : 'p1';
  const partnerRemoteTs = state.finalKeyTurnedAt[partnerRole];

  const [localArmed, setLocalArmed] = useState<{ p1: number | null; p2: number | null }>({
    p1: null,
    p2: null,
  });
  const seenRemoteRef = useRef<{ p1: number | null; p2: number | null }>({
    p1: null,
    p2: null,
  });

  useEffect(() => {
    const p1Ts = state.finalKeyTurnedAt.p1;
    const p2Ts = state.finalKeyTurnedAt.p2;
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
  }, [state.finalKeyTurnedAt.p1, state.finalKeyTurnedAt.p2]);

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
    <div className={`brass-panel chronos-finale-box ${unlocked ? 'is-unlocked' : ''}`}>
      <div className="brass-rivet tl" />
      <div className="brass-rivet tr" />
      <div className="brass-rivet bl" />
      <div className="brass-rivet br" />

      <div className="brass-title-bar">
        <span>{t('TRESOR-SCHLÜSSEL', 'VAULT KEY')}</span>
        <span className={`mini-led ${unlocked ? 'led-green pulse' : 'led-red'}`} />
      </div>

      <div className="chronos-finale-body">
        {!unlocked ? (
          <div className="vault-seal-locked">
            <KeyRound size={32} color="#92623a" />
            <span>{t('SCHLOSS GESPERRT', 'LOCK SEALED')}</span>
            <small>{t('6-STELLIGES CODEWORT ERFORDERLICH', '6-LETTER CODEWORD REQUIRED')}</small>
          </div>
        ) : (
          <div className="emergency-active-wrap">
            <button
              type="button"
              className={`brass-key-btn ${myArmed ? 'is-armed' : ''}`}
              onClick={onTurn}
            >
              <KeyRound size={30} />
              <span>{t('TRESOR', 'TURN')}</span>
              <span>{t('DREHEN', 'VAULT KEY')}</span>
            </button>
            <div className="sync-status-text">
              {partnerArmed ? (
                <span className="sync-urgent">
                  {t('PARTNER DREHT!', 'PARTNER TURNING!')} ({(partnerRemaining / 1000).toFixed(1)}s)
                </span>
              ) : myArmed ? (
                <span className="sync-waiting">
                  {t('GEDREHT', 'TURNED')} ({(myRemaining / 1000).toFixed(1)}s) – {t('PARTNER JETZT!', 'PARTNER NOW!')}
                </span>
              ) : (
                <span>
                  {isSolo
                    ? t(
                        `Drehen & innerhalb 8s auf Werkbank ${role === 'p1' ? 'B' : 'A'} drehen`,
                        `Turn & turn Workbench ${role === 'p1' ? 'B' : 'A'} within 8s`
                      )
                    : t(
                        'Gleichzeitig mit Partner drehen (2,5s Fenster)',
                        'Turn simultaneously with partner (2.5s window)'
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
