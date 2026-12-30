import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Delete, Volume2 } from 'lucide-react';
import { SyncFinaleButton } from '../components/SyncFinaleButton';
import { TaskTimerBar } from '../components/TaskTimerBar';
import { bunkerAudio } from '../game/audio';
import { useLang } from '../i18n/lang';
import {
  allFiveObsSolved,
  ATBASH_PAIRS,
  CONSTELLATION_EDGES,
  CONSTELLATION_STARS,
  countObservatorySolved,
  getPrismColorInfo,
  isDomeAligned,
  LASER_GOAL,
  LASER_MIRRORS,
  LASER_SENSORS,
  ORRERY_PLANETS,
  PENDULUM_PULSES,
  PRISM_TARGETS,
  TARGET_AZIMUTH,
  TARGET_MIRROR_WORD,
  traceLaser,
} from './engine';
import { OBS_SCOPED_STYLES } from './Player1Observatory';
import { ObservatoryAction, ObservatoryState, ObservatoryView } from './types';

interface Player2ObservatoryProps {
  state: ObservatoryState;
  isSolo: boolean;
  dispatch: (action: ObservatoryAction) => void;
}

const COLS = ['A', 'B', 'C', 'D', 'E'] as const;
const ROWS = ['1', '2', '3', '4', '5'] as const;
const CELL = 72;
const GRID_PAD = 34;

const QWERTZ_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Z', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Y', 'X', 'C', 'V', 'B', 'N', 'M'],
];

const QWERTY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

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

export const Player2Observatory: React.FC<Player2ObservatoryProps> = ({
  state,
  isSolo,
  dispatch,
}) => {
  const { lang, t } = useLang();
  const [view, setView] = useState<ObservatoryView>(0);
  const [mirrorErr, setMirrorErr] = useState(false);

  // Foucault Pendulum Interactive Chime & Swing State
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const [chimeLit, setChimeLit] = useState(false);
  const [swingAngle, setSwingAngle] = useState<number>(0);
  const timersRef = useRef<number[]>([]);

  const stopPendulum = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setPlayingIdx(null);
    setChimeLit(false);
    setSwingAngle(0);
  };

  useEffect(() => () => stopPendulum(), []);

  useEffect(() => {
    if (!state.mirrorWordErrorAt) {
      setMirrorErr(false);
      return;
    }
    setMirrorErr(true);
    const id = window.setTimeout(() => setMirrorErr(false), 1500);
    return () => window.clearTimeout(id);
  }, [state.mirrorWordErrorAt]);

  const playChimeGroup = (idx: number, count: number) => {
    stopPendulum();
    setPlayingIdx(idx);
    let offset = 60;
    for (let i = 0; i < count; i++) {
      const dir = i % 2 === 0 ? 24 : -24;
      const startId = window.setTimeout(() => {
        setChimeLit(true);
        setSwingAngle(dir);
        bunkerAudio.playMorseTone(0.2);
      }, offset);
      const midId = window.setTimeout(() => {
        setChimeLit(false);
        setSwingAngle(dir * -0.45);
      }, offset + 220);
      timersRef.current.push(startId, midId);
      offset += 460;
    }
    const doneId = window.setTimeout(() => {
      setPlayingIdx(null);
      setChimeLit(false);
      setSwingAngle(0);
    }, offset + 180);
    timersRef.current.push(doneId);
  };

  const laserTrace = useMemo(() => traceLaser(state.mirrors), [state.mirrors]);
  const fiveReady = allFiveObsSolved(state);
  const domeAligned = isDomeAligned(state);
  const solvedCount = countObservatorySolved(state);
  const activeEdgesCount = state.constellationEdges.filter(Boolean).length;
  const keyRows = lang === 'en' ? QWERTY_ROWS : QWERTZ_ROWS;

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
      label: t('3. ORRERY & PENDEL', '3. ORRERY & PENDULUM'),
      badge: state.sys4OrrerySolved && state.sys5MirrorSolved ? '✓' : '',
    },
  ];

  const handleToggleMirror = (index: 0 | 1 | 2 | 3 | 4 | 5) => {
    if (state.sys1LaserSolved) return;
    const def = LASER_MIRRORS[index];
    if (def.owner !== 'p2') return;
    bunkerAudio.playDialTick();
    dispatch({ type: 'TOGGLE_MIRROR', index, by: 'p2' });
  };

  const handleTogglePrism = (chamber: 0 | 1 | 2, channel: 'g' | 'high') => {
    if (state.sys2PrismSolved) return;
    bunkerAudio.playSwitch(!state.prisms[chamber][channel]);
    dispatch({ type: 'TOGGLE_PRISM_CHANNEL', chamber, channel, by: 'p2' });
  };

  const handleToggleEdge = (index: number) => {
    if (state.sys3ConstellationSolved) return;
    if (CONSTELLATION_EDGES[index].owner !== 'p2') return;
    bunkerAudio.playSwitch(!state.constellationEdges[index]);
    dispatch({ type: 'TOGGLE_CONSTELLATION_EDGE', index, by: 'p2' });
  };

  const handlePullLever = (lever: 'C' | 'D') => {
    if (state.sys4OrrerySolved) return;
    bunkerAudio.playDialTick();
    dispatch({ type: 'PULL_ORRERY_LEVER', lever, by: 'p2' });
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
              <div className="obs-info-bar is-cyan">
                <span>
                  {t(
                    'ARCHIV (DU): Drehe deine 3 CYAN-Spiegel (M2, M4, M6 · / → \\ → ·). Kuppel dreht BERNSTEIN.',
                    'ARCHIVE (YOU): Rotate your 3 CYAN mirrors (M2, M4, M6 · / → \\ → ·). Dome rotates AMBER.'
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
                    <filter id="p2-laser-glow" x="-30%" y="-30%" width="160%" height="160%">
                      <feGaussianBlur stdDeviation="4.5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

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

                  {/* Laser Emitter */}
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
                    filter="url(#p2-laser-glow)"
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

                  {/* P2-Visible Optical Sensors (S2 & S4) */}
                  {LASER_SENSORS.filter((s) => s.visibleTo === 'p2').map((s) => {
                    const cx = gridCenter(s.x);
                    const cy = gridCenter(s.y);
                    const lit = laserTrace.hitSensors.includes(s.index);
                    return (
                      <g key={s.id}>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={lit ? 22 : 18}
                          fill={lit ? 'rgba(34, 197, 94, 0.25)' : 'rgba(34, 211, 238, 0.14)'}
                          stroke={lit ? '#4ade80' : '#22d3ee'}
                          strokeWidth={2}
                          strokeDasharray={lit ? undefined : '4 3'}
                        />
                        <polygon
                          points={`${cx},${cy - 11} ${cx + 11},${cy} ${cx},${cy + 11} ${cx - 11},${cy}`}
                          fill={lit ? '#4ade80' : '#22d3ee'}
                          stroke="#fff"
                          strokeWidth={1.2}
                        />
                        <text
                          x={cx}
                          y={cy + 27}
                          textAnchor="middle"
                          fill={lit ? '#86efac' : '#a5f3fc'}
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

                  {/* 6 Rotatable Mirrors (M2, M4, M6 Cyan clickable by P2; M1, M3, M5 Amber owned by P1) */}
                  {LASER_MIRRORS.map((m) => {
                    const cx = gridCenter(m.x);
                    const cy = gridCenter(m.y);
                    const slash = state.mirrors[m.index];
                    const isMine = m.owner === 'p2';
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
                                ? 'rgba(34, 211, 238, 0.06)'
                                : 'rgba(34, 211, 238, 0.14)'
                              : isOff
                                ? 'rgba(245, 158, 11, 0.04)'
                                : 'rgba(245, 158, 11, 0.08)'
                          }
                          stroke={isMine ? (isOff ? 'rgba(34, 211, 238, 0.65)' : '#22d3ee') : 'rgba(245, 158, 11, 0.55)'}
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
                              stroke={isMine ? '#22d3ee' : '#f59e0b'}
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
                              stroke={isMine ? '#22d3ee' : '#fbbf24'}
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
                          fill={isMine ? '#67e8f9' : '#fde68a'}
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
                          fill={isOff ? '#94a3b8' : isMine ? '#67e8f9' : '#fbbf24'}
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
                        `Deine Sensoren: S2 (C2) & S4 (B5) · Partner hat S1 & S3 · Ziel: ${laserTrace.goalHit ? 'TREFFER' : 'OFFEN'}`,
                        `Your sensors: S2 (C2) & S4 (B5) · Partner sees S1 & S3 · Goal: ${laserTrace.goalHit ? 'HIT' : 'OPEN'}`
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
              <div className="obs-info-bar is-cyan">
                <span>
                  {t(
                    'Klicke CYAN-Pfade auf dem Sternenhimmel · Du siehst Namen der geraden Sterne.',
                    'Click CYAN links on the starfield · You see even star names.'
                  )}
                </span>
              </div>

              {/* 520x260 Interactive Night Sky SVG */}
              <div className="obs-svg-frame" style={{ height: 288 }}>
                <svg viewBox="0 0 520 260" style={{ width: '100%', height: '100%' }}>
                  <defs>
                    <radialGradient id="p2-sky-grad" cx="50%" cy="45%" r="65%">
                      <stop offset="0%" stopColor="#161b47" />
                      <stop offset="100%" stopColor="#050716" />
                    </radialGradient>
                  </defs>
                  <rect width="520" height="260" fill="url(#p2-sky-grad)" />
                  <circle cx="260" cy="130" r="115" fill="none" stroke="rgba(129,140,248,0.12)" strokeDasharray="3 5" />
                  <circle cx="260" cy="130" r="68" fill="none" stroke="rgba(34,211,238,0.1)" />

                  {CONSTELLATION_EDGES.map((edge) => {
                    const a = CONSTELLATION_STARS[edge.from];
                    const b = CONSTELLATION_STARS[edge.to];
                    const active = state.constellationEdges[edge.index];
                    const isMine = edge.owner === 'p2';
                    const activeColor = isMine ? '#22d3ee' : '#fbbf24';
                    const idleColor = isMine ? 'rgba(34, 211, 238, 0.55)' : 'rgba(251, 191, 36, 0.25)';

                    return (
                      <g
                        key={edge.index}
                        onClick={() => isMine && handleToggleEdge(edge.index)}
                        style={{ cursor: isMine && !state.sys3ConstellationSolved ? 'pointer' : 'default' }}
                      >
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

                  {CONSTELLATION_STARS.map((star) => {
                    const showName = star.namedOn === 'p2';
                    return (
                      <g key={star.id}>
                        <circle cx={star.x} cy={star.y} r={11} fill="rgba(34, 211, 238, 0.14)" />
                        <circle
                          cx={star.x}
                          cy={star.y}
                          r={5.2}
                          fill={showName ? '#67e8f9' : '#cbd5e1'}
                          stroke="#fff"
                          strokeWidth={1.2}
                        />
                        <text
                          x={star.x}
                          y={star.y - 14}
                          textAnchor="middle"
                          fill={showName ? '#a5f3fc' : '#94a3b8'}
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

              {/* P2 Star-Lore Scroll (Gives P1 their 3 Amber links!) */}
              <div
                style={{
                  background: 'rgba(10, 12, 32, 0.85)',
                  border: '1px solid rgba(245, 158, 11, 0.45)',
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
                    color: '#fde68a',
                    letterSpacing: '0.07em',
                  }}
                >
                  {t('STERNEN-KODEX · BERNSTEIN-PFADE FÜR KUPPEL (S1)', 'STAR-LORE SCROLL · AMBER LINKS FOR DOME (P1)')}
                </div>
                <div className="obs-lore-grid">
                  <div className="obs-lore-card amber-clue">
                    <small>{t('BERNSTEIN 1', 'AMBER LINK 1')}</small>
                    <strong>ALCOR ↔ VEGA</strong>
                  </div>
                  <div className="obs-lore-card amber-clue">
                    <small>{t('BERNSTEIN 2', 'AMBER LINK 2')}</small>
                    <strong>ALTAIR ↔ DENEB</strong>
                  </div>
                  <div className="obs-lore-card amber-clue">
                    <small>{t('BERNSTEIN 3', 'AMBER LINK 3')}</small>
                    <strong>POLARIS ↔ RIGEL</strong>
                  </div>
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#cbd5e1', lineHeight: 1.4 }}>
                  {t(
                    'Kuppel (S1) hat die 3 CYAN-Paare für dich & kennt die ungeraden Sternnamen. Nebenlinien zu CAPELLA (S8) bleiben aus!',
                    'Dome (P1) holds the 3 CYAN pairs for you & knows the odd star names. Leave decoy links to CAPELLA (S8) off!'
                  )}
                </div>
              </div>

              <div className={`obs-info-bar ${state.sys3ConstellationSolved ? 'is-ok' : ''}`}>
                <span>
                  {state.sys3ConstellationSolved
                    ? t('✓ STERNBILD DRACO VOLLSTÄNDIG VERBUNDEN!', '✓ DRACO CONSTELLATION LOCKED IN!')
                    : t('Aktiviere exakt 3 Cyan- + 3 Bernstein-Linien.', 'Activate exactly 3 Cyan + 3 Amber star links.')}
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
              <span>{t('SYS 2 · RGB-SPEKTRAL-PRISMA (GRÜN & INTENSITÄT)', 'SYS 2 · RGB SPECTRAL PRISM (GREEN & INTENSITY)')}</span>
              <span className={`mini-led ${state.sys2PrismSolved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div className="obs-body">
              <div className="obs-info-bar is-cyan">
                <span>
                  {t(
                    'DU steuerst GRÜN & INTENSITÄT + siehst Zielfarben · KUPPEL (S1) steuert ROT & BLAU + sieht Ziel-Intensitäten.',
                    'YOU toggle GREEN & INTENSITY + see target colors · DOME (P1) toggles RED & BLUE + sees target intensities.'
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
                  <line x1="12" y1="87" x2="104" y2="87" stroke="#fef9c3" strokeWidth="4" />
                  <line x1="12" y1="87" x2="104" y2="87" stroke="rgba(254,240,138,0.3)" strokeWidth="12" />
                  <polygon
                    points="128,36 174,136 82,136"
                    fill="rgba(165, 180, 252, 0.16)"
                    stroke="#a5b4fc"
                    strokeWidth="2.5"
                  />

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
                        <circle
                          cx={orbX}
                          cy={orbY}
                          r={ch.high ? 46 : 36}
                          fill={color.glow}
                          fillOpacity={ch.high ? 0.42 : 0.16}
                        />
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
                          fill="#a5f3fc"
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
                          fill={target.hex}
                          fontSize="10"
                          fontFamily="monospace"
                          fontWeight="700"
                        >
                          {t('ZIEL:', 'TARGET:')} {lang === 'en' ? target.nameEn : target.nameDe}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* 3 Chamber Control Cards (P2 toggles G & Intensity) */}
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
                        {t('ZIEL-FARBE:', 'TARGET COLOR:')}{' '}
                        <strong style={{ color: target.hex }}>
                          {lang === 'en' ? target.nameEn : target.nameDe}
                        </strong>
                      </div>

                      <button
                        type="button"
                        className={`obs-sw-btn ${ch.g ? 'is-green' : ''}`}
                        disabled={state.sys2PrismSolved}
                        onClick={() => handleTogglePrism(idx as 0 | 1 | 2, 'g')}
                      >
                        <span>{t('GRÜN (G)', 'GREEN (G)')}</span>
                        <span>{ch.g ? 'ON' : 'OFF'}</span>
                      </button>

                      <button
                        type="button"
                        className={`obs-sw-btn ${ch.high ? 'is-high' : ''}`}
                        disabled={state.sys2PrismSolved}
                        onClick={() => handleTogglePrism(idx as 0 | 1 | 2, 'high')}
                      >
                        <span>{t('INTENSITÄT', 'INTENSITY')}</span>
                        <span>{ch.high ? t('HOCH', 'HIGH') : t('NIEDRIG', 'LOW')}</span>
                      </button>

                      {/* Read-only live status of P1's R & B */}
                      <div className="obs-readonly-row">
                        <span className={`obs-ro-pill ${ch.r ? 'is-lit' : ''}`}>
                          R: {ch.r ? 'ON' : 'OFF'}
                        </span>
                        <span className={`obs-ro-pill ${ch.b ? 'is-lit' : ''}`}>
                          B: {ch.b ? 'ON' : 'OFF'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className={`obs-info-bar ${state.sys2PrismSolved ? 'is-ok' : ''}`}>
                <span>
                  {state.sys2PrismSolved
                    ? t('✓ SPEKTRAL-PRISMA IN RESONANZ — SYSTEM 2 GELÖST!', '✓ SPECTRAL PRISM LOCKED — SYSTEM 2 SOLVED!')
                    : t(
                        'ADDITIVES LICHT: R+B = MAGENTA · G+B = CYAN · R+G = GOLDGELB (Frag Kuppel nach Intensität!)',
                        'ADDITIVE LIGHT: R+B = MAGENTA · G+B = CYAN · R+G = YELLOW (Ask Dome for intensity!)'
                      )}
                </span>
              </div>
            </div>
          </div>

          {/* SYSTEM 6A: DUAL DOME ALIGNMENT (P2 ELEVATION DIAL) */}
          <div className="abyss-panel" style={{ left: 766, top: 58, width: 462, height: 368 }}>
            <div className="abyss-title-bar">
              <span>{t('SYS 6 · KUPPEL-ELEVATION (P2)', 'SYS 6 · DOME ELEVATION (P2)')}</span>
              <span className={`mini-led ${domeAligned ? 'led-green' : fiveReady ? 'led-amber' : 'led-red'}`} />
            </div>

            <div className="obs-body">
              <div className="sys-leds-grid">
                <span className={`sys-chip ${state.sys1LaserSolved ? 'is-ok' : ''}`}>1. Laser</span>
                <span className={`sys-chip ${state.sys2PrismSolved ? 'is-ok' : ''}`}>2. Prisma</span>
                <span className={`sys-chip ${state.sys3ConstellationSolved ? 'is-ok' : ''}`}>3. Draco</span>
                <span className={`sys-chip ${state.sys4OrrerySolved ? 'is-ok' : ''}`}>4. Orrery</span>
                <span className={`sys-chip ${state.sys5MirrorSolved ? 'is-ok' : ''}`}>5. Pendel</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '156px 1fr', gap: 10, alignItems: 'center', flex: 1 }}>
                <div className="obs-svg-frame" style={{ height: 150 }}>
                  <svg viewBox="0 0 144 144" style={{ width: '100%', height: '100%' }}>
                    <circle cx="72" cy="72" r="56" fill="none" stroke="rgba(129,140,248,0.45)" strokeWidth="1.5" />
                    <circle cx="72" cy="72" r="32" fill="none" stroke="rgba(129,140,248,0.22)" strokeDasharray="3 3" />
                    <line x1="72" y1="12" x2="72" y2="132" stroke="rgba(148,163,184,0.2)" />
                    <line x1="12" y1="72" x2="132" y2="72" stroke="rgba(148,163,184,0.2)" />
                    <line x1="72" y1="72" x2={azX} y2={azY} stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
                    <circle cx={azX} cy={azY} r="4.5" fill="#fde047" />
                    <line x1="20" y1={elY} x2="124" y2={elY} stroke="#22d3ee" strokeWidth="2.5" strokeDasharray="4 3" />
                    <text x="72" y="13" textAnchor="middle" fill="#a5b4fc" fontSize="9" fontFamily="monospace">0°</text>
                    <text x="134" y="75" textAnchor="middle" fill="#a5b4fc" fontSize="9" fontFamily="monospace">90°</text>
                    <text x="72" y="140" textAnchor="middle" fill="#a5b4fc" fontSize="9" fontFamily="monospace">180°</text>
                    <text x="12" y="75" textAnchor="middle" fill="#a5b4fc" fontSize="9" fontFamily="monospace">270°</text>
                  </svg>
                </div>

                {/* Elevation Stepper + Partner Azimuth Clue */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 11, color: '#a5f3fc' }}>
                    {t('DEIN REGLER: ELEVATION (15°-SCHRITTE)', 'YOUR DIAL: ELEVATION (15° STEPS)')}
                  </div>
                  <div className="obs-dial-controls">
                    <button
                      type="button"
                      className="obs-brass-btn is-cyan"
                      disabled={!fiveReady || state.domeElevation <= 0}
                      onClick={() => {
                        bunkerAudio.playDialTick();
                        dispatch({ type: 'STEP_DOME_ELEVATION', delta: -15, by: 'p2' });
                      }}
                    >
                      -15°
                    </button>
                    <div className={`obs-dial-val ${fiveReady && state.domeElevation === 45 ? 'is-ok' : ''}`}>
                      {state.domeElevation}°
                    </div>
                    <button
                      type="button"
                      className="obs-brass-btn is-cyan"
                      disabled={!fiveReady || state.domeElevation >= 90}
                      onClick={() => {
                        bunkerAudio.playDialTick();
                        dispatch({ type: 'STEP_DOME_ELEVATION', delta: 15, by: 'p2' });
                      }}
                    >
                      +15°
                    </button>
                  </div>

                  <div className="obs-info-bar is-amber" style={{ justifyContent: 'center', textAlign: 'center' }}>
                    <span>
                      {t(
                        `CLUE FÜR KUPPEL (S1): GRAD = ${TARGET_AZIMUTH}° (Live: ${state.domeAzimuth}°)`,
                        `CLUE FOR DOME (P1): AZIMUTH = ${TARGET_AZIMUTH}° (Live: ${state.domeAzimuth}°)`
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
                      : t('Frag Kuppel nach deinem ZENIT-Ziel & gib GRAD = 135° durch!', 'Ask Dome for your ZENITH target & share AZIMUTH = 135°!')}
                </span>
              </div>
            </div>
          </div>

          {/* SYSTEM 6B: SYNC DOME FINALE BUTTON */}
          <div style={{ position: 'absolute', left: 766, top: 438, width: 462, height: 264, zIndex: 8 }}>
            <SyncFinaleButton
              role="p2"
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
                dispatch({ type: 'PRESS_OBS_FINALE', role: 'p2', isSolo });
              }}
            />
          </div>
        </>
      )}

      {/* ==================== WALL 2: COUPLED ORRERY + FOUCAULT PENDULUM & ATBASH LOCK ==================== */}
      {view === 2 && (
        <>
          {/* SYSTEM 4: COUPLED 4-PLANET ORRERY */}
          <div className="abyss-panel" style={{ left: 52, top: 58, width: 576, height: 644 }}>
            <div className="abyss-title-bar">
              <span>{t('SYS 4 · PLANETEN-ORRERY (MARS & JUPITER)', 'SYS 4 · 4-PLANET ORRERY (MARS & JUPITER)')}</span>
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

              <div className="obs-svg-frame" style={{ height: 296 }}>
                <svg viewBox="0 0 320 320" style={{ width: '100%', height: '100%', maxWidth: 296 }}>
                  <defs>
                    <radialGradient id="p2-sun" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#fef08a" />
                      <stop offset="60%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="rgba(245,158,11,0)" />
                    </radialGradient>
                  </defs>

                  <line x1="160" y1="22" x2="160" y2="298" stroke="rgba(129,140,248,0.2)" strokeDasharray="3 4" />
                  <line x1="22" y1="160" x2="298" y2="160" stroke="rgba(129,140,248,0.2)" strokeDasharray="3 4" />
                  <text x="160" y="14" textAnchor="middle" fill="#a5f3fc" fontSize="11" fontFamily="monospace" fontWeight="700">0°</text>
                  <text x="307" y="164" textAnchor="middle" fill="#a5f3fc" fontSize="11" fontFamily="monospace" fontWeight="700">90°</text>
                  <text x="160" y="314" textAnchor="middle" fill="#a5f3fc" fontSize="11" fontFamily="monospace" fontWeight="700">180°</text>
                  <text x="15" y="164" textAnchor="middle" fill="#a5f3fc" fontSize="11" fontFamily="monospace" fontWeight="700">270°</text>

                  <circle cx="160" cy="160" r="24" fill="url(#p2-sun)" />
                  <circle cx="160" cy="160" r="13" fill="#fef08a" />

                  {/* 4 Orbits + Target Reticles (P2 sees Mercury & Venus targets!) + Planets */}
                  {ORRERY_PLANETS.map((p) => {
                    const pos = planetXY(p.orbitR, state.orrery[p.index]);
                    const tPos = planetXY(p.orbitR, p.targetStep);
                    const showTarget = p.targetVisibleTo === 'p2';
                    const isAligned = state.orrery[p.index] === p.targetStep;

                    return (
                      <g key={p.index}>
                        <circle
                          cx="160"
                          cy="160"
                          r={p.orbitR}
                          fill="none"
                          stroke={p.controlledBy === 'p2' ? 'rgba(34,211,238,0.5)' : 'rgba(251,191,36,0.35)'}
                          strokeWidth={1.5}
                        />
                        {showTarget && (
                          <circle
                            cx={tPos.x}
                            cy={tPos.y}
                            r={p.planetR + 5}
                            fill="none"
                            stroke={isAligned ? '#4ade80' : '#fbbf24'}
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

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                {ORRERY_PLANETS.map((p) => (
                  <div
                    key={p.index}
                    style={{
                      background: '#080a1c',
                      border: `1px solid ${p.controlledBy === 'p2' ? '#22d3ee' : '#f59e0b'}`,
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

              {/* P2 Brass Levers C & D */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  type="button"
                  className="obs-brass-btn is-cyan"
                  disabled={state.sys4OrrerySolved}
                  onClick={() => handlePullLever('C')}
                >
                  <span>{t('HEBEL C ZIEHEN', 'PULL LEVER C')}</span>
                  <small>{t('Mars +90° & Jupiter +90°', 'Mars +90° & Jupiter +90°')}</small>
                </button>
                <button
                  type="button"
                  className="obs-brass-btn is-cyan"
                  disabled={state.sys4OrrerySolved}
                  onClick={() => handlePullLever('D')}
                >
                  <span>{t('HEBEL D ZIEHEN', 'PULL LEVER D')}</span>
                  <small>{t('Nur Jupiter +90°', 'Jupiter +90° only')}</small>
                </button>
              </div>

              <div className={`obs-info-bar ${state.sys4OrrerySolved ? 'is-ok' : 'is-amber'}`}>
                <span>
                  {state.sys4OrrerySolved
                    ? t('✓ ALLE 4 PLANETEN IN KONJUNKTION — SYSTEM 4 GELÖST!', '✓ ALL 4 PLANETS ALIGNED — SYSTEM 4 SOLVED!')
                    : t(
                        'ZIELWINKEL FÜR KUPPEL (S1): Merkur = 90° · Venus = 180° (Frag S1 nach Mars & Jupiter!)',
                        'TARGETS FOR DOME (P1): Mercury = 90° · Venus = 180° (Ask P1 for Mars & Jupiter!)'
                      )}
                </span>
              </div>
            </div>
          </div>

          {/* SYSTEM 5 (P2 SIDE): FOUCAULT PENDULUM + ATBASH TABLE + A-Z MIRROR LOCK (KOMET) */}
          <div className="abyss-panel" style={{ left: 642, top: 58, width: 586, height: 644 }}>
            <div className="abyss-title-bar">
              <span>{t('SYS 5 · FOUCAULT-PENDEL & ATBASH-SCHLOSS', 'SYS 5 · FOUCAULT PENDULUM & ATBASH LOCK')}</span>
              <span className={`mini-led ${state.sys5MirrorSolved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div className="obs-body">
              {/* Top Half: Interactive Swinging Pendulum + Atbash Mirror Table */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.05fr 1fr', gap: 10 }}>
                {/* Foucault Pendulum Card */}
                <div
                  style={{
                    background: 'rgba(8, 10, 26, 0.85)',
                    border: '1px solid rgba(34, 211, 238, 0.45)',
                    borderRadius: 8,
                    padding: '8px 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: 12.5, color: '#67e8f9' }}>
                      {t('FOUCAULT-PENDEL (ECHO)', 'FOUCAULT PENDULUM')}
                    </span>
                    <span className={`mini-led ${chimeLit ? 'led-green' : 'led-amber'}`} />
                  </div>

                  {/* Animated Swinging Pendulum SVG */}
                  <div className="obs-svg-frame" style={{ height: 112 }}>
                    <svg viewBox="0 0 220 112" style={{ width: '100%', height: '100%' }}>
                      <line x1="28" y1="10" x2="192" y2="10" stroke="#6366f1" strokeWidth="3" strokeLinecap="round" />
                      <circle cx="110" cy="10" r="4" fill="#fde047" />
                      {/* Chime Halo */}
                      {chimeLit && (
                        <circle cx="110" cy="86" r="32" fill="none" stroke="#4ade80" strokeWidth="2.5" strokeOpacity="0.8" />
                      )}
                      {/* Swinging Rod + Brass Bob */}
                      <g
                        style={{
                          transformOrigin: '110px 10px',
                          transform: `rotate(${swingAngle}deg)`,
                          transition: 'transform 0.22s ease-in-out',
                        }}
                      >
                        <line x1="110" y1="10" x2="110" y2="82" stroke="#cbd5e1" strokeWidth="2.2" />
                        <circle cx="110" cy="84" r="13" fill={chimeLit ? '#fde047' : '#d97706'} stroke="#fef3c7" strokeWidth="2" />
                        <circle cx="106" cy="80" r="3.5" fill="#fffbeb" fillOpacity="0.65" />
                      </g>
                    </svg>
                  </div>

                  {/* 4 Chime Trigger Buttons I, II, III, IV */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                    {PENDULUM_PULSES.map((p, idx) => (
                      <button
                        key={p.numeral}
                        type="button"
                        className={`industrial-btn sm-btn ${playingIdx === idx ? 'amber-btn' : ''}`}
                        style={{ padding: '6px 4px', justifyContent: 'center' }}
                        onClick={() => playChimeGroup(idx, p.count)}
                      >
                        <Volume2 size={13} /> {p.numeral}
                      </button>
                    ))}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#94a3b8', textAlign: 'center' }}>
                    {t('Zähle die Schläge I–IV für S1 (Sternenkatalog)!', 'Count chimes I–IV for P1 (Star Catalog)!')}
                  </div>
                </div>

                {/* Atbash Mirror Table (A <-> Z) */}
                <div
                  style={{
                    background: 'rgba(8, 10, 26, 0.85)',
                    border: '1px solid rgba(251, 191, 36, 0.45)',
                    borderRadius: 8,
                    padding: '8px 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 6,
                  }}
                >
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 12.5, color: '#fde68a' }}>
                    {t('ATBASH-SPIEGEL (A ↔ Z)', 'ATBASH MIRROR (A ↔ Z)')}
                  </div>
                  <div className="obs-atbash-grid">
                    {ATBASH_PAIRS.map(([a, b]) => (
                      <div key={a} className="obs-atbash-cell">
                        <strong>{a}</strong>↔<strong>{b}</strong>
                      </div>
                    ))}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#cbd5e1', lineHeight: 1.35 }}>
                    {t(
                      'Spiegele das Wort aus S1’s Tresor Buchstabe für Buchstabe!',
                      'Mirror the engraved word from P1’s safe letter by letter!'
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Half: 5-Letter A-Z Mirror Lock (KOMET) */}
              <div
                style={{
                  flex: 1,
                  background: 'rgba(8, 10, 26, 0.86)',
                  border: `1.5px solid ${state.sys5MirrorSolved ? '#22c55e' : 'rgba(129, 140, 248, 0.45)'}`,
                  borderRadius: 8,
                  padding: '10px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 13.5, color: '#e0e7ff' }}>
                    {t('SPIEGEL-CODE-SCHLOSS (5 BUCHSTABEN)', 'MIRROR CODE LOCK (5 LETTERS)')}
                  </span>
                  <div className="abyss-slots-row">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`abyss-char-slot ${state.sys5MirrorSolved ? 'is-solved' : ''}`}
                        style={{ width: 38, height: 34, fontSize: 19 }}
                      >
                        {state.sys5MirrorSolved ? TARGET_MIRROR_WORD[i] : state.mirrorWordInput[i] ?? '·'}
                      </div>
                    ))}
                  </div>
                </div>

                {/* QWERTZ / QWERTY Keyboard */}
                <div className="abyss-qwertz" style={{ padding: 6, gap: 4 }}>
                  {keyRows.map((row, rIdx) => (
                    <div key={rIdx} style={{ display: 'flex', justifyContent: 'center', gap: 4 }}>
                      {row.map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          className="abyss-az-key"
                          style={{ width: 46, height: 34 }}
                          disabled={state.sys5MirrorSolved}
                          onClick={() => {
                            bunkerAudio.playTypewriterKey();
                            dispatch({ type: 'PRESS_MIRROR_CHAR', char: ch, by: 'p2' });
                          }}
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="industrial-btn sm-btn"
                    disabled={state.sys5MirrorSolved}
                    onClick={() => {
                      bunkerAudio.playTypewriterKey();
                      dispatch({ type: 'BACKSPACE_MIRROR', by: 'p2' });
                    }}
                  >
                    <Delete size={14} /> {t('ZURÜCK', 'DEL')}
                  </button>
                  <button
                    type="button"
                    className="industrial-btn sm-btn"
                    disabled={state.sys5MirrorSolved}
                    onClick={() => {
                      bunkerAudio.playTypewriterKey();
                      dispatch({ type: 'CLEAR_MIRROR', by: 'p2' });
                    }}
                  >
                    CLR
                  </button>
                  <button
                    type="button"
                    className="industrial-btn amber-btn sm-btn"
                    style={{ flex: 1 }}
                    disabled={state.sys5MirrorSolved}
                    onClick={() => {
                      if (state.mirrorWordInput === TARGET_MIRROR_WORD) bunkerAudio.playHeavyUnlock();
                      else bunkerAudio.playError();
                      dispatch({ type: 'SUBMIT_MIRROR_WORD', by: 'p2' });
                    }}
                  >
                    {state.sys5MirrorSolved ? t('✓ ENTSPERRT', '✓ UNLOCKED') : t('SPIEGEL-CODE PRÜFEN', 'VERIFY MIRROR CODE')}
                  </button>
                </div>

                {mirrorErr && (
                  <div className="obs-info-bar is-err" style={{ justifyContent: 'center' }}>
                    {t('Falscher Spiegel-Code! Prüft die Atbash-Spiegelung (A↔Z).', 'Wrong mirror code! Check the Atbash mirror table (A↔Z).')}
                  </div>
                )}
                {state.sys5MirrorSolved && (
                  <div className="obs-info-bar is-ok" style={{ justifyContent: 'center' }}>
                    {t('✓ SPIEGEL-CODE KOMET BESTÄTIGT — SYSTEM 5 GELÖST!', '✓ MIRROR CODE KOMET CONFIRMED — SYSTEM 5 SOLVED!')}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
