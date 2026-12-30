import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Delete, Lock, Unlock } from 'lucide-react';
import { SyncFinaleButton } from '../components/SyncFinaleButton';
import { TaskTimerBar } from '../components/TaskTimerBar';
import { bunkerAudio } from '../game/audio';
import { useLang } from '../i18n/lang';
import {
  allFiveObsSolved,
  CATALOG_ENTRIES,
  CONSTELLATION_EDGES,
  CONSTELLATION_STARS,
  countObservatorySolved,
  ENGRAVED_MIRROR_CIPHER,
  getPrismColorInfo,
  isDomeAligned,
  LASER_GOAL,
  LASER_MIRRORS,
  LASER_SENSORS,
  ORRERY_PLANETS,
  PRISM_TARGETS,
  TARGET_ELEVATION,
  traceLaser,
} from './engine';
import { ObservatoryAction, ObservatoryState, ObservatoryView } from './types';

interface Player1ObservatoryProps {
  state: ObservatoryState;
  isSolo: boolean;
  dispatch: (action: ObservatoryAction) => void;
}

const COLS = ['A', 'B', 'C', 'D', 'E'] as const;
const ROWS = ['1', '2', '3', '4', '5'] as const;
const CELL = 72;
const GRID_PAD = 34;

function gridCenter(coord: number): number {
  return GRID_PAD + coord * CELL + CELL / 2;
}

function planetXY(orbitR: number, step: number): { x: number; y: number } {
  const rad = ((step * 90 - 90) * Math.PI) / 180;
  return {
    x: 160 + orbitR * Math.cos(rad),
    y: 160 + orbitR * Math.sin(rad),
  };
}

export const OBS_SCOPED_STYLES = `
.obs-stage .obs-starfield-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.72;
  background-image:
    radial-gradient(1.5px 1.5px at 8% 14%, rgba(253, 230, 138, 0.75), transparent),
    radial-gradient(1.5px 1.5px at 22% 76%, rgba(165, 180, 252, 0.65), transparent),
    radial-gradient(2px 2px at 41% 19%, rgba(254, 240, 138, 0.8), transparent),
    radial-gradient(1.5px 1.5px at 67% 32%, rgba(125, 211, 252, 0.7), transparent),
    radial-gradient(2px 2px at 84% 12%, rgba(253, 224, 71, 0.75), transparent),
    radial-gradient(1.5px 1.5px at 91% 68%, rgba(196, 181, 253, 0.65), transparent),
    radial-gradient(1.5px 1.5px at 54% 84%, rgba(253, 230, 138, 0.55), transparent),
    radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.08) 0 210px, transparent 211px),
    radial-gradient(circle at 50% 50%, rgba(251, 191, 36, 0.05) 0 380px, transparent 381px);
}

.obs-stage .obs-body {
  flex: 1;
  padding: 10px 14px 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  min-height: 0;
}

.obs-stage .obs-info-bar {
  font-family: var(--font-mono);
  font-size: 11px;
  color: #e0e7ff;
  background: rgba(9, 11, 29, 0.82);
  border: 1px solid rgba(129, 140, 248, 0.4);
  border-radius: 5px;
  padding: 6px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.obs-stage .obs-info-bar.is-amber {
  border-color: rgba(245, 158, 11, 0.55);
  color: #fde68a;
}

.obs-stage .obs-info-bar.is-cyan {
  border-color: rgba(34, 211, 238, 0.55);
  color: #a5f3fc;
}

.obs-stage .obs-info-bar.is-ok {
  border-color: #22c55e;
  background: rgba(20, 83, 45, 0.32);
  color: #86efac;
}

.obs-stage .obs-info-bar.is-err {
  border-color: #ef4444;
  background: rgba(127, 29, 29, 0.36);
  color: #fca5a5;
}

.obs-stage .obs-svg-frame {
  background: radial-gradient(circle at 50% 45%, #121536 0%, #07091b 100%);
  border: 1.5px solid rgba(99, 102, 241, 0.45);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
}

.obs-stage .obs-lore-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.obs-stage .obs-lore-card {
  background: rgba(8, 10, 26, 0.85);
  border: 1.5px solid rgba(129, 140, 248, 0.38);
  border-radius: 7px;
  padding: 9px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  text-align: center;
}

.obs-stage .obs-lore-card.amber-clue {
  border-color: rgba(245, 158, 11, 0.65);
}

.obs-stage .obs-lore-card.cyan-clue {
  border-color: rgba(34, 211, 238, 0.65);
}

.obs-stage .obs-lore-card small {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: #94a3b8;
}

.obs-stage .obs-lore-card strong {
  font-family: var(--font-display);
  font-size: 13.5px;
  color: #fef3c7;
  letter-spacing: 0.04em;
}

.obs-stage .obs-prism-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.obs-stage .obs-prism-card {
  background: rgba(8, 10, 26, 0.84);
  border: 1.5px solid rgba(99, 102, 241, 0.45);
  border-radius: 8px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.obs-stage .obs-prism-card.is-match {
  border-color: #22c55e;
  box-shadow: 0 0 14px rgba(34, 197, 94, 0.28);
}

.obs-stage .obs-ch-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-display);
  font-size: 13px;
  color: #e0e7ff;
}

.obs-stage .obs-target-tag {
  font-family: var(--font-mono);
  font-size: 10.5px;
  padding: 4px 6px;
  border-radius: 4px;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.3);
  color: #cbd5e1;
  text-align: center;
}

.obs-stage .obs-sw-btn {
  width: 100%;
  padding: 8px 6px;
  border-radius: 6px;
  border: 1.5px solid rgba(148, 163, 184, 0.35);
  background: #0f172a;
  color: #94a3b8;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: all 0.14s ease;
}

.obs-stage .obs-sw-btn:hover:not(:disabled) {
  filter: brightness(1.15);
}

.obs-stage .obs-sw-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.obs-stage .obs-sw-btn.is-red {
  background: rgba(239, 68, 68, 0.28);
  border-color: #ef4444;
  color: #fecaca;
  box-shadow: 0 0 12px rgba(239, 68, 68, 0.35);
}

.obs-stage .obs-sw-btn.is-green {
  background: rgba(34, 197, 94, 0.28);
  border-color: #22c55e;
  color: #bbf7d0;
  box-shadow: 0 0 12px rgba(34, 197, 94, 0.35);
}

.obs-stage .obs-sw-btn.is-blue {
  background: rgba(59, 130, 246, 0.3);
  border-color: #3b82f6;
  color: #bfdbfe;
  box-shadow: 0 0 12px rgba(59, 130, 246, 0.38);
}

.obs-stage .obs-sw-btn.is-high {
  background: rgba(245, 158, 11, 0.28);
  border-color: #fbbf24;
  color: #fef3c7;
  box-shadow: 0 0 12px rgba(251, 191, 36, 0.35);
}

.obs-stage .obs-readonly-row {
  display: flex;
  gap: 6px;
}

.obs-stage .obs-ro-pill {
  flex: 1;
  font-family: var(--font-mono);
  font-size: 10px;
  text-align: center;
  padding: 4px 2px;
  border-radius: 4px;
  background: rgba(15, 23, 42, 0.72);
  border: 1px dashed rgba(148, 163, 184, 0.32);
  color: #64748b;
}

.obs-stage .obs-ro-pill.is-lit {
  color: #f8fafc;
  border-style: solid;
  border-color: #a5b4fc;
  background: rgba(79, 70, 229, 0.3);
}

.obs-stage .obs-brass-btn {
  background: linear-gradient(180deg, #b45309 0%, #78350f 100%);
  border: 1.5px solid #fbbf24;
  border-radius: 7px;
  color: #fef3c7;
  font-family: var(--font-display);
  font-size: 13px;
  letter-spacing: 0.05em;
  padding: 9px 12px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  transition: transform 0.1s ease, filter 0.15s ease;
}

.obs-stage .obs-brass-btn:hover:not(:disabled) {
  filter: brightness(1.12);
}

.obs-stage .obs-brass-btn:active:not(:disabled) {
  transform: translateY(1px);
}

.obs-stage .obs-brass-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.obs-stage .obs-brass-btn.is-cyan {
  background: linear-gradient(180deg, #0e7490 0%, #164e63 100%);
  border-color: #22d3ee;
  color: #ecfeff;
}

.obs-stage .obs-brass-btn small {
  font-family: var(--font-mono);
  font-size: 10.5px;
  opacity: 0.9;
}

.obs-stage .obs-dial-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.obs-stage .obs-dial-val {
  min-width: 78px;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 26px;
  font-weight: 700;
  color: #fde047;
  background: #07091b;
  border: 1.5px solid #4f46e5;
  border-radius: 6px;
  padding: 5px 8px;
}

.obs-stage .obs-dial-val.is-ok {
  border-color: #22c55e;
  color: #4ade80;
  box-shadow: 0 0 12px rgba(34, 197, 94, 0.35);
}

.obs-stage .obs-catalog-row {
  display: grid;
  grid-template-columns: 74px 1fr 64px;
  align-items: center;
  gap: 10px;
  background: rgba(8, 10, 26, 0.85);
  border: 1px solid rgba(129, 140, 248, 0.35);
  border-radius: 6px;
  padding: 8px 12px;
  font-family: var(--font-mono);
  font-size: 12px;
}

.obs-stage .obs-plaque-reveal {
  flex: 1;
  background: radial-gradient(circle at 50% 40%, #1e1b4b 0%, #090b1d 100%);
  border: 2px solid #fbbf24;
  border-radius: 10px;
  padding: 18px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-align: center;
}

.obs-stage .obs-plaque-word {
  font-family: var(--font-mono);
  font-size: 38px;
  font-weight: 700;
  letter-spacing: 0.28em;
  color: #fde047;
  padding: 8px 20px 8px 26px;
  background: rgba(7, 9, 27, 0.9);
  border: 1.5px solid #f59e0b;
  border-radius: 8px;
  text-shadow: 0 0 18px rgba(251, 191, 36, 0.55);
}

/* Fallback / polished styling for SyncFinaleButton inside Observatory stage */
.obs-stage .surface-panel {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #181a3d 0%, #10122c 100%);
  border: 1.5px solid #4f46e5;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 12px 26px rgba(0, 0, 0, 0.6);
}

.obs-stage .surface-panel.is-unlocked {
  border-color: #fbbf24;
  box-shadow: 0 0 24px rgba(251, 191, 36, 0.35);
}

.obs-stage .surface-body {
  flex: 1;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-align: center;
}

.obs-stage .surface-locked {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  font-family: var(--font-display);
  color: #a5b4fc;
}

.obs-stage .surface-locked strong {
  font-size: 16px;
  letter-spacing: 0.08em;
}

.obs-stage .surface-locked span {
  font-family: var(--font-mono);
  font-size: 12px;
  color: #94a3b8;
}

.obs-stage .surface-trigger-btn {
  width: 176px;
  height: 108px;
  border-radius: 14px;
  border: 2.5px solid #fbbf24;
  background: radial-gradient(circle at 50% 30%, #f59e0b 0%, #b45309 65%, #78350f 100%);
  color: #fffbeb;
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.08em;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  box-shadow: 0 6px 0 #451a03, 0 0 24px rgba(245, 158, 11, 0.55);
  transition: transform 0.1s ease, box-shadow 0.15s ease;
}

.obs-stage .surface-trigger-btn:active {
  transform: translateY(3px);
}

.obs-stage .surface-trigger-btn.is-pressed,
.obs-stage .surface-trigger-btn.partner-ready {
  border-color: #4ade80;
  background: radial-gradient(circle at 50% 30%, #22c55e 0%, #15803d 70%, #14532d 100%);
  box-shadow: 0 6px 0 #052e16, 0 0 30px rgba(74, 222, 128, 0.75);
}

.obs-stage .surface-trigger-btn small {
  font-size: 13px;
  letter-spacing: 0.12em;
}

.obs-stage .surface-status-txt {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: #fde68a;
}

.obs-stage .obs-atbash-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
}

.obs-stage .obs-atbash-cell {
  background: rgba(7, 9, 27, 0.85);
  border: 1px solid rgba(129, 140, 248, 0.35);
  border-radius: 4px;
  padding: 4px 2px;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: #e0e7ff;
}

.obs-stage .obs-atbash-cell strong {
  color: #fde047;
}
`;

export const Player1Observatory: React.FC<Player1ObservatoryProps> = ({
  state,
  isSolo,
  dispatch,
}) => {
  const { lang, t } = useLang();
  const [view, setView] = useState<ObservatoryView>(0);
  const [safeErr, setSafeErr] = useState(false);

  useEffect(() => {
    if (!state.catalogSafeErrorAt) {
      setSafeErr(false);
      return;
    }
    setSafeErr(true);
    const id = window.setTimeout(() => setSafeErr(false), 1500);
    return () => window.clearTimeout(id);
  }, [state.catalogSafeErrorAt]);

  const laserTrace = useMemo(() => traceLaser(state.mirrors), [state.mirrors]);
  const fiveReady = allFiveObsSolved(state);
  const domeAligned = isDomeAligned(state);
  const solvedCount = countObservatorySolved(state);
  const activeEdgesCount = state.constellationEdges.filter(Boolean).length;

  const laserPathAttr = laserTrace.points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${gridCenter(pt.x)} ${gridCenter(pt.y)}`)
    .join(' ');

  const views = [
    {
      id: 0 as ObservatoryView,
      label: t('1. LASER & STERNE', '1. LASER & STARS'),
      badge: state.sys1LaserSolved && state.sys3ConstellationSolved ? '✓' : '',
    },
    {
      id: 1 as ObservatoryView,
      label: t('2. PRISMA & KUPPEL', '2. PRISM & DOME'),
      badge: state.sys2PrismSolved && domeAligned ? '✓' : '',
    },
    {
      id: 2 as ObservatoryView,
      label: t('3. ORRERY & KATALOG', '3. ORRERY & CATALOG'),
      badge: state.sys4OrrerySolved && state.sys5SafeSolved ? '✓' : '',
    },
  ];

  const handleToggleMirror = (index: 0 | 1 | 2 | 3 | 4 | 5) => {
    if (state.sys1LaserSolved) return;
    const def = LASER_MIRRORS[index];
    if (def.owner !== 'p1') return;
    bunkerAudio.playDialTick();
    dispatch({ type: 'TOGGLE_MIRROR', index, by: 'p1' });
  };

  const handleTogglePrism = (chamber: 0 | 1 | 2, channel: 'r' | 'b') => {
    if (state.sys2PrismSolved) return;
    bunkerAudio.playSwitch(!state.prisms[chamber][channel]);
    dispatch({ type: 'TOGGLE_PRISM_CHANNEL', chamber, channel, by: 'p1' });
  };

  const handleToggleEdge = (index: number) => {
    if (state.sys3ConstellationSolved) return;
    if (CONSTELLATION_EDGES[index].owner !== 'p1') return;
    bunkerAudio.playSwitch(!state.constellationEdges[index]);
    dispatch({ type: 'TOGGLE_CONSTELLATION_EDGE', index, by: 'p1' });
  };

  const handlePullLever = (lever: 'A' | 'B') => {
    if (state.sys4OrrerySolved) return;
    bunkerAudio.playDialTick();
    dispatch({ type: 'PULL_ORRERY_LEVER', lever, by: 'p1' });
  };

  const handleTimeoutSys1 = useCallback(() => {
    bunkerAudio.playError();
    dispatch({ type: 'TIMEOUT_OBS_SYS', sys: 1 });
  }, [dispatch]);

  const handleTimeoutSys2 = useCallback(() => {
    bunkerAudio.playError();
    dispatch({ type: 'TIMEOUT_OBS_SYS', sys: 2 });
  }, [dispatch]);

  const handleTimeoutSys4 = useCallback(() => {
    bunkerAudio.playError();
    dispatch({ type: 'TIMEOUT_OBS_SYS', sys: 4 });
  }, [dispatch]);

  // Dome Reticle geometry
  const azRad = ((state.domeAzimuth - 90) * Math.PI) / 180;
  const azX = 72 + 52 * Math.cos(azRad);
  const azY = 72 + 52 * Math.sin(azRad);
  const elRatio = state.domeElevation / 90;
  const elY = 122 - elRatio * 96;

  return (
    <div className="console-stage abyss-stage theme-sternwarte obs-stage">
      <style>{OBS_SCOPED_STYLES}</style>
      <div className="obs-starfield-bg" />

      {/* 3-Wall Navigation Bar */}
      <div className="abyss-wall-nav">
        <button
          type="button"
          className="wall-arrow-btn"
          disabled={view === 0}
          onClick={() => setView((v) => Math.max(0, v - 1) as ObservatoryView)}
          aria-label={t('Wand links', 'Wall left')}
        >
          <ChevronLeft size={18} />
        </button>
        <div className="wall-tabs abyss-wall-tabs">
          {views.map((v) => (
            <button
              key={v.id}
              type="button"
              className={`wall-tab ${view === v.id ? 'is-active' : ''}`}
              onClick={() => setView(v.id)}
            >
              <span>{v.label}</span>
              {v.badge && <em className="tab-done">{v.badge}</em>}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="wall-arrow-btn"
          disabled={view === 2}
          onClick={() => setView((v) => Math.min(2, v + 1) as ObservatoryView)}
          aria-label={t('Wand rechts', 'Wall right')}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Edge Turn Chevrons */}
      {view > 0 && (
        <button
          type="button"
          className="edge-turn-btn left"
          onClick={() => setView((v) => (v - 1) as ObservatoryView)}
          title={t('Nach links drehen', 'Turn left')}
        >
          <ChevronLeft size={26} />
        </button>
      )}
      {view < 2 && (
        <button
          type="button"
          className="edge-turn-btn right"
          onClick={() => setView((v) => (v + 1) as ObservatoryView)}
          title={t('Nach rechts drehen', 'Turn right')}
        >
          <ChevronRight size={26} />
        </button>
      )}

      {/* ==================== WALL 0: LASER LABYRINTH + CONSTELLATION CANVAS ==================== */}
      {view === 0 && (
        <>
          {/* SYSTEM 1: LIVE 5x5 LASER & MIRROR LABYRINTH */}
          <div className="abyss-panel" style={{ left: 52, top: 58, width: 576, height: 644 }}>
            <div className="abyss-title-bar">
              <span>{t('SYS 1 · LICHTSTRAHL-SPIEGEL-LABYRINTH', 'SYS 1 · LASER & MIRROR LABYRINTH')}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="abyss-pill">
                  {t('SENSOREN', 'SENSORS')} {laserTrace.hitSensors.length}/4
                </span>
                <span className={`mini-led ${state.sys1LaserSolved ? 'led-green' : 'led-amber'}`} />
              </span>
            </div>

            <div className="obs-body">
              <div className="obs-info-bar is-amber">
                <span>
                  {t(
                    'KUPPEL (DU): Drehe deine 3 BERNSTEIN-Spiegel (M1, M3, M5 · / → \\ → ·). Archiv dreht CYAN.',
                    'DOME (YOU): Rotate your 3 AMBER mirrors (M1, M3, M5 · / → \\ → ·). Archive rotates CYAN.'
                  )}
                </span>
              </div>

              <TaskTimerBar
                startedAt={state.sys1TimerStartedAt}
                durationSec={35}
                isSolo={isSolo}
                solved={state.sys1LaserSolved}
                timedOutAt={state.sys1TimedOutAt}
                onTimeout={handleTimeoutSys1}
              />

              <div className="obs-svg-frame" style={{ flex: 1, minHeight: 0 }}>
                <svg viewBox="0 0 420 420" style={{ width: '100%', height: '100%', maxWidth: 432, maxHeight: 432 }}>
                  <defs>
                    <filter id="p1-laser-glow" x="-30%" y="-30%" width="160%" height="160%">
                      <feGaussianBlur stdDeviation="4.5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Column & Row Coordinate Labels */}
                  {COLS.map((c, ci) => (
                    <text
                      key={c}
                      x={gridCenter(ci)}
                      y={21}
                      textAnchor="middle"
                      fill="#a5b4fc"
                      fontSize="12"
                      fontFamily="monospace"
                      fontWeight="700"
                    >
                      {c}
                    </text>
                  ))}
                  {ROWS.map((r, ri) => (
                    <text
                      key={r}
                      x={17}
                      y={gridCenter(ri) + 4}
                      textAnchor="middle"
                      fill="#a5b4fc"
                      fontSize="12"
                      fontFamily="monospace"
                      fontWeight="700"
                    >
                      {r}
                    </text>
                  ))}

                  {/* 5x5 Optical Chamber Cells */}
                  {Array.from({ length: 5 }).map((_, y) =>
                    Array.from({ length: 5 }).map((__, x) => (
                      <rect
                        key={`${x}-${y}`}
                        x={GRID_PAD + x * CELL + 2}
                        y={GRID_PAD + y * CELL + 2}
                        width={CELL - 4}
                        height={CELL - 4}
                        rx={7}
                        fill="rgba(16, 20, 48, 0.85)"
                        stroke="rgba(99, 102, 241, 0.35)"
                        strokeWidth={1.2}
                      />
                    ))
                  )}

                  {/* Laser Emitter Cannon at left edge of (0,0) */}
                  <g>
                    <rect x={2} y={gridCenter(0) - 11} width={28} height={22} rx={4} fill="#b45309" stroke="#fbbf24" strokeWidth={1.5} />
                    <polygon
                      points={`30,${gridCenter(0) - 6} 39,${gridCenter(0)} 30,${gridCenter(0) + 6}`}
                      fill="#fde047"
                    />
                  </g>

                  {/* Live Golden Laser Beam */}
                  <path
                    d={laserPathAttr}
                    fill="none"
                    stroke="rgba(251, 191, 36, 0.35)"
                    strokeWidth={11}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#p1-laser-glow)"
                  />
                  <path
                    d={laserPathAttr}
                    fill="none"
                    stroke="#facc15"
                    strokeWidth={4.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={laserPathAttr}
                    fill="none"
                    stroke="#fefce8"
                    strokeWidth={1.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* P1-Visible Optical Sensors (S1 & S3) */}
                  {LASER_SENSORS.filter((s) => s.visibleTo === 'p1').map((s) => {
                    const cx = gridCenter(s.x);
                    const cy = gridCenter(s.y);
                    const lit = laserTrace.hitSensors.includes(s.index);
                    return (
                      <g key={s.id}>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={lit ? 22 : 18}
                          fill={lit ? 'rgba(34, 197, 94, 0.25)' : 'rgba(245, 158, 11, 0.14)'}
                          stroke={lit ? '#4ade80' : '#fbbf24'}
                          strokeWidth={2}
                          strokeDasharray={lit ? undefined : '4 3'}
                        />
                        <polygon
                          points={`${cx},${cy - 11} ${cx + 11},${cy} ${cx},${cy + 11} ${cx - 11},${cy}`}
                          fill={lit ? '#4ade80' : '#f59e0b'}
                          stroke="#fff"
                          strokeWidth={1.2}
                        />
                        <text
                          x={cx}
                          y={cy + 27}
                          textAnchor="middle"
                          fill={lit ? '#86efac' : '#fde68a'}
                          fontSize="10"
                          fontFamily="monospace"
                          fontWeight="700"
                        >
                          {s.id}
                        </text>
                      </g>
                    );
                  })}

                  {/* Main Prism Receiver (GOAL at E2 = 4,1) */}
                  {(() => {
                    const gx = gridCenter(LASER_GOAL.x);
                    const gy = gridCenter(LASER_GOAL.y);
                    const hit = laserTrace.goalHit;
                    return (
                      <g>
                        <circle
                          cx={gx}
                          cy={gy}
                          r={hit ? 27 : 22}
                          fill={hit ? 'rgba(74, 222, 128, 0.28)' : 'rgba(129, 140, 248, 0.2)'}
                          stroke={hit ? '#4ade80' : '#a5b4fc'}
                          strokeWidth={2.2}
                        />
                        <polygon
                          points={`${gx},${gy - 16} ${gx + 14},${gy + 11} ${gx - 14},${gy + 11}`}
                          fill={hit ? '#fde047' : '#312e81'}
                          stroke={hit ? '#4ade80' : '#e0e7ff'}
                          strokeWidth={2}
                        />
                        <text
                          x={gx}
                          y={gy + 29}
                          textAnchor="middle"
                          fill={hit ? '#86efac' : '#e0e7ff'}
                          fontSize="9.5"
                          fontFamily="monospace"
                          fontWeight="700"
                        >
                          {t('ZIEL', 'GOAL')}
                        </text>
                      </g>
                    );
                  })()}

                  {/* 6 Rotatable Mirrors (M1, M3, M5 Amber clickable by P1; M2, M4, M6 Cyan owned by P2) */}
                  {LASER_MIRRORS.map((m) => {
                    const cx = gridCenter(m.x);
                    const cy = gridCenter(m.y);
                    const slash = state.mirrors[m.index];
                    const isMine = m.owner === 'p1';
                    const isOff = slash === 'off';
                    const x1 = cx - 20;
                    const y1 = slash === '/' ? cy + 20 : cy - 20;
                    const x2 = cx + 20;
                    const y2 = slash === '/' ? cy - 20 : cy + 20;
                    return (
                      <g
                        key={m.id}
                        onClick={() => isMine && handleToggleMirror(m.index)}
                        style={{ cursor: isMine && !state.sys1LaserSolved ? 'pointer' : 'default' }}
                      >
                        <rect
                          x={GRID_PAD + m.x * CELL + 4}
                          y={GRID_PAD + m.y * CELL + 4}
                          width={CELL - 8}
                          height={CELL - 8}
                          rx={6}
                          fill={
                            isMine
                              ? isOff
                                ? 'rgba(245, 158, 11, 0.06)'
                                : 'rgba(245, 158, 11, 0.14)'
                              : isOff
                                ? 'rgba(34, 211, 238, 0.04)'
                                : 'rgba(34, 211, 238, 0.08)'
                          }
                          stroke={isMine ? (isOff ? 'rgba(245, 158, 11, 0.65)' : '#f59e0b') : 'rgba(34, 211, 238, 0.55)'}
                          strokeWidth={isMine ? 2 : 1.2}
                          strokeDasharray={isMine ? undefined : '4 3'}
                        />
                        {isOff ? (
                          <>
                            <line
                              x1={cx - 18}
                              y1={cy}
                              x2={cx + 18}
                              y2={cy}
                              stroke="rgba(100, 116, 139, 0.65)"
                              strokeWidth={5}
                              strokeLinecap="round"
                            />
                            <line
                              x1={cx - 15}
                              y1={cy}
                              x2={cx + 15}
                              y2={cy}
                              stroke="#94a3b8"
                              strokeWidth={1.4}
                              strokeDasharray="3 3"
                              strokeLinecap="round"
                            />
                            <circle
                              cx={cx}
                              cy={cy}
                              r={4}
                              fill="#1e293b"
                              stroke={isMine ? '#f59e0b' : '#22d3ee'}
                              strokeWidth={1.2}
                            />
                          </>
                        ) : (
                          <>
                            <line
                              x1={x1}
                              y1={y1}
                              x2={x2}
                              y2={y2}
                              stroke={isMine ? '#fbbf24' : '#22d3ee'}
                              strokeWidth={7}
                              strokeLinecap="round"
                            />
                            <line
                              x1={x1}
                              y1={y1}
                              x2={x2}
                              y2={y2}
                              stroke="#ffffff"
                              strokeWidth={2}
                              strokeLinecap="round"
                            />
                          </>
                        )}
                        <text
                          x={GRID_PAD + m.x * CELL + 10}
                          y={GRID_PAD + m.y * CELL + 17}
                          fill={isMine ? '#fde68a' : '#67e8f9'}
                          fontSize="10"
                          fontFamily="monospace"
                          fontWeight="700"
                        >
                          {m.id}
                        </text>
                        <text
                          x={GRID_PAD + m.x * CELL + CELL - 10}
                          y={GRID_PAD + m.y * CELL + CELL - 9}
                          textAnchor="end"
                          fill={isOff ? '#94a3b8' : isMine ? '#fbbf24' : '#67e8f9'}
                          fontSize="11"
                          fontFamily="monospace"
                          fontWeight="700"
                        >
                          {isOff ? '·' : slash}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className={`obs-info-bar ${state.sys1LaserSolved ? 'is-ok' : ''}`}>
                <span>
                  {state.sys1LaserSolved
                    ? t('✓ HAUPT-PRISMA EMPFÄNGT VOLLEN STRAHL — SYSTEM 1 GELÖST!', '✓ MAIN PRISM LOCKED ON BEAM — SYSTEM 1 SOLVED!')
                    : t(
                        `Deine Sensoren: S1 (B1) & S3 (A4) · Partner hat S2 & S4 · Ziel: ${laserTrace.goalHit ? 'TREFFER' : 'OFFEN'}`,
                        `Your sensors: S1 (B1) & S3 (A4) · Partner sees S2 & S4 · Goal: ${laserTrace.goalHit ? 'HIT' : 'OPEN'}`
                      )}
                </span>
              </div>
            </div>
          </div>

          {/* SYSTEM 3: INTERACTIVE SHARED CONSTELLATION CANVAS */}
          <div className="abyss-panel" style={{ left: 642, top: 58, width: 586, height: 644 }}>
            <div className="abyss-title-bar">
              <span>{t('SYS 3 · STERNBILD-NETZ (DRACO)', 'SYS 3 · CONSTELLATION CANVAS (DRACO)')}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="abyss-pill">{activeEdgesCount}/6</span>
                <span className={`mini-led ${state.sys3ConstellationSolved ? 'led-green' : 'led-amber'}`} />
              </span>
            </div>

            <div className="obs-body">
              <div className="obs-info-bar is-amber">
                <span>
                  {t(
                    'Klicke BERNSTEIN-Pfade auf dem Sternenhimmel · Du siehst Namen der ungeraden Sterne.',
                    'Click AMBER links on the starfield · You see odd star names.'
                  )}
                </span>
              </div>

              {/* 520x260 Interactive Night Sky SVG */}
              <div className="obs-svg-frame" style={{ height: 288 }}>
                <svg viewBox="0 0 520 260" style={{ width: '100%', height: '100%' }}>
                  <defs>
                    <radialGradient id="p1-sky-grad" cx="50%" cy="45%" r="65%">
                      <stop offset="0%" stopColor="#161b47" />
                      <stop offset="100%" stopColor="#050716" />
                    </radialGradient>
                  </defs>
                  <rect width="520" height="260" fill="url(#p1-sky-grad)" />
                  {/* Decorative Astrolabe Rings */}
                  <circle cx="260" cy="130" r="115" fill="none" stroke="rgba(129,140,248,0.12)" strokeDasharray="3 5" />
                  <circle cx="260" cy="130" r="68" fill="none" stroke="rgba(251,191,36,0.09)" />

                  {/* 10 Candidate Constellation Edges */}
                  {CONSTELLATION_EDGES.map((edge) => {
                    const a = CONSTELLATION_STARS[edge.from];
                    const b = CONSTELLATION_STARS[edge.to];
                    const active = state.constellationEdges[edge.index];
                    const isMine = edge.owner === 'p1';
                    const activeColor = isMine ? '#fbbf24' : '#22d3ee';
                    const idleColor = isMine ? 'rgba(251, 191, 36, 0.52)' : 'rgba(56, 189, 248, 0.25)';

                    return (
                      <g
                        key={edge.index}
                        onClick={() => isMine && handleToggleEdge(edge.index)}
                        style={{ cursor: isMine && !state.sys3ConstellationSolved ? 'pointer' : 'default' }}
                      >
                        {/* Wide Click Hit Target for own edges */}
                        {isMine && (
                          <line
                            x1={a.x}
                            y1={a.y}
                            x2={b.x}
                            y2={b.y}
                            stroke="transparent"
                            strokeWidth={22}
                          />
                        )}
                        {active && (
                          <line
                            x1={a.x}
                            y1={a.y}
                            x2={b.x}
                            y2={b.y}
                            stroke={activeColor}
                            strokeWidth={8}
                            strokeOpacity={0.32}
                            strokeLinecap="round"
                          />
                        )}
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={active ? activeColor : idleColor}
                          strokeWidth={active ? 3.2 : isMine ? 2 : 1.4}
                          strokeDasharray={active ? undefined : '6 5'}
                          strokeLinecap="round"
                        />
                      </g>
                    );
                  })}

                  {/* 8 Stars S1..S8 */}
                  {CONSTELLATION_STARS.map((star) => {
                    const showName = star.namedOn === 'p1';
                    return (
                      <g key={star.id}>
                        <circle cx={star.x} cy={star.y} r={11} fill="rgba(253, 224, 71, 0.14)" />
                        <circle
                          cx={star.x}
                          cy={star.y}
                          r={5.2}
                          fill={showName ? '#fde047' : '#cbd5e1'}
                          stroke="#fff"
                          strokeWidth={1.2}
                        />
                        <text
                          x={star.x}
                          y={star.y - 14}
                          textAnchor="middle"
                          fill={showName ? '#fde68a' : '#94a3b8'}
                          fontSize="10.5"
                          fontFamily="monospace"
                          fontWeight="700"
                        >
                          {showName ? `${star.id} · ${star.name}` : star.id}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* P1 Star-Lore Scroll (Gives P2 their 3 Cyan links!) */}
              <div
                style={{
                  background: 'rgba(10, 12, 32, 0.85)',
                  border: '1px solid rgba(34, 211, 238, 0.45)',
                  borderRadius: 8,
                  padding: '10px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 13,
                    color: '#67e8f9',
                    letterSpacing: '0.07em',
                  }}
                >
                  {t('STERNEN-KODEX · CYAN-PFADE FÜR ARCHIV (S2)', 'STAR-LORE SCROLL · CYAN LINKS FOR ARCHIVE (P2)')}
                </div>
                <div className="obs-lore-grid">
                  <div className="obs-lore-card cyan-clue">
                    <small>{t('CYAN-PFAD 1', 'CYAN LINK 1')}</small>
                    <strong>VEGA ↔ ALTAIR</strong>
                  </div>
                  <div className="obs-lore-card cyan-clue">
                    <small>{t('CYAN-PFAD 2', 'CYAN LINK 2')}</small>
                    <strong>DENEB ↔ POLARIS</strong>
                  </div>
                  <div className="obs-lore-card cyan-clue">
                    <small>{t('CYAN-PFAD 3', 'CYAN LINK 3')}</small>
                    <strong>RIGEL ↔ SIRIUS</strong>
                  </div>
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#cbd5e1', lineHeight: 1.4 }}>
                  {t(
                    'Archiv (S2) hat die 3 BERNSTEIN-Paare für dich & kennt die geraden Sternnamen. Alle übrigen Nebenlinien müssen dunkel bleiben!',
                    'Archive (P2) holds the 3 AMBER pairs for you & knows the even star names. Keep all decoy links off!'
                  )}
                </div>
              </div>

              <div className={`obs-info-bar ${state.sys3ConstellationSolved ? 'is-ok' : ''}`}>
                <span>
                  {state.sys3ConstellationSolved
                    ? t('✓ STERNBILD DRACO VOLLSTÄNDIG VERBUNDEN!', '✓ DRACO CONSTELLATION LOCKED IN!')
                    : t('Aktiviere exakt 3 Bernstein- + 3 Cyan-Linien.', 'Activate exactly 3 Amber + 3 Cyan star links.')}
                </span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ==================== WALL 1: RGB SPECTRAL PRISM + DUAL DOME FINALE ==================== */}
      {view === 1 && (
        <>
          {/* SYSTEM 2: LIVE RGB SPECTRAL PRISM MIXER */}
          <div className="abyss-panel" style={{ left: 52, top: 58, width: 700, height: 644 }}>
            <div className="abyss-title-bar">
              <span>{t('SYS 2 · RGB-SPEKTRAL-PRISMA (ROT & BLAU)', 'SYS 2 · RGB SPECTRAL PRISM (RED & BLUE)')}</span>
              <span className={`mini-led ${state.sys2PrismSolved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div className="obs-body">
              <div className="obs-info-bar is-amber">
                <span>
                  {t(
                    'DU steuerst ROT & BLAU + siehst Ziel-Intensitäten · ARCHIV (S2) steuert GRÜN & Intensität + sieht Zielfarben.',
                    'YOU toggle RED & BLUE + see target intensities · ARCHIVE (P2) toggles GREEN & Intensity + sees target colors.'
                  )}
                </span>
              </div>

              <TaskTimerBar
                startedAt={state.sys2TimerStartedAt}
                durationSec={35}
                isSolo={isSolo}
                solved={state.sys2PrismSolved}
                timedOutAt={state.sys2TimedOutAt}
                onTimeout={handleTimeoutSys2}
              />

              {/* Live Optical Prism SVG with 3 Mixed Orbs */}
              <div className="obs-svg-frame" style={{ height: 160 }}>
                <svg viewBox="0 0 660 174" style={{ width: '100%', height: '100%' }}>
                  {/* Incoming Starlight */}
                  <line x1="12" y1="87" x2="104" y2="87" stroke="#fef9c3" strokeWidth="4" />
                  <line x1="12" y1="87" x2="104" y2="87" stroke="rgba(254,240,138,0.3)" strokeWidth="12" />

                  {/* Glass Dispersion Prism */}
                  <polygon
                    points="128,36 174,136 82,136"
                    fill="rgba(165, 180, 252, 0.16)"
                    stroke="#a5b4fc"
                    strokeWidth="2.5"
                  />

                  {/* 3 Spectral Beams + Live Mixed Orbs */}
                  {state.prisms.map((ch, idx) => {
                    const color = getPrismColorInfo(ch);
                    const orbX = 278 + idx * 148;
                    const orbY = 82;
                    const beamStartY = 66 + idx * 20;
                    const target = PRISM_TARGETS[idx];
                    const matched =
                      ch.r === target.r &&
                      ch.g === target.g &&
                      ch.b === target.b &&
                      ch.high === target.high;

                    return (
                      <g key={idx}>
                        <line
                          x1="154"
                          y1={beamStartY}
                          x2={orbX - 38}
                          y2={orbY}
                          stroke={color.hex}
                          strokeWidth={ch.high ? 5 : 2.5}
                          strokeOpacity={ch.r || ch.g || ch.b ? 0.85 : 0.25}
                        />
                        {/* Outer Intensity Halo */}
                        <circle
                          cx={orbX}
                          cy={orbY}
                          r={ch.high ? 46 : 36}
                          fill={color.glow}
                          fillOpacity={ch.high ? 0.42 : 0.16}
                        />
                        {/* Orb Core */}
                        <circle
                          cx={orbX}
                          cy={orbY}
                          r={30}
                          fill={color.hex}
                          stroke={matched ? '#4ade80' : ch.high ? '#fde047' : '#94a3b8'}
                          strokeWidth={ch.high ? 3 : 1.5}
                        />
                        <text
                          x={orbX}
                          y={orbY - 3}
                          textAnchor="middle"
                          fill={color.hex === '#1e293b' ? '#94a3b8' : '#090b1d'}
                          fontSize="10"
                          fontFamily="monospace"
                          fontWeight="700"
                        >
                          {lang === 'en' ? color.labelEn : color.labelDe}
                        </text>
                        <text
                          x={orbX}
                          y={orbY + 12}
                          textAnchor="middle"
                          fill={color.hex === '#1e293b' ? '#cbd5e1' : '#0f172a'}
                          fontSize="9.5"
                          fontFamily="monospace"
                          fontWeight="700"
                        >
                          {ch.high ? t('HOCH', 'HIGH') : t('NIEDRIG', 'LOW')}
                        </text>
                        <text
                          x={orbX}
                          y={144}
                          textAnchor="middle"
                          fill="#fde68a"
                          fontSize="10.5"
                          fontFamily="monospace"
                          fontWeight="700"
                        >
                          {t(`KAMMER ${idx + 1}`, `CHAMBER ${idx + 1}`)}
                        </text>
                        <text
                          x={orbX}
                          y={161}
                          textAnchor="middle"
                          fill="#a5b4fc"
                          fontSize="10"
                          fontFamily="monospace"
                        >
                          {t('ZIEL-INT:', 'TARGET INT:')}{' '}
                          {target.high ? t('HOCH', 'HIGH') : t('NIEDRIG', 'LOW')}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* 3 Chamber Control Cards (P1 toggles R & B) */}
              <div className="obs-prism-grid" style={{ flex: 1 }}>
                {state.prisms.map((ch, idx) => {
                  const target = PRISM_TARGETS[idx];
                  const matched =
                    ch.r === target.r &&
                    ch.g === target.g &&
                    ch.b === target.b &&
                    ch.high === target.high;

                  return (
                    <div key={idx} className={`obs-prism-card ${matched ? 'is-match' : ''}`}>
                      <div className="obs-ch-head">
                        <span>{t(`KAMMER ${idx + 1}`, `CHAMBER ${idx + 1}`)}</span>
                        <span className={`mini-led ${matched ? 'led-green' : 'led-amber'}`} />
                      </div>

                      <div className="obs-target-tag">
                        {t('INTENSITÄTS-ZIEL:', 'INTENSITY TARGET:')}{' '}
                        <strong style={{ color: '#fde047' }}>
                          {target.high ? t('HOCH', 'HIGH') : t('NIEDRIG', 'LOW')}
                        </strong>
                      </div>

                      <button
                        type="button"
                        className={`obs-sw-btn ${ch.r ? 'is-red' : ''}`}
                        disabled={state.sys2PrismSolved}
                        onClick={() => handleTogglePrism(idx as 0 | 1 | 2, 'r')}
                      >
                        <span>{t('ROT (R)', 'RED (R)')}</span>
                        <span>{ch.r ? 'ON' : 'OFF'}</span>
                      </button>

                      <button
                        type="button"
                        className={`obs-sw-btn ${ch.b ? 'is-blue' : ''}`}
                        disabled={state.sys2PrismSolved}
                        onClick={() => handleTogglePrism(idx as 0 | 1 | 2, 'b')}
                      >
                        <span>{t('BLAU (B)', 'BLUE (B)')}</span>
                        <span>{ch.b ? 'ON' : 'OFF'}</span>
                      </button>

                      {/* Read-only live status of P2's G & Intensity */}
                      <div className="obs-readonly-row">
                        <span className={`obs-ro-pill ${ch.g ? 'is-lit' : ''}`}>
                          G: {ch.g ? 'ON' : 'OFF'}
                        </span>
                        <span className={`obs-ro-pill ${ch.high ? 'is-lit' : ''}`}>
                          INT: {ch.high ? t('HOCH', 'HIGH') : t('NIED', 'LOW')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Additive RGB Reference Strip */}
              <div className={`obs-info-bar ${state.sys2PrismSolved ? 'is-ok' : ''}`}>
                <span>
                  {state.sys2PrismSolved
                    ? t('✓ SPEKTRAL-PRISMA IN RESONANZ — SYSTEM 2 GELÖST!', '✓ SPECTRAL PRISM LOCKED — SYSTEM 2 SOLVED!')
                    : t(
                        'ADDITIVES LICHT: R+B = MAGENTA · G+B = CYAN · R+G = GOLDGELB (Frag Archiv nach Zielfarben!)',
                        'ADDITIVE LIGHT: R+B = MAGENTA · G+B = CYAN · R+G = YELLOW (Ask Archive for target colors!)'
                      )}
                </span>
              </div>
            </div>
          </div>

          {/* SYSTEM 6A: DUAL DOME ALIGNMENT (P1 AZIMUTH DIAL) */}
          <div className="abyss-panel" style={{ left: 766, top: 58, width: 462, height: 368 }}>
            <div className="abyss-title-bar">
              <span>{t('SYS 6 · KUPPEL-AZIMUT (P1)', 'SYS 6 · DOME AZIMUTH (P1)')}</span>
              <span className={`mini-led ${domeAligned ? 'led-green' : fiveReady ? 'led-amber' : 'led-red'}`} />
            </div>

            <div className="obs-body">
              {/* 5 Prerequisite System Status Chips */}
              <div className="sys-leds-grid">
                <span className={`sys-chip ${state.sys1LaserSolved ? 'is-ok' : ''}`}>1. Laser</span>
                <span className={`sys-chip ${state.sys2PrismSolved ? 'is-ok' : ''}`}>2. Prisma</span>
                <span className={`sys-chip ${state.sys3ConstellationSolved ? 'is-ok' : ''}`}>3. Draco</span>
                <span className={`sys-chip ${state.sys4OrrerySolved ? 'is-ok' : ''}`}>4. Orrery</span>
                <span className={`sys-chip ${state.sys5MirrorSolved ? 'is-ok' : ''}`}>5. Pendel</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '156px 1fr', gap: 10, alignItems: 'center', flex: 1 }}>
                {/* Live Dome Reticle SVG */}
                <div className="obs-svg-frame" style={{ height: 150 }}>
                  <svg viewBox="0 0 144 144" style={{ width: '100%', height: '100%' }}>
                    <circle cx="72" cy="72" r="56" fill="none" stroke="rgba(129,140,248,0.45)" strokeWidth="1.5" />
                    <circle cx="72" cy="72" r="32" fill="none" stroke="rgba(129,140,248,0.22)" strokeDasharray="3 3" />
                    <line x1="72" y1="12" x2="72" y2="132" stroke="rgba(148,163,184,0.2)" />
                    <line x1="12" y1="72" x2="132" y2="72" stroke="rgba(148,163,184,0.2)" />
                    {/* Azimuth Needle */}
                    <line x1="72" y1="72" x2={azX} y2={azY} stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
                    <circle cx={azX} cy={azY} r="4.5" fill="#fde047" />
                    {/* Elevation Horizon Line */}
                    <line x1="20" y1={elY} x2="124" y2={elY} stroke="#22d3ee" strokeWidth="2" strokeDasharray="4 3" />
                    <text x="72" y="13" textAnchor="middle" fill="#a5b4fc" fontSize="9" fontFamily="monospace">0°</text>
                    <text x="134" y="75" textAnchor="middle" fill="#a5b4fc" fontSize="9" fontFamily="monospace">90°</text>
                    <text x="72" y="140" textAnchor="middle" fill="#a5b4fc" fontSize="9" fontFamily="monospace">180°</text>
                    <text x="12" y="75" textAnchor="middle" fill="#a5b4fc" fontSize="9" fontFamily="monospace">270°</text>
                  </svg>
                </div>

                {/* Azimuth Stepper + Partner Elevation Clue */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 11, color: '#fde68a' }}>
                    {t('DEIN REGLER: AZIMUT (45°-SCHRITTE)', 'YOUR DIAL: AZIMUTH (45° STEPS)')}
                  </div>
                  <div className="obs-dial-controls">
                    <button
                      type="button"
                      className="obs-brass-btn"
                      disabled={!fiveReady}
                      onClick={() => {
                        bunkerAudio.playDialTick();
                        dispatch({ type: 'STEP_DOME_AZIMUTH', delta: -45, by: 'p1' });
                      }}
                    >
                      -45°
                    </button>
                    <div className={`obs-dial-val ${fiveReady && state.domeAzimuth === 135 ? 'is-ok' : ''}`}>
                      {state.domeAzimuth}°
                    </div>
                    <button
                      type="button"
                      className="obs-brass-btn"
                      disabled={!fiveReady}
                      onClick={() => {
                        bunkerAudio.playDialTick();
                        dispatch({ type: 'STEP_DOME_AZIMUTH', delta: 45, by: 'p1' });
                      }}
                    >
                      +45°
                    </button>
                  </div>

                  <div className="obs-info-bar is-cyan" style={{ justifyContent: 'center', textAlign: 'center' }}>
                    <span>
                      {t(
                        `CLUE FÜR ARCHIV (S2): ZENIT = ${TARGET_ELEVATION}° (Live: ${state.domeElevation}°)`,
                        `CLUE FOR ARCHIVE (P2): ZENITH = ${TARGET_ELEVATION}° (Live: ${state.domeElevation}°)`
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <div className={`obs-info-bar ${domeAligned ? 'is-ok' : ''}`}>
                <span>
                  {!fiveReady
                    ? t('Erst alle 5 Systeme lösen, um Kuppel-Antrieb zu entsperren.', 'Solve all 5 systems first to power the Dome drive.')
                    : domeAligned
                      ? t('✓ AZIMUT & ELEVATION EXAKT — KUPPEL-NOTÖFFNUNG FREI!', '✓ AZIMUTH & ELEVATION LOCKED — OPEN DOME ARMED!')
                      : t('Frag Archiv nach deinem GRAD-Ziel & gib ZENIT = 45° durch!', 'Ask Archive for your AZIMUTH target & share ZENITH = 45°!')}
                </span>
              </div>
            </div>
          </div>

          {/* SYSTEM 6B: SYNC DOME FINALE BUTTON */}
          <div style={{ position: 'absolute', left: 766, top: 438, width: 462, height: 264, zIndex: 8 }}>
            <SyncFinaleButton
              role="p1"
              isSolo={isSolo}
              unlocked={domeAligned}
              solvedCount={solvedCount}
              totalSystems={6}
              title={t('KUPPEL-NOTÖFFNUNG (SYNC)', 'DOME EMERGENCY RELEASE (SYNC)')}
              btnLine1={t('KUPPEL', 'OPEN')}
              btnLine2={t('ÖFFNEN', 'DOME')}
              finalPressedAt={state.finalPressedAt}
              onPress={() => {
                bunkerAudio.playPowerUp();
                dispatch({ type: 'PRESS_OBS_FINALE', role: 'p1', isSolo });
              }}
            />
          </div>
        </>
      )}

      {/* ==================== WALL 2: COUPLED ORRERY + STAR CATALOG SAFE ==================== */}
      {view === 2 && (
        <>
          {/* SYSTEM 4: COUPLED 4-PLANET ORRERY */}
          <div className="abyss-panel" style={{ left: 52, top: 58, width: 576, height: 644 }}>
            <div className="abyss-title-bar">
              <span>{t('SYS 4 · PLANETEN-ORRERY (MERKUR & VENUS)', 'SYS 4 · 4-PLANET ORRERY (MERCURY & VENUS)')}</span>
              <span className={`mini-led ${state.sys4OrrerySolved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div className="obs-body">
              <TaskTimerBar
                startedAt={state.sys4TimerStartedAt}
                durationSec={40}
                isSolo={isSolo}
                solved={state.sys4OrrerySolved}
                timedOutAt={state.sys4TimedOutAt}
                onTimeout={handleTimeoutSys4}
              />

              {/* Live 4-Orbit Solar System SVG */}
              <div className="obs-svg-frame" style={{ height: 296 }}>
                <svg viewBox="0 0 320 320" style={{ width: '100%', height: '100%', maxWidth: 296 }}>
                  <defs>
                    <radialGradient id="p1-sun" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#fef08a" />
                      <stop offset="60%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="rgba(245,158,11,0)" />
                    </radialGradient>
                  </defs>

                  {/* Compass Axis Lines & Degree Labels */}
                  <line x1="160" y1="22" x2="160" y2="298" stroke="rgba(129,140,248,0.2)" strokeDasharray="3 4" />
                  <line x1="22" y1="160" x2="298" y2="160" stroke="rgba(129,140,248,0.2)" strokeDasharray="3 4" />
                  <text x="160" y="14" textAnchor="middle" fill="#fde68a" fontSize="11" fontFamily="monospace" fontWeight="700">0°</text>
                  <text x="307" y="164" textAnchor="middle" fill="#fde68a" fontSize="11" fontFamily="monospace" fontWeight="700">90°</text>
                  <text x="160" y="314" textAnchor="middle" fill="#fde68a" fontSize="11" fontFamily="monospace" fontWeight="700">180°</text>
                  <text x="15" y="164" textAnchor="middle" fill="#fde68a" fontSize="11" fontFamily="monospace" fontWeight="700">270°</text>

                  {/* Sun */}
                  <circle cx="160" cy="160" r="24" fill="url(#p1-sun)" />
                  <circle cx="160" cy="160" r="13" fill="#fef08a" />

                  {/* 4 Orbits + Target Reticles (P1 sees Mars & Jupiter targets!) + Planets */}
                  {ORRERY_PLANETS.map((p) => {
                    const pos = planetXY(p.orbitR, state.orrery[p.index]);
                    const tPos = planetXY(p.orbitR, p.targetStep);
                    const showTarget = p.targetVisibleTo === 'p1';
                    const isAligned = state.orrery[p.index] === p.targetStep;

                    return (
                      <g key={p.index}>
                        <circle
                          cx="160"
                          cy="160"
                          r={p.orbitR}
                          fill="none"
                          stroke={p.controlledBy === 'p1' ? 'rgba(251,191,36,0.45)' : 'rgba(56,189,248,0.35)'}
                          strokeWidth={1.5}
                        />
                        {showTarget && (
                          <circle
                            cx={tPos.x}
                            cy={tPos.y}
                            r={p.planetR + 5}
                            fill="none"
                            stroke={isAligned ? '#4ade80' : '#22d3ee'}
                            strokeWidth={2}
                            strokeDasharray="3 2"
                          />
                        )}
                        <circle
                          cx={pos.x}
                          cy={pos.y}
                          r={p.planetR}
                          fill={p.color}
                          stroke={state.sys4OrrerySolved ? '#4ade80' : '#fff'}
                          strokeWidth={1.5}
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Live Angle Readout Strip */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                {ORRERY_PLANETS.map((p) => (
                  <div
                    key={p.index}
                    style={{
                      background: '#080a1c',
                      border: `1px solid ${p.controlledBy === 'p1' ? '#f59e0b' : '#22d3ee'}`,
                      borderRadius: 6,
                      padding: '6px 4px',
                      textAlign: 'center',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    <div style={{ fontSize: 10, color: p.color }}>{lang === 'en' ? p.nameEn : p.nameDe}</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: '#f8fafc' }}>{state.orrery[p.index] * 90}°</div>
                  </div>
                ))}
              </div>

              {/* P1 Brass Levers A & B */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  type="button"
                  className="obs-brass-btn"
                  disabled={state.sys4OrrerySolved}
                  onClick={() => handlePullLever('A')}
                >
                  <span>{t('HEBEL A ZIEHEN', 'PULL LEVER A')}</span>
                  <small>{t('Merkur +90° & Venus +90°', 'Mercury +90° & Venus +90°')}</small>
                </button>
                <button
                  type="button"
                  className="obs-brass-btn"
                  disabled={state.sys4OrrerySolved}
                  onClick={() => handlePullLever('B')}
                >
                  <span>{t('HEBEL B ZIEHEN', 'PULL LEVER B')}</span>
                  <small>{t('Nur Venus +90°', 'Venus +90° only')}</small>
                </button>
              </div>

              {/* Asymmetric Target Clue for P2 */}
              <div className={`obs-info-bar ${state.sys4OrrerySolved ? 'is-ok' : 'is-cyan'}`}>
                <span>
                  {state.sys4OrrerySolved
                    ? t('✓ ALLE 4 PLANETEN IN KONJUNKTION — SYSTEM 4 GELÖST!', '✓ ALL 4 PLANETS ALIGNED — SYSTEM 4 SOLVED!')
                    : t(
                        'ZIELWINKEL FÜR ARCHIV (S2): Mars = 270° · Jupiter = 0° (Frag S2 nach Merkur & Venus!)',
                        'TARGETS FOR ARCHIVE (P2): Mars = 270° · Jupiter = 0° (Ask P2 for Mercury & Venus!)'
                      )}
                </span>
              </div>
            </div>
          </div>

          {/* SYSTEM 5 (P1 SIDE): STAR CATALOG & 4-DIGIT CATALOG SAFE (6285 -> PLNVG) */}
          <div className="abyss-panel" style={{ left: 642, top: 58, width: 586, height: 644 }}>
            <div className="abyss-title-bar">
              <span>{t('SYS 5 · STERNENKATALOG & SAFE', 'SYS 5 · STAR CATALOG & SAFE')}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="abyss-pill">
                  {state.sys5MirrorSolved
                    ? t('SPIEGEL GELÖST', 'MIRROR SOLVED')
                    : state.sys5SafeSolved
                      ? t('SAFE OFFEN', 'SAFE OPEN')
                      : t('GESPERRT', 'LOCKED')}
                </span>
                <span className={`mini-led ${state.sys5MirrorSolved ? 'led-green' : state.sys5SafeSolved ? 'led-amber' : 'led-red'}`} />
              </span>
            </div>

            <div className="obs-body">
              <div className="obs-info-bar is-amber">
                <span>
                  {t(
                    'Archiv (S2) schlägt 4 Pendel-Gruppen (I–IV). Ordne jede Pulszahl im Katalog einer Ziffer zu!',
                    'Archive (P2) rings 4 pendulum groups (I–IV). Match each pulse count in the catalog to a digit!'
                  )}
                </span>
              </div>

              {/* Star Catalog Lookup Table */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {CATALOG_ENTRIES.map((entry) => (
                  <div key={entry.pulses} className="obs-catalog-row">
                    <span style={{ color: '#67e8f9', fontWeight: 700 }}>
                      {entry.pulses} {entry.pulses === 1 ? t('Puls', 'Pulse') : t('Pulse', 'Pulses')}
                    </span>
                    <span style={{ color: '#e2e8f0' }}>
                      {lang === 'en' ? entry.objectEn : entry.objectDe}{' '}
                      <small style={{ color: '#94a3b8' }}>({entry.sector})</small>
                    </span>
                    <span
                      style={{
                        textAlign: 'center',
                        color: '#fde047',
                        fontWeight: 700,
                        fontSize: 16,
                        background: 'rgba(245,158,11,0.16)',
                        border: '1px solid #d97706',
                        borderRadius: 4,
                        padding: '2px 0',
                      }}
                    >
                      {entry.codeDigit}
                    </span>
                  </div>
                ))}
              </div>

              {/* Bottom: 4-Digit Catalog Safe OR Revealed Mirror Plaque PLNVG */}
              {!state.sys5SafeSolved ? (
                <div
                  style={{
                    flex: 1,
                    background: 'rgba(8, 10, 26, 0.85)',
                    border: '1.5px solid rgba(129, 140, 248, 0.45)',
                    borderRadius: 8,
                    padding: '12px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 14, color: '#fde68a', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Lock size={15} /> {t('KATALOG-TRESOR (4 ZIFFERN)', 'CATALOG SAFE (4 DIGITS)')}
                    </span>
                    <div className="abyss-slots-row">
                      {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="abyss-char-slot" style={{ width: 42, height: 38 }}>
                          {state.catalogSafeInput[i] ?? '·'}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="log-numpad-row">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
                      <button
                        key={d}
                        type="button"
                        className="abyss-az-key"
                        style={{ width: '100%', height: 42 }}
                        onClick={() => {
                          bunkerAudio.playTypewriterKey();
                          dispatch({ type: 'PRESS_CATALOG_DIGIT', digit: d, by: 'p1' });
                        }}
                      >
                        {d}
                      </button>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="industrial-btn sm-btn"
                      onClick={() => {
                        bunkerAudio.playTypewriterKey();
                        dispatch({ type: 'BACKSPACE_CATALOG', by: 'p1' });
                      }}
                    >
                      <Delete size={14} /> {t('ZURÜCK', 'DEL')}
                    </button>
                    <button
                      type="button"
                      className="industrial-btn sm-btn"
                      onClick={() => {
                        bunkerAudio.playTypewriterKey();
                        dispatch({ type: 'CLEAR_CATALOG', by: 'p1' });
                      }}
                    >
                      CLR
                    </button>
                    <button
                      type="button"
                      className="industrial-btn amber-btn sm-btn"
                      style={{ flex: 1 }}
                      onClick={() => {
                        if (state.catalogSafeInput === '6285') bunkerAudio.playHeavyUnlock();
                        else bunkerAudio.playError();
                        dispatch({ type: 'SUBMIT_CATALOG_SAFE', by: 'p1' });
                      }}
                    >
                      {t('TRESOR ÖFFNEN', 'UNLOCK SAFE')}
                    </button>
                  </div>

                  {safeErr && (
                    <div className="obs-info-bar is-err" style={{ justifyContent: 'center' }}>
                      {t('Falscher Katalog-Code! Zählt die 4 Pendel-Gruppen neu.', 'Wrong catalog code! Recount the 4 pendulum chime groups.')}
                    </div>
                  )}
                </div>
              ) : (
                <div className="obs-plaque-reveal">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4ade80', fontFamily: 'var(--font-display)', fontSize: 15 }}>
                    <Unlock size={18} />
                    <span>{t('KATALOG-TRESOR GEÖFFNET · SPIEGEL-PLAKETTE', 'CATALOG SAFE OPENED · MIRROR PLAQUE')}</span>
                  </div>
                  <div className="obs-plaque-word">{ENGRAVED_MIRROR_CIPHER}</div>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#e0e7ff', maxWidth: 460, lineHeight: 1.45 }}>
                    {state.sys5MirrorSolved
                      ? t(
                          '✓ Archiv (S2) hat das Spiegelwort entschlüsselt — System 5 gelöst!',
                          '✓ Archive (P2) decoded the mirror word — System 5 solved!'
                        )
                      : t(
                          'Lies diese Gravur („PLNVG“) dem Archiv (S2) vor! S2 spiegelt sie mit der Atbash-Tabelle (A↔Z) ins 5-Buchstaben-Schloss.',
                          'Read this engraving ("PLNVG") to Archive (P2)! P2 mirrors it using the Atbash table (A↔Z) into the 5-letter lock.'
                        )}
                  </p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
