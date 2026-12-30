import React, { useEffect, useRef, useState } from 'react';
import { Power } from 'lucide-react';
import { PlayerRole } from '../game/types';
import { useLang } from '../i18n/lang';

interface SyncFinaleButtonProps {
  role: PlayerRole;
  isSolo: boolean;
  unlocked: boolean;
  solvedCount: number;
  totalSystems: number;
  title: string;
  btnLine1: string;
  btnLine2: string;
  finalPressedAt: { p1: number | null; p2: number | null };
  onPress: () => void;
}

export const SyncFinaleButton: React.FC<SyncFinaleButtonProps> = ({
  role,
  isSolo,
  unlocked,
  solvedCount,
  totalSystems,
  title,
  btnLine1,
  btnLine2,
  finalPressedAt,
  onPress,
}) => {
  const { t } = useLang();
  const [nowTs, setNowTs] = useState(() => Date.now());
  const windowMs = isSolo ? 8000 : 2500;
  const partner: PlayerRole = role === 'p1' ? 'p2' : 'p1';

  const seenRemoteRef = useRef<{ p1: number | null; p2: number | null }>({ p1: null, p2: null });
  const localReceiptRef = useRef<{ p1: number | null; p2: number | null }>({ p1: null, p2: null });

  (['p1', 'p2'] as const).forEach((r) => {
    const val = finalPressedAt[r];
    if (val === null) {
      seenRemoteRef.current[r] = null;
      localReceiptRef.current[r] = null;
    } else if (val !== seenRemoteRef.current[r]) {
      seenRemoteRef.current[r] = val;
      localReceiptRef.current[r] = Date.now();
    }
  });

  const myAt = localReceiptRef.current[role];
  const partnerAt = localReceiptRef.current[partner];
  const myActive = myAt !== null && nowTs - myAt < windowMs;
  const partnerActive = partnerAt !== null && nowTs - partnerAt < windowMs;

  useEffect(() => {
    if (!myActive && !partnerActive) return;
    const id = window.setInterval(() => setNowTs(Date.now()), 80);
    return () => window.clearInterval(id);
  }, [myActive, partnerActive]);

  const remainingSec = partnerActive && partnerAt
    ? Math.max(0, (windowMs - (nowTs - partnerAt)) / 1000).toFixed(1)
    : myActive && myAt
      ? Math.max(0, (windowMs - (nowTs - myAt)) / 1000).toFixed(1)
      : null;

  return (
    <div className={`surface-panel ${unlocked ? 'is-unlocked' : ''}`}>
      <div className="abyss-title-bar">
        <span>{title}</span>
        <span className={`mini-led ${unlocked ? 'led-green' : 'led-red'}`} />
      </div>

      <div className="surface-body">
        {!unlocked ? (
          <div className="surface-locked">
            <strong>{t('NOT-SYSTEM GESPERRT', 'FINAL LOCK SEALED')}</strong>
            <span>
              {t(
                `${solvedCount} / ${totalSystems} SYSTEME BEREIT`,
                `${solvedCount} / ${totalSystems} SYSTEMS READY`
              )}
            </span>
          </div>
        ) : (
          <>
            <button
              type="button"
              className={`surface-trigger-btn ${myActive ? 'is-pressed' : ''} ${partnerActive ? 'partner-ready' : ''}`}
              onClick={onPress}
            >
              <Power size={24} />
              <span>{btnLine1}</span>
              <small>{btnLine2}</small>
            </button>

            <div className="surface-status-txt">
              {partnerActive && !myActive
                ? t(
                    `⚡ PARTNER BEREIT! JETZT DRÜCKEN! (${remainingSec}s)`,
                    `⚡ PARTNER READY! PRESS NOW! (${remainingSec}s)`
                  )
                : myActive && !partnerActive
                  ? isSolo
                    ? t(
                        `JETZT ANSICHT WECHSELN & DRÜCKEN! (${remainingSec}s)`,
                        `SWITCH VIEW & PRESS NOW! (${remainingSec}s)`
                      )
                    : t(`WARTE AUF PARTNER… (${remainingSec}s)`, `WAITING FOR PARTNER… (${remainingSec}s)`)
                  : t('Beide Spieler innerhalb 2,5 Sek. auslösen!', 'Both players trigger within 2.5 sec!')}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
