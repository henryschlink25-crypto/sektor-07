import React, { useEffect, useRef, useState } from 'react';
import { Timer } from 'lucide-react';
import { useLang } from '../i18n/lang';

interface TaskTimerBarProps {
  /** Remote/state timestamp when the task timer started, or null if idle */
  startedAt: number | null;
  /** Duration in seconds for 2-player online mode (solo automatically gets 1.5x) */
  durationSec: number;
  isSolo: boolean;
  solved: boolean;
  /** Timestamp of most recent timeout reset to show brief feedback */
  timedOutAt?: number | null;
  onTimeout: () => void;
}

export const TaskTimerBar: React.FC<TaskTimerBarProps> = ({
  startedAt,
  durationSec,
  isSolo,
  solved,
  timedOutAt,
  onTimeout,
}) => {
  const { t } = useLang();
  const limitMs = Math.round((isSolo ? durationSec * 1.5 : durationSec) * 1000);
  const seenStartRef = useRef<number | null>(null);
  const localStartRef = useRef<number | null>(null);
  const firedForRef = useRef<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [showResetFlash, setShowResetFlash] = useState(false);

  // Anchor remote start timestamp to local receipt time (immune to device clock skew)
  if (startedAt === null) {
    seenStartRef.current = null;
    localStartRef.current = null;
    firedForRef.current = null;
  } else if (startedAt !== seenStartRef.current) {
    seenStartRef.current = startedAt;
    localStartRef.current = Date.now();
    firedForRef.current = null;
  }

  useEffect(() => {
    if (!timedOutAt) return;
    setShowResetFlash(true);
    const id = window.setTimeout(() => setShowResetFlash(false), 2600);
    return () => window.clearTimeout(id);
  }, [timedOutAt]);

  useEffect(() => {
    if (solved || startedAt === null) return;
    const id = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (
        localStartRef.current !== null &&
        current - localStartRef.current >= limitMs &&
        firedForRef.current !== seenStartRef.current
      ) {
        firedForRef.current = seenStartRef.current;
        onTimeout();
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [solved, startedAt, limitMs, onTimeout]);

  if (solved) return null;

  const displayLimitSec = Math.round(limitMs / 1000);

  if (startedAt === null || localStartRef.current === null) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          padding: '4px 9px',
          borderRadius: 6,
          background: showResetFlash ? 'rgba(220, 38, 38, 0.25)' : 'rgba(15, 23, 42, 0.65)',
          border: `1px solid ${showResetFlash ? '#ef4444' : 'rgba(148, 163, 184, 0.25)'}`,
          fontSize: 11,
          fontFamily: 'var(--font-mono)',
          color: showResetFlash ? '#fca5a5' : '#cbd5e1',
          marginBottom: 4,
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Timer size={12} />
          {showResetFlash
            ? t('ZEIT ABGELAUFEN — ZURÜCKGESETZT!', 'TIME UP — PUZZLE RESET!')
            : t(`ZEITLIMIT: ${displayLimitSec}s (startet beim 1. Klick)`, `TIME LIMIT: ${displayLimitSec}s (starts on 1st move)`)}
        </span>
        <strong>{displayLimitSec}s</strong>
      </div>
    );
  }

  const remainingMs = Math.max(0, limitMs - (now - localStartRef.current));
  const pct = Math.max(0, Math.min(100, (remainingMs / limitMs) * 100));
  const urgent = remainingMs <= 10000;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        padding: '4px 9px',
        borderRadius: 6,
        background: urgent ? 'rgba(153, 27, 27, 0.35)' : 'rgba(180, 83, 9, 0.2)',
        border: `1px solid ${urgent ? '#ef4444' : '#f59e0b'}`,
        marginBottom: 4,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 11,
          fontFamily: 'var(--font-mono)',
          color: urgent ? '#fca5a5' : '#fde68a',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Timer size={12} />
          {urgent
            ? t('BEEILUNG! SONST RESET!', 'HURRY! RESET IMMINENT!')
            : t('COUNTDOWN LÄUFT…', 'COUNTDOWN ACTIVE…')}
        </span>
        <strong>{(remainingMs / 1000).toFixed(1)}s</strong>
      </div>
      <div
        style={{
          width: '100%',
          height: 4,
          borderRadius: 999,
          background: 'rgba(15, 23, 42, 0.8)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: '100%',
            background: urgent ? '#ef4444' : '#f59e0b',
            transition: 'width 0.1s linear',
          }}
        />
      </div>
    </div>
  );
};
