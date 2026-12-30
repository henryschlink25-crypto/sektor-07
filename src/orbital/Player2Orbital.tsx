import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Delete,
  Lock,
  Radio,
  RotateCcw,
  RotateCw,
  ShieldAlert,
  Sparkles,
  Zap,
} from 'lucide-react';
import { SyncFinaleButton } from '../components/SyncFinaleButton';
import { TaskTimerBar } from '../components/TaskTimerBar';
import { bunkerAudio } from '../game/audio';
import { useLang } from '../i18n/lang';
import {
  allFiveOrbitalSolved,
  AMBER_METEORS,
  BINARY_WEIGHTS,
  countOrbitalSolved,
  DOCK_COLS,
  DOCK_GOAL,
  DOCK_ROWS,
  DOCK_START,
  evalPowerGrid,
  getBinaryValue,
  getLowBitsValue,
  getPipePorts,
  isOrbitalFinaleUnlocked,
  OSC_TARGET,
  P1_OVERRIDE_CIPHER_ON_P2,
  P2_PIPE_KINDS,
} from './engine';
import { OrbitalAction, OrbitalState, OrbitalView, PipeKind, PipeRotation, WaveShape } from './types';

interface Player2OrbitalProps {
  state: OrbitalState;
  isSolo: boolean;
  dispatch: (action: OrbitalAction) => void;
}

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

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function buildWavePath(
  amp: number,
  freq: number,
  phase: number,
  shape: WaveShape,
  width = 520,
  height = 170
): string {
  const padX = 24;
  const usableW = width - padX * 2;
  const midY = height / 2;
  const maxHalfH = 58;
  const samples = 240;
  const pts: string[] = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const x = padX + t * usableW;
    const angle = 2 * Math.PI * freq * t + phase * (Math.PI / 2);
    const s = Math.sin(angle);
    const v = shape === 'sine' ? s : s >= 0 ? 1 : -1;
    const y = midY - (amp / 5) * maxHalfH * v;
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

function getPortCoord(dir: 0 | 1 | 2 | 3): [number, number] {
  if (dir === 0) return [50, 0];
  if (dir === 1) return [100, 50];
  if (dir === 2) return [50, 100];
  return [0, 50];
}

const PipeTileSvg: React.FC<{ kind: PipeKind; rot: PipeRotation; powered: boolean }> = ({
  kind,
  rot,
  powered,
}) => {
  const ports = getPipePorts(kind, rot);
  const outerStroke = powered ? '#0f766e' : '#1e3a44';
  const innerStroke = powered ? '#22d3ee' : '#475569';
  const glowFilter = powered ? 'drop-shadow(0 0 6px rgba(34, 211, 238, 0.9))' : 'none';

  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ display: 'block', filter: glowFilter }}>
      {kind === 'corner' && ports.length === 2 ? (
        <>
          <path
            d={`M ${getPortCoord(ports[0])[0]} ${getPortCoord(ports[0])[1]} Q 50 50 ${getPortCoord(ports[1])[0]} ${getPortCoord(ports[1])[1]}`}
            fill="none"
            stroke={outerStroke}
            strokeWidth="22"
            strokeLinecap="butt"
          />
          <path
            d={`M ${getPortCoord(ports[0])[0]} ${getPortCoord(ports[0])[1]} Q 50 50 ${getPortCoord(ports[1])[0]} ${getPortCoord(ports[1])[1]}`}
            fill="none"
            stroke={innerStroke}
            strokeWidth="10"
            strokeLinecap="butt"
          />
        </>
      ) : kind === 'straight' && ports.length === 2 ? (
        <>
          <line
            x1={getPortCoord(ports[0])[0]}
            y1={getPortCoord(ports[0])[1]}
            x2={getPortCoord(ports[1])[0]}
            y2={getPortCoord(ports[1])[1]}
            stroke={outerStroke}
            strokeWidth="22"
          />
          <line
            x1={getPortCoord(ports[0])[0]}
            y1={getPortCoord(ports[0])[1]}
            x2={getPortCoord(ports[1])[0]}
            y2={getPortCoord(ports[1])[1]}
            stroke={innerStroke}
            strokeWidth="10"
          />
        </>
      ) : (
        <>
          {ports.map((p) => {
            const [x, y] = getPortCoord(p);
            return (
              <g key={p}>
                <line x1={50} y1={50} x2={x} y2={y} stroke={outerStroke} strokeWidth="22" />
                <line x1={50} y1={50} x2={x} y2={y} stroke={innerStroke} strokeWidth="10" />
              </g>
            );
          })}
          <circle cx="50" cy="50" r="13" fill={outerStroke} />
          <circle cx="50" cy="50" r="6" fill={innerStroke} />
        </>
      )}
      {ports.map((p) => {
        const [x, y] = getPortCoord(p);
        const isHoriz = p === 1 || p === 3;
        return (
          <rect
            key={`flange-${p}`}
            x={isHoriz ? (p === 3 ? 0 : 93) : 34}
            y={isHoriz ? 34 : p === 0 ? 0 : 93}
            width={isHoriz ? 7 : 32}
            height={isHoriz ? 32 : 7}
            rx="2"
            fill={powered ? '#5eead4' : '#334155'}
          />
        );
      })}
    </svg>
  );
};

const ORBITAL_P2_CSS = `
.theme-orbital .orb-btn {
  background: linear-gradient(180deg, #133138 0%, #0b1f24 100%);
  border: 1.5px solid #14b8a6;
  border-radius: 6px;
  color: #ccfbf1;
  font-family: var(--font-display);
  font-weight: 700;
  letter-spacing: 0.06em;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: all 0.14s ease;
}
.theme-orbital .orb-btn:hover:not(:disabled) {
  background: linear-gradient(180deg, #0f766e 0%, #115e59 100%);
  border-color: #5eead4;
  color: #fff;
  box-shadow: 0 0 14px rgba(45, 212, 191, 0.38);
}
.theme-orbital .orb-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.theme-orbital .orb-btn.is-active {
  background: linear-gradient(180deg, #0d9488 0%, #0f766e 100%);
  border-color: #5eead4;
  color: #fff;
  box-shadow: 0 0 12px rgba(45, 212, 191, 0.45);
}
.theme-orbital .orb-btn.orb-amber {
  border-color: #f59e0b;
  color: #fde68a;
  background: linear-gradient(180deg, #3b2609 0%, #241605 100%);
}
.theme-orbital .orb-btn.orb-amber:hover:not(:disabled) {
  background: linear-gradient(180deg, #b45309 0%, #92400e 100%);
  border-color: #fcd34d;
  color: #fff;
}
.theme-orbital .orb-btn.orb-green {
  border-color: #22c55e;
  color: #bbf7d0;
  background: linear-gradient(180deg, #14532d 0%, #052e16 100%);
}
.theme-orbital .orb-btn.orb-green:hover:not(:disabled) {
  background: linear-gradient(180deg, #16a34a 0%, #15803d 100%);
  color: #fff;
}
.theme-orbital .orb-pipe-btn {
  width: 98px;
  height: 98px;
  padding: 0;
  background: #061216;
  border: 1.5px solid #1e424c;
  border-radius: 8px;
  cursor: pointer;
  overflow: hidden;
  transition: transform 0.12s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}
.theme-orbital .orb-pipe-btn:hover:not(:disabled) {
  border-color: #2dd4bf;
  transform: scale(1.03);
}
.theme-orbital .orb-pipe-btn.is-lit {
  border-color: #22d3ee;
  box-shadow: inset 0 0 18px rgba(34, 211, 238, 0.25), 0 0 12px rgba(34, 211, 238, 0.22);
}
.theme-orbital .orb-pipe-btn:disabled {
  cursor: default;
}
.theme-orbital .surface-panel {
  height: 100%;
  background: linear-gradient(180deg, #0b1a1f 0%, #071115 100%);
  border: 1.5px solid #134e4a;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.theme-orbital .surface-panel.is-unlocked {
  border-color: #2dd4bf;
  box-shadow: 0 0 24px rgba(45, 212, 191, 0.28);
}
.theme-orbital .surface-body {
  flex: 1;
  padding: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-align: center;
}
.theme-orbital .surface-locked {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: #94a3b8;
  font-family: var(--font-mono);
  font-size: 12px;
}
.theme-orbital .surface-locked strong {
  font-family: var(--font-display);
  font-size: 14px;
  color: #fbbf24;
  letter-spacing: 0.06em;
}
.theme-orbital .surface-trigger-btn {
  width: 132px;
  height: 132px;
  border-radius: 50%;
  border: 4px solid #0f766e;
  background: radial-gradient(circle at 35% 30%, #2dd4bf 0%, #0d9488 55%, #115e59 100%);
  box-shadow: 0 6px 0 #042f2e, 0 0 26px rgba(45, 212, 191, 0.6);
  color: #fff;
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.06em;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  cursor: pointer;
  transition: transform 0.1s ease, box-shadow 0.15s ease;
}
.theme-orbital .surface-trigger-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 0 #042f2e, 0 0 34px rgba(45, 212, 191, 0.85);
}
.theme-orbital .surface-trigger-btn.is-pressed,
.theme-orbital .surface-trigger-btn.partner-ready {
  border-color: #4ade80;
  background: radial-gradient(circle at 35% 30%, #4ade80 0%, #16a34a 55%, #14532d 100%);
  box-shadow: 0 6px 0 #052e16, 0 0 34px rgba(74, 222, 128, 0.85);
}
.theme-orbital .surface-trigger-btn small {
  font-size: 11px;
  opacity: 0.92;
}
.theme-orbital .surface-status-txt {
  font-family: var(--font-mono);
  font-size: 11px;
  color: #99f6e4;
  line-height: 1.35;
}
`;

export const Player2Orbital: React.FC<Player2OrbitalProps> = ({ state, isSolo, dispatch }) => {
  const { lang, t } = useLang();
  const [view, setView] = useState<OrbitalView>(0);
  const [oscErr, setOscErr] = useState(false);
  const [dockHit, setDockHit] = useState(false);
  const [binErr, setBinErr] = useState(false);
  const [keyErr, setKeyErr] = useState(false);

  useEffect(() => {
    if (!state.sys1ErrorAt) { setOscErr(false); return; }
    setOscErr(true);
    const id = window.setTimeout(() => setOscErr(false), 1400);
    return () => window.clearTimeout(id);
  }, [state.sys1ErrorAt]);

  useEffect(() => {
    if (!state.dockCollisionAt) { setDockHit(false); return; }
    setDockHit(true);
    const id = window.setTimeout(() => setDockHit(false), 1800);
    return () => window.clearTimeout(id);
  }, [state.dockCollisionAt]);

  useEffect(() => {
    if (!state.sys5ErrorAt) { setBinErr(false); return; }
    setBinErr(true);
    const id = window.setTimeout(() => setBinErr(false), 1400);
    return () => window.clearTimeout(id);
  }, [state.sys5ErrorAt]);

  useEffect(() => {
    if (!state.p2OverrideErrorAt) { setKeyErr(false); return; }
    setKeyErr(true);
    const id = window.setTimeout(() => setKeyErr(false), 1400);
    return () => window.clearTimeout(id);
  }, [state.p2OverrideErrorAt]);

  const powerEval = useMemo(
    () => evalPowerGrid(state.p1Pipes, state.p2Pipes),
    [state.p1Pipes, state.p2Pipes]
  );

  const targetWavePath = useMemo(
    () => buildWavePath(OSC_TARGET.amp, OSC_TARGET.freq, OSC_TARGET.phase, OSC_TARGET.shape),
    []
  );
  const playerWavePath = useMemo(
    () => buildWavePath(state.oscAmp, state.oscFreq, state.oscPhase, state.oscShape),
    [state.oscAmp, state.oscFreq, state.oscPhase, state.oscShape]
  );

  const ampDiff = state.oscAmp - OSC_TARGET.amp;
  const freqDiff = state.oscFreq - OSC_TARGET.freq;
  const phaseMatch = state.oscPhase === OSC_TARGET.phase;
  const shapeMatch = state.oscShape === OSC_TARGET.shape;
  const oscExactMatch = ampDiff === 0 && freqDiff === 0 && phaseMatch && shapeMatch;

  const fiveReady = allFiveOrbitalSolved(state);
  const finaleUnlocked = isOrbitalFinaleUnlocked(state);
  const solvedCount = countOrbitalSolved(state);
  const binaryVal = getBinaryValue(state.binaryBits);
  const lowVal = getLowBitsValue(state.binaryBits);
  const chamberSum = state.chambers.reduce((a, b) => a + b, 0);
  const keyRows = lang === 'en' ? QWERTY_ROWS : QWERTZ_ROWS;

  const views = [
    {
      id: 0 as OrbitalView,
      label: t('1. SIGNAL & SCHUB', '1. SIGNAL & THRUSTERS'),
      done: state.sys1Solved && state.sys2Solved,
    },
    {
      id: 1 as OrbitalView,
      label: t('2. VERTEILER & KAPSEL', '2. POWER BUS & ESCAPE POD'),
      done: state.sys3Solved && state.sys5Solved && state.p1OverrideSolved && state.p2OverrideSolved,
    },
    {
      id: 2 as OrbitalView,
      label: t('3. DRUCK-KASKADE', '3. PRESSURE CASCADE'),
      done: state.sys4Solved,
    },
  ];

  const meteorSet = useMemo(() => new Set(AMBER_METEORS.map((m) => `${m.x},${m.y}`)), []);

  const handleSys1Timeout = useCallback(() => {
    bunkerAudio.playError();
    dispatch({ type: 'TIMEOUT_ORBITAL_SYS', sys: 1 });
  }, [dispatch]);

  const handleSys2Timeout = useCallback(() => {
    bunkerAudio.playError();
    dispatch({ type: 'TIMEOUT_ORBITAL_SYS', sys: 2 });
  }, [dispatch]);

  const handleSys4Timeout = useCallback(() => {
    bunkerAudio.playError();
    dispatch({ type: 'TIMEOUT_ORBITAL_SYS', sys: 4 });
  }, [dispatch]);

  return (
    <div className="console-stage abyss-stage theme-orbital">
      <style>{ORBITAL_P2_CSS}</style>
      <div className="abyss-radar-bg" />

      {/* 3-Wall Navigation Bar */}
      <div className="abyss-wall-nav">
        <button
          type="button"
          className="wall-arrow-btn"
          disabled={view === 0}
          onClick={() => setView((v) => Math.max(0, v - 1) as OrbitalView)}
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
              {v.done && <i className="tab-done">✓</i>}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="wall-arrow-btn"
          disabled={view === 2}
          onClick={() => setView((v) => Math.min(2, v + 1) as OrbitalView)}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {view > 0 && (
        <button
          type="button"
          className="edge-turn-btn left"
          onClick={() => setView((v) => (v - 1) as OrbitalView)}
        >
          <ChevronLeft size={26} />
        </button>
      )}
      {view < 2 && (
        <button
          type="button"
          className="edge-turn-btn right"
          onClick={() => setView((v) => (v + 1) as OrbitalView)}
        >
          <ChevronRight size={26} />
        </button>
      )}

      {/* ===================================================================
          WALL 0: SYSTEM 1 (OSCILLOSCOPE) & SYSTEM 2 (SPLIT-AXIS 6x6 DOCKING)
         =================================================================== */}
      {view === 0 && (
        <>
          {/* SYSTEM 1: LIVE DUAL-WAVEFORM OSCILLOSCOPE (P2: FREQ & PHASE + TOLERANCES) */}
          <section className="abyss-panel" style={{ left: 54, top: 62, width: 576, height: 636 }}>
            <div className="abyss-title-bar">
              <span>{t('SYS 1 · FREQUENZ-OSZILLOSKOP (SOLARDECK)', 'SYS 1 · FREQUENCY OSCILLOSCOPE (SOLAR DECK)')}</span>
              <span className={`mini-led ${state.sys1Solved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div style={{ flex: 1, padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11.5,
                  color: '#99f6e4',
                }}
              >
                <span>
                  <Radio size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                  {t('KALIBRIER-TOLERANZ (±0.00) · LIVE-WELLENFORM', 'CALIBRATION TOLERANCE (±0.00) · LIVE WAVEFORM')}
                </span>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: 4,
                    background: state.sys1Solved
                      ? 'rgba(34,197,94,0.2)'
                      : oscExactMatch
                        ? 'rgba(45,212,191,0.22)'
                        : 'rgba(15,23,42,0.7)',
                    border: `1px solid ${state.sys1Solved ? '#4ade80' : oscExactMatch ? '#2dd4bf' : '#1e424c'}`,
                    color: state.sys1Solved ? '#4ade80' : oscExactMatch ? '#5eead4' : '#94a3b8',
                  }}
                >
                  {state.sys1Solved
                    ? t('GESPERRT ✓', 'LOCKED ✓')
                    : oscExactMatch
                      ? t('EXAKTE DECKUNG!', 'EXACT MATCH!')
                      : t('ABSTIMMEN…', 'TUNING…')}
                </span>
              </div>

              <TaskTimerBar
                startedAt={state.sys1TimerStartedAt}
                durationSec={30}
                isSolo={isSolo}
                solved={state.sys1Solved}
                timedOutAt={state.sys1TimedOutAt}
                onTimeout={handleSys1Timeout}
              />

              {/* LIVE SVG OSCILLOSCOPE */}
              <div
                style={{
                  background: 'radial-gradient(circle at 50% 50%, #061c20 0%, #030e11 100%)',
                  border: `2px solid ${state.sys1Solved ? '#22c55e' : oscErr ? '#ef4444' : '#0f766e'}`,
                  borderRadius: 10,
                  padding: 6,
                  boxShadow: 'inset 0 0 28px rgba(0,0,0,0.85)',
                }}
              >
                <svg viewBox="0 0 520 170" width="100%" height="152" style={{ display: 'block' }}>
                  <defs>
                    <filter id="p2-cyan-glow" x="-10%" y="-20%" width="120%" height="140%">
                      <feGaussianBlur stdDeviation="2.6" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {[0, 1, 2, 3, 4, 5, 6].map((gx) => {
                    const x = 24 + (gx / 6) * 472;
                    return <line key={gx} x1={x} y1={14} x2={x} y2={156} stroke="rgba(45, 212, 191, 0.1)" />;
                  })}
                  <line x1={24} y1={85} x2={496} y2={85} stroke="rgba(94, 234, 212, 0.35)" strokeWidth="1" />

                  {/* Target Carrier Wave (Dashed green) */}
                  <path
                    d={targetWavePath}
                    fill="none"
                    stroke="#4ade80"
                    strokeWidth="2.5"
                    strokeDasharray="6 6"
                    opacity="0.72"
                  />

                  {/* Live Player Wave (Glowing Cyan) */}
                  <path
                    d={playerWavePath}
                    fill="none"
                    stroke={state.sys1Solved ? '#4ade80' : '#22d3ee'}
                    strokeWidth="3.2"
                    filter="url(#p2-cyan-glow)"
                  />
                </svg>
              </div>

              {/* Numeric Calibration Tolerances (P2 exclusive telemetry!) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: 8,
                  fontFamily: 'var(--font-mono)',
                }}
              >
                <div
                  style={{
                    background: '#071519',
                    border: `1px solid ${ampDiff === 0 ? '#22c55e' : '#f59e0b'}`,
                    borderRadius: 6,
                    padding: '6px 8px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 9.5, color: '#94a3b8' }}>AMP Δ (S1)</div>
                  <strong style={{ fontSize: 15, color: ampDiff === 0 ? '#4ade80' : '#fde047' }}>
                    {ampDiff === 0 ? '±0 OK' : ampDiff > 0 ? `+${ampDiff}` : `${ampDiff}`}
                  </strong>
                </div>
                <div
                  style={{
                    background: '#071519',
                    border: `1px solid ${shapeMatch ? '#22c55e' : '#f59e0b'}`,
                    borderRadius: 6,
                    padding: '6px 8px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 9.5, color: '#94a3b8' }}>{t('FORM (S1)', 'SHAPE (P1)')}</div>
                  <strong style={{ fontSize: 14, color: shapeMatch ? '#4ade80' : '#fb923c' }}>
                    {shapeMatch ? 'OK ✓' : t('FALSCH', 'MISMATCH')}
                  </strong>
                </div>
                <div
                  style={{
                    background: '#071519',
                    border: `1px solid ${freqDiff === 0 ? '#22c55e' : '#f59e0b'}`,
                    borderRadius: 6,
                    padding: '6px 8px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 9.5, color: '#94a3b8' }}>FREQ Δ (S2)</div>
                  <strong style={{ fontSize: 15, color: freqDiff === 0 ? '#4ade80' : '#fde047' }}>
                    {freqDiff === 0 ? '±0 OK' : freqDiff > 0 ? `+${freqDiff} Hz` : `${freqDiff} Hz`}
                  </strong>
                </div>
                <div
                  style={{
                    background: '#071519',
                    border: `1px solid ${phaseMatch ? '#22c55e' : '#f59e0b'}`,
                    borderRadius: 6,
                    padding: '6px 8px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 9.5, color: '#94a3b8' }}>PHASE (S2)</div>
                  <strong style={{ fontSize: 14, color: phaseMatch ? '#4ade80' : '#fde047' }}>
                    {phaseMatch ? '0° OK' : t('ABWEICH.', 'OFFSET')}
                  </strong>
                </div>
              </div>

              {/* P2 Controls: Frequency + Phase Shift */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div
                  style={{
                    background: '#071519',
                    border: '1.5px solid #14b8a6',
                    borderRadius: 8,
                    padding: '9px 12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#5eead4' }}>
                    {t('FREQUENZ (1 – 5 Hz)', 'FREQUENCY (1 – 5 Hz)')}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <button
                      type="button"
                      className="orb-btn"
                      style={{ width: 44, height: 40, fontSize: 20 }}
                      disabled={state.sys1Solved || state.oscFreq <= 1}
                      onClick={() => dispatch({ type: 'STEP_OSC_FREQ', delta: -1, by: 'p2' })}
                    >
                      −
                    </button>
                    <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 26, color: '#22d3ee' }}>
                      {state.oscFreq} Hz
                    </strong>
                    <button
                      type="button"
                      className="orb-btn"
                      style={{ width: 44, height: 40, fontSize: 20 }}
                      disabled={state.sys1Solved || state.oscFreq >= 5}
                      onClick={() => dispatch({ type: 'STEP_OSC_FREQ', delta: 1, by: 'p2' })}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    background: '#071519',
                    border: '1.5px solid #14b8a6',
                    borderRadius: 8,
                    padding: '9px 12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#5eead4' }}>
                    {t('PHASENVERSCHIEBUNG (90°-SCHRITTE)', 'PHASE SHIFT (90° STEPS)')}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <button
                      type="button"
                      className="orb-btn"
                      style={{ width: 44, height: 40, fontSize: 15 }}
                      disabled={state.sys1Solved}
                      onClick={() => dispatch({ type: 'STEP_OSC_PHASE', delta: -1, by: 'p2' })}
                    >
                      −90
                    </button>
                    <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 24, color: '#22d3ee' }}>
                      {state.oscPhase * 90}°
                    </strong>
                    <button
                      type="button"
                      className="orb-btn"
                      style={{ width: 44, height: 40, fontSize: 15 }}
                      disabled={state.sys1Solved}
                      onClick={() => dispatch({ type: 'STEP_OSC_PHASE', delta: 1, by: 'p2' })}
                    >
                      +90
                    </button>
                  </div>
                </div>
              </div>

              {/* Partner Live Telemetry (Read-Only on P2) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div
                  style={{
                    background: 'rgba(7, 17, 22, 0.72)',
                    border: '1px dashed #2b5964',
                    borderRadius: 8,
                    padding: '7px 12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  <span style={{ fontSize: 11, color: '#94a3b8' }}>
                    {t('AMPLITUDE (S1)', 'AMPLITUDE (P1)')}
                  </span>
                  <strong style={{ fontSize: 17, color: '#fde047' }}>{state.oscAmp}</strong>
                </div>
                <div
                  style={{
                    background: 'rgba(7, 17, 22, 0.72)',
                    border: '1px dashed #2b5964',
                    borderRadius: 8,
                    padding: '7px 12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  <span style={{ fontSize: 11, color: '#94a3b8' }}>
                    {t('WELLENFORM (S1)', 'WAVE SHAPE (P1)')}
                  </span>
                  <strong style={{ fontSize: 15.5, color: '#fde047' }}>
                    {state.oscShape === 'sine' ? t('SINUS', 'SINE') : t('RECHTECK', 'SQUARE')}
                  </strong>
                </div>
              </div>

              {/* Lock Signal Submit */}
              <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 5 }}>
                <button
                  type="button"
                  className={`orb-btn ${state.sys1Solved ? 'orb-green' : oscExactMatch ? 'orb-green' : ''}`}
                  style={{ width: '100%', height: 44, fontSize: 14.5 }}
                  disabled={state.sys1Solved}
                  onClick={() => dispatch({ type: 'LOCK_OSC_SIGNAL', by: 'p2' })}
                >
                  <Lock size={17} />
                  {state.sys1Solved
                    ? t('TRÄGERWELLE SYNCHRONISIERT ✓', 'CARRIER SIGNAL LOCKED ✓')
                    : t('SIGNAL SPERREN (LOCK SIGNAL)', 'LOCK SIGNAL')}
                </button>
                {oscErr && (
                  <div style={{ textAlign: 'center', color: '#f87171', fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                    {t('Alle 4 Toleranzen müssen auf ±0 OK stehen!', 'All 4 tolerances must show ±0 OK!')}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* SYSTEM 2: TRUE SPLIT-AXIS 6x6 ORBITAL DOCKING (P2: VERTICAL + AMBER METEOROIDS) */}
          <section className="abyss-panel" style={{ left: 644, top: 62, width: 582, height: 636 }}>
            <div className="abyss-title-bar">
              <span>{t('SYS 2 · 2-ACHSEN-ANDOCKMANÖVER (VERTIKAL)', 'SYS 2 · SPLIT-AXIS DOCKING (VERTICAL)')}</span>
              <span className={`mini-led ${state.sys2Solved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div style={{ flex: 1, padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: 7 }}>
              {/* Status bar */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: '#071519',
                  border: '1px solid #134e4a',
                  borderRadius: 6,
                  padding: '6px 12px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                }}
              >
                <span>
                  {t('SHUTTLE:', 'SHUTTLE:')}{' '}
                  <strong style={{ color: '#22d3ee' }}>
                    {DOCK_COLS[state.shuttlePos.x]}
                    {DOCK_ROWS[state.shuttlePos.y]}
                  </strong>{' '}
                  → {t('SCHLEUSE:', 'DOCK:')}{' '}
                  <strong style={{ color: '#4ade80' }}>F1</strong>
                </span>
                <span style={{ color: '#fde68a', fontSize: 11 }}>
                  <ShieldAlert size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  {t('NUR GELBE METEOROIDEN SICHTBAR', 'ONLY AMBER METEOROIDS VISIBLE')}
                </span>
              </div>

              <TaskTimerBar
                startedAt={state.sys2TimerStartedAt}
                durationSec={50}
                isSolo={isSolo}
                solved={state.sys2Solved}
                timedOutAt={state.sys2TimedOutAt}
                onTimeout={handleSys2Timeout}
              />

              {/* 6x6 Orbital Radar Grid */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'radial-gradient(circle at 50% 50%, #071b20 0%, #030c0f 100%)',
                  border: `2px solid ${dockHit ? '#ef4444' : state.sys2Solved ? '#22c55e' : '#0f766e'}`,
                  borderRadius: 10,
                  padding: '8px 12px 10px 8px',
                  transition: 'border-color 0.2s ease',
                }}
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '22px repeat(6, 54px)',
                    gap: 4,
                    marginBottom: 4,
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    color: '#5eead4',
                    textAlign: 'center',
                  }}
                >
                  <span />
                  {DOCK_COLS.map((c) => (
                    <strong key={c}>{c}</strong>
                  ))}
                </div>

                {DOCK_ROWS.map((rLabel, y) => (
                  <div
                    key={rLabel}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '22px repeat(6, 54px)',
                      gap: 4,
                      marginBottom: y < 5 ? 4 : 0,
                      alignItems: 'center',
                    }}
                  >
                    <strong
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 11,
                        color: '#5eead4',
                        textAlign: 'center',
                      }}
                    >
                      {rLabel}
                    </strong>
                    {DOCK_COLS.map((_, x) => {
                      const isShuttle = state.shuttlePos.x === x && state.shuttlePos.y === y;
                      const isStart = x === DOCK_START.x && y === DOCK_START.y;
                      const isGoal = x === DOCK_GOAL.x && y === DOCK_GOAL.y;
                      const isMeteor = meteorSet.has(`${x},${y}`);

                      return (
                        <div
                          key={`${x}-${y}`}
                          style={{
                            width: 54,
                            height: 48,
                            borderRadius: 6,
                            position: 'relative',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isShuttle
                              ? 'rgba(34, 211, 238, 0.24)'
                              : isGoal
                                ? 'rgba(34, 197, 94, 0.16)'
                                : isMeteor
                                  ? 'rgba(245, 158, 11, 0.18)'
                                  : 'rgba(10, 26, 32, 0.72)',
                            border: isShuttle
                              ? '2px solid #22d3ee'
                              : isGoal
                                ? '1.5px solid #4ade80'
                                : isMeteor
                                  ? '1.5px solid #f59e0b'
                                  : '1px solid #163c46',
                            boxShadow: isShuttle ? '0 0 14px rgba(34,211,238,0.55)' : 'none',
                          }}
                        >
                          {isStart && !isShuttle && (
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: '#64748b' }}>
                              START
                            </span>
                          )}
                          {isGoal && !isShuttle && (
                            <div style={{ textAlign: 'center', lineHeight: 1.1 }}>
                              <div style={{ fontSize: 15, color: '#4ade80' }}>◎</div>
                              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8.5, color: '#86efac' }}>
                                DOCK
                              </span>
                            </div>
                          )}
                          {isMeteor && (
                            <svg viewBox="0 0 36 36" width="30" height="30">
                              <polygon
                                points="11,5 25,7 31,17 24,29 12,30 5,20"
                                fill="#d97706"
                                stroke="#fde68a"
                                strokeWidth="1.6"
                              />
                              <circle cx="15" cy="15" r="2.6" fill="#92400e" />
                              <circle cx="22" cy="21" r="2" fill="#92400e" />
                            </svg>
                          )}
                          {isShuttle && (
                            <svg viewBox="0 0 40 40" width="34" height="34" style={{ filter: 'drop-shadow(0 0 6px #22d3ee)' }}>
                              <polygon points="20,5 32,29 20,24 8,29" fill="#22d3ee" stroke="#e0f2fe" strokeWidth="1.8" />
                              <circle cx="20" cy="17" r="3.2" fill="#083344" />
                            </svg>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Collision alert / Info */}
              <div
                style={{
                  minHeight: 26,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11.5,
                  color: dockHit ? '#fca5a5' : state.sys2Solved ? '#4ade80' : '#94a3b8',
                  background: dockHit ? 'rgba(220, 38, 38, 0.2)' : 'transparent',
                  borderRadius: 6,
                  padding: '3px 8px',
                }}
              >
                {dockHit
                  ? state.lastCollisionKind === 'meteor'
                    ? t('☄️ METEOROID GETROFFEN! Shuttle zurück auf A6.', '☄️ HIT METEOROID! Shuttle reset to A6.')
                    : state.lastCollisionKind === 'mine'
                      ? t('💥 LASERMINE GETROFFEN (Brücken-Warnung)! Zurück auf A6.', '💥 HIT LASER MINE (Bridge hazard)! Reset to A6.')
                      : t('⏱️ TREIBSTOFF LEER! Shuttle zurück auf A6.', '⏱️ DOCKING FUEL DEPLETED! Shuttle reset to A6.')
                  : state.sys2Solved
                    ? t('✓ SHUTTLE ERFOLGREICH AN F1 ANGEDOCKT!', '✓ SHUTTLE SUCCESSFULLY DOCKED AT F1!')
                    : t('S2 steuert NORD/SÜD · S1 steuert WEST/OST & sieht Laserminen!', 'P2 pilots NORTH/SOUTH · P1 pilots WEST/EAST & sees Laser Mines!')}
              </div>

              {/* Vertical Thrusters ONLY */}
              <div style={{ marginTop: 'auto', display: 'grid', gridTemplateColumns: '1fr 1fr 94px', gap: 10 }}>
                <button
                  type="button"
                  className="orb-btn"
                  style={{ height: 46, fontSize: 15 }}
                  disabled={state.sys2Solved || state.shuttlePos.y <= 0}
                  onClick={() => dispatch({ type: 'MOVE_SHUTTLE', dx: 0, dy: -1, by: 'p2' })}
                >
                  ▲ {t('NORD', 'NORTH')}
                </button>
                <button
                  type="button"
                  className="orb-btn"
                  style={{ height: 46, fontSize: 15 }}
                  disabled={state.sys2Solved || state.shuttlePos.y >= 5}
                  onClick={() => dispatch({ type: 'MOVE_SHUTTLE', dx: 0, dy: 1, by: 'p2' })}
                >
                  {t('SÜD', 'SOUTH')} ▼
                </button>
                <button
                  type="button"
                  className="orb-btn orb-amber"
                  style={{ height: 46, fontSize: 12 }}
                  disabled={state.sys2Solved}
                  onClick={() => dispatch({ type: 'RESET_SHUTTLE', by: 'p2' })}
                >
                  <RotateCcw size={14} /> A6
                </button>
              </div>
            </div>
          </section>
        </>
      )}

      {/* ===================================================================
          WALL 1: SYSTEM 3 (POWER BUS DECK B) + SYSTEM 5 (BINARY) + SYSTEM 6
         =================================================================== */}
      {view === 1 && (
        <>
          {/* SYSTEM 3: CROSS-BULKHEAD POWER-PIPE ROUTING (P2 DECK B) */}
          <section className="abyss-panel" style={{ left: 54, top: 62, width: 416, height: 636 }}>
            <div className="abyss-title-bar">
              <span>{t('SYS 3 · ENERGIE-BUS · DECK B', 'SYS 3 · POWER BUS · DECK B')}</span>
              <span className={`mini-led ${state.sys3Solved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div style={{ flex: 1, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                style={{
                  background: '#071519',
                  border: '1px solid #134e4a',
                  borderRadius: 6,
                  padding: '8px 10px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  color: '#cbd5e1',
                  lineHeight: 1.45,
                }}
              >
                <Zap size={13} color="#22d3ee" style={{ verticalAlign: '-2px', marginRight: 5 }} />
                {t(
                  'Klicke Rohre zum Drehen (+90°). Verbinde Schott-Ports 0 & 2 mit LEBENSERHALTUNG (oben) & FUNK (unten)!',
                  'Click conduits to rotate (+90°). Route Bulkhead Ports 0 & 2 to LIFE SUPPORT (top) & COMMS (bottom)!'
                )}
              </div>

              {/* 3x2 Interactive Pipe Matrix with Bulkhead Intakes & Subsystem Outputs */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'radial-gradient(circle at 50% 50%, #07191e 0%, #040d10 100%)',
                  border: `1.5px solid ${state.sys3Solved ? '#22c55e' : '#0f766e'}`,
                  borderRadius: 10,
                  padding: '12px 10px',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[0, 1, 2].map((r) => {
                    const portLit = powerEval.bulkheadPowered[r];
                    const isRequiredPort = r === 0 || r === 2;
                    const outLit = r === 0 ? powerEval.lifeSupportPowered : r === 2 ? powerEval.commsPowered : false;
                    return (
                      <div key={r} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {/* Left Bulkhead Intake from Deck A */}
                        <div
                          style={{
                            width: 64,
                            height: 54,
                            borderRadius: 6,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontFamily: 'var(--font-mono)',
                            fontSize: 9.5,
                            background: portLit ? 'rgba(34, 211, 238, 0.22)' : 'rgba(15, 23, 42, 0.65)',
                            border: `1.5px solid ${portLit ? '#22d3ee' : isRequiredPort ? '#f59e0b' : '#334155'}`,
                            color: portLit ? '#67e8f9' : isRequiredPort ? '#fde68a' : '#64748b',
                            boxShadow: portLit ? '0 0 12px rgba(34,211,238,0.4)' : 'none',
                          }}
                        >
                          <strong>PORT {r}</strong>
                          <span>{portLit ? '⚡ IN' : 'WAIT'}</span>
                        </div>

                        {/* 2 Pipe Tiles in this row */}
                        {[0, 1].map((c) => {
                          const idx = r * 2 + c;
                          const lit = powerEval.p2Powered[idx];
                          return (
                            <button
                              key={idx}
                              type="button"
                              className={`orb-pipe-btn ${lit ? 'is-lit' : ''}`}
                              disabled={state.sys3Solved}
                              title={t('Klicken zum Drehen (+90°)', 'Click to rotate (+90°)')}
                              onClick={() => dispatch({ type: 'ROTATE_PIPE', deck: 'p2', index: idx, by: 'p2' })}
                            >
                              <PipeTileSvg kind={P2_PIPE_KINDS[idx]} rot={state.p2Pipes[idx]} powered={lit} />
                            </button>
                          );
                        })}

                        {/* Right Output Receiver */}
                        <div
                          style={{
                            width: 74,
                            height: 54,
                            borderRadius: 6,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontFamily: 'var(--font-mono)',
                            fontSize: 9,
                            textAlign: 'center',
                            background:
                              r === 1
                                ? 'transparent'
                                : outLit
                                  ? 'rgba(34, 197, 94, 0.24)'
                                  : 'rgba(15, 23, 42, 0.65)',
                            border:
                              r === 1
                                ? '1px dashed rgba(51,65,85,0.35)'
                                : `1.5px solid ${outLit ? '#4ade80' : '#f59e0b'}`,
                            color: r === 1 ? '#475569' : outLit ? '#86efac' : '#fde68a',
                            boxShadow: outLit ? '0 0 12px rgba(34,197,94,0.4)' : 'none',
                          }}
                        >
                          {r === 0 ? (
                            <>
                              <strong>{t('LEBENS-', 'LIFE')}</strong>
                              <span>{t('ERHALT.', 'SUPPORT')}</span>
                            </>
                          ) : r === 2 ? (
                            <>
                              <strong>{t('FUNK', 'COMMS')}</strong>
                              <span>{outLit ? 'ON ✓' : 'OFF'}</span>
                            </>
                          ) : (
                            <span>—</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Live Cross-Deck Circuit Telemetry */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                <div
                  style={{
                    padding: '7px 9px',
                    borderRadius: 6,
                    background: powerEval.bulkheadPowered[0] ? 'rgba(34,211,238,0.16)' : '#071317',
                    border: `1px solid ${powerEval.bulkheadPowered[0] ? '#22d3ee' : '#1e3a44'}`,
                    color: powerEval.bulkheadPowered[0] ? '#67e8f9' : '#64748b',
                    textAlign: 'center',
                  }}
                >
                  PORT 0 (S1): {powerEval.bulkheadPowered[0] ? 'LIVE ⚡' : 'WAIT'}
                </div>
                <div
                  style={{
                    padding: '7px 9px',
                    borderRadius: 6,
                    background: powerEval.bulkheadPowered[2] ? 'rgba(34,211,238,0.16)' : '#071317',
                    border: `1px solid ${powerEval.bulkheadPowered[2] ? '#22d3ee' : '#1e3a44'}`,
                    color: powerEval.bulkheadPowered[2] ? '#67e8f9' : '#64748b',
                    textAlign: 'center',
                  }}
                >
                  PORT 2 (S1): {powerEval.bulkheadPowered[2] ? 'LIVE ⚡' : 'WAIT'}
                </div>
                <div
                  style={{
                    padding: '7px 9px',
                    borderRadius: 6,
                    background: powerEval.lifeSupportPowered ? 'rgba(34,197,94,0.18)' : '#071317',
                    border: `1px solid ${powerEval.lifeSupportPowered ? '#4ade80' : '#1e3a44'}`,
                    color: powerEval.lifeSupportPowered ? '#4ade80' : '#64748b',
                    textAlign: 'center',
                  }}
                >
                  {t('LEBENSERH.', 'LIFE SUP.')}: {powerEval.lifeSupportPowered ? 'OK ✓' : '—'}
                </div>
                <div
                  style={{
                    padding: '7px 9px',
                    borderRadius: 6,
                    background: powerEval.commsPowered ? 'rgba(34,197,94,0.18)' : '#071317',
                    border: `1px solid ${powerEval.commsPowered ? '#4ade80' : '#1e3a44'}`,
                    color: powerEval.commsPowered ? '#4ade80' : '#64748b',
                    textAlign: 'center',
                  }}
                >
                  {t('FUNK', 'COMMS')}: {powerEval.commsPowered ? 'OK ✓' : '—'}
                </div>
              </div>
            </div>
          </section>

          {/* SYSTEM 5: SPLIT 6-BIT BINARY HANDSHAKE (P2 LOW BITS: 4, 2, 1) */}
          <section className="abyss-panel" style={{ left: 484, top: 62, width: 742, height: 248 }}>
            <div className="abyss-title-bar">
              <span>{t('SYS 5 · BINÄR-HANDSHAKE (UNTERE 3 BITS · SOLARDECK)', 'SYS 5 · BINARY HANDSHAKE (LOW 3 BITS · SOLAR DECK)')}</span>
              <span className={`mini-led ${state.sys5Solved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div style={{ flex: 1, padding: '12px 16px', display: 'grid', gridTemplateColumns: '1fr 228px', gap: 14 }}>
              {/* 6-Bit Strip */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                  <span style={{ color: '#94a3b8' }}>
                    {t('BRÜCKE BITS (32 · 16 · 8 · LIVE)', 'BRIDGE BITS (32 · 16 · 8 · LIVE)')}
                  </span>
                  <span style={{ color: '#5eead4' }}>
                    {t('DEINE BITS (4 · 2 · 1) · SUMME:', 'YOUR BITS (4 · 2 · 1) · SUM:')}{' '}
                    <strong style={{ color: '#22d3ee' }}>{lowVal}</strong>
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr) 12px repeat(3, 1fr)', gap: 7, alignItems: 'center' }}>
                  {[0, 1, 2].map((i) => {
                    const on = state.binaryBits[i];
                    return (
                      <div
                        key={i}
                        style={{
                          height: 92,
                          borderRadius: 6,
                          border: `1.5px dashed ${on ? '#fbbf24' : '#263844'}`,
                          background: on ? 'rgba(245, 158, 11, 0.14)' : 'rgba(6, 15, 19, 0.7)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 4,
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        <span style={{ fontSize: 10.5, color: '#94a3b8' }}>BIT {BINARY_WEIGHTS[i]}</span>
                        <strong style={{ fontSize: 28, color: on ? '#fde047' : '#334155' }}>{on ? '1' : '0'}</strong>
                        <small style={{ fontSize: 9, color: '#64748b' }}>S1</small>
                      </div>
                    );
                  })}

                  <div style={{ textAlign: 'center', color: '#2dd4bf', fontWeight: 700, fontSize: 18 }}>|</div>

                  {[3, 4, 5].map((i) => {
                    const on = state.binaryBits[i];
                    return (
                      <button
                        key={i}
                        type="button"
                        className={`orb-btn ${on ? 'is-active' : ''}`}
                        disabled={state.sys5Solved}
                        style={{
                          height: 92,
                          flexDirection: 'column',
                          gap: 4,
                          borderColor: on ? '#22d3ee' : '#1e424c',
                          background: on ? 'rgba(13, 148, 136, 0.45)' : '#071519',
                        }}
                        onClick={() => dispatch({ type: 'TOGGLE_BINARY_BIT', index: i as 3 | 4 | 5, by: 'p2' })}
                      >
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#99f6e4' }}>
                          BIT {BINARY_WEIGHTS[i]}
                        </span>
                        <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 30, color: on ? '#fff' : '#475569' }}>
                          {on ? '1' : '0'}
                        </strong>
                        <small style={{ fontSize: 9.5, color: on ? '#5eead4' : '#64748b' }}>
                          {on ? 'ON' : 'OFF'}
                        </small>
                      </button>
                    );
                  })}
                </div>

                {/* Partner Clue Strip */}
                <div
                  style={{
                    background: 'rgba(245, 158, 11, 0.12)',
                    border: '1px solid rgba(251, 191, 36, 0.45)',
                    borderRadius: 6,
                    padding: '6px 10px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11.5,
                    color: '#fde68a',
                  }}
                >
                  {t(
                    '📡 REGEL FÜR S1 (BRÜCKE): Die oberen 3 Bits (32·16·8) müssen exakt 40 ergeben!',
                    '📡 RULE FOR P1 (BRIDGE): High 3 Bits (32·16·8) must equal 40!'
                  )}
                </div>
              </div>

              {/* Combined Decimal & Submit */}
              <div
                style={{
                  background: '#061216',
                  border: `1.5px solid ${state.sys5Solved ? '#22c55e' : binErr ? '#ef4444' : '#134e4a'}`,
                  borderRadius: 8,
                  padding: '10px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: '#94a3b8' }}>
                  {t('GESAMTWERT (6-BIT)', 'COMBINED VALUE (6-BIT)')}
                </span>
                <strong
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 44,
                    color: state.sys5Solved ? '#4ade80' : '#22d3ee',
                    lineHeight: 1,
                  }}
                >
                  {String(binaryVal).padStart(2, '0')}
                </strong>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: binErr ? '#f87171' : '#64748b' }}>
                  {binErr
                    ? t('FALSCHER HANDSHAKE!', 'HANDSHAKE REJECTED!')
                    : state.sys5Solved
                      ? t('HANDSHAKE OK ✓', 'HANDSHAKE OK ✓')
                      : t('S1 kennt deine Ziel-Summe', 'P1 knows your target sum')}
                </span>
                <button
                  type="button"
                  className={`orb-btn ${state.sys5Solved ? 'orb-green' : ''}`}
                  style={{ width: '100%', height: 38, fontSize: 13 }}
                  disabled={state.sys5Solved}
                  onClick={() => dispatch({ type: 'SUBMIT_BINARY', by: 'p2' })}
                >
                  {state.sys5Solved ? t('VERIFIZIERT ✓', 'VERIFIED ✓') : t('BESTÄTIGEN', 'CONFIRM')}
                </button>
              </div>
            </div>
          </section>

          {/* SYSTEM 6: SPLIT SPECTRAL OVERRIDE & DUAL ESCAPE POD LAUNCH */}
          <section className="abyss-panel" style={{ left: 484, top: 324, width: 742, height: 374 }}>
            <div className="abyss-title-bar">
              <span>{t('SYS 6 · SPEKTRAL-OVERRIDE & RETTUNGSKAPSEL', 'SYS 6 · SPECTRAL OVERRIDE & ESCAPE POD')}</span>
              <span className={`mini-led ${finaleUnlocked ? 'led-green' : fiveReady ? 'led-amber' : 'led-red'}`} />
            </div>

            <div style={{ flex: 1, padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {/* 5-System Prerequisite Bar */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
                {[
                  { ok: state.sys1Solved, lbl: t('S1 OSZILL.', 'S1 OSCIL.') },
                  { ok: state.sys2Solved, lbl: t('S2 ANDOCK.', 'S2 DOCK') },
                  { ok: state.sys3Solved, lbl: t('S3 BUS', 'S3 POWER') },
                  { ok: state.sys4Solved, lbl: t('S4 O₂', 'S4 OXYGEN') },
                  { ok: state.sys5Solved, lbl: t('S5 BINÄR', 'S5 BINARY') },
                ].map((item) => (
                  <div
                    key={item.lbl}
                    style={{
                      padding: '4px 6px',
                      borderRadius: 5,
                      textAlign: 'center',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10.5,
                      fontWeight: 700,
                      background: item.ok ? 'rgba(34, 197, 94, 0.16)' : '#071317',
                      border: `1px solid ${item.ok ? '#22c55e' : '#1e3a44'}`,
                      color: item.ok ? '#4ade80' : '#64748b',
                    }}
                  >
                    {item.lbl} {item.ok ? '✓' : '·'}
                  </div>
                ))}
              </div>

              {/* Main 2-Column Body */}
              <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 226px', gap: 12 }}>
                <div
                  style={{
                    background: '#061216',
                    border: `1.5px solid ${state.p2OverrideSolved ? '#22c55e' : keyErr ? '#ef4444' : '#134e4a'}`,
                    borderRadius: 8,
                    padding: '9px 11px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 6,
                  }}
                >
                  {/* Top row: Partner Cipher Clue + My 3-Letter Input Slots */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <div
                      style={{
                        background: 'rgba(245, 158, 11, 0.12)',
                        border: '1px solid rgba(251, 191, 36, 0.45)',
                        borderRadius: 6,
                        padding: '5px 10px',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      <div style={{ fontSize: 9.5, color: '#fde68a' }}>
                        {t('CODE FÜR S1 (CAESAR −3):', 'CIPHER FOR P1 (CAESAR −3):')}
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 800, color: '#fbbf24', letterSpacing: '0.28em' }}>
                        {fiveReady ? P1_OVERRIDE_CIPHER_ON_P2 : '• • •'}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, color: '#5eead4' }}>
                        {t('RECHTER STARTKEY (S2)', 'RIGHT LAUNCH KEY (P2)')}
                      </span>
                      <div style={{ display: 'flex', gap: 5 }}>
                        {[0, 1, 2].map((idx) => {
                          const ch = state.p2OverrideSolved
                            ? 'ION'[idx]
                            : state.p2OverrideInput[idx] ?? '';
                          return (
                            <div
                              key={idx}
                              style={{
                                width: 34,
                                height: 34,
                                borderRadius: 5,
                                background: state.p2OverrideSolved ? 'rgba(34,197,94,0.2)' : '#0a1d24',
                                border: `1.5px solid ${state.p2OverrideSolved ? '#4ade80' : keyErr ? '#ef4444' : '#2dd4bf'}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontFamily: 'var(--font-mono)',
                                fontSize: 19,
                                fontWeight: 800,
                                color: state.p2OverrideSolved ? '#4ade80' : '#f0fdfa',
                              }}
                            >
                              {ch || '·'}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Status Note */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 10 }}>
                    <span style={{ color: !fiveReady ? '#94a3b8' : keyErr ? '#f87171' : '#99f6e4' }}>
                      {!fiveReady
                        ? t('Erst alle 5 Systeme lösen (S1–S5)!', 'Solve all 5 systems (S1–S5) first!')
                        : state.p2OverrideSolved
                          ? t('Rechter Key ION akzeptiert ✓', 'Right Key ION accepted ✓')
                          : keyErr
                            ? t('Falscher Code! Tipp: Caesar −3 von S1.', 'Invalid key! Hint: Caesar −3 from P1.')
                            : t('Dekodiere S1-Code mit Caesar −3 (Wand 3 Tabelle)', 'Decode P1 cipher with Caesar −3 (Wall 3 table)')}
                    </span>
                    <span style={{ color: state.p1OverrideSolved ? '#4ade80' : '#64748b' }}>
                      {t('S1 KEY:', 'P1 KEY:')} {state.p1OverrideSolved ? 'OK ✓' : 'WAIT'}
                    </span>
                  </div>

                  {/* Compact A-Z Keyboard */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {keyRows.map((row, rIdx) => (
                      <div key={rIdx} style={{ display: 'flex', justifyContent: 'center', gap: 4 }}>
                        {row.map((letter) => (
                          <button
                            key={letter}
                            type="button"
                            className="orb-btn"
                            disabled={!fiveReady || state.p2OverrideSolved || state.p2OverrideInput.length >= 3}
                            style={{ width: 38, height: 30, fontSize: 13, borderRadius: 4 }}
                            onClick={() => dispatch({ type: 'PRESS_OVERRIDE_CHAR', role: 'p2', char: letter })}
                          >
                            {letter}
                          </button>
                        ))}
                        {rIdx === 2 && (
                          <>
                            <button
                              type="button"
                              className="orb-btn orb-amber"
                              disabled={!fiveReady || state.p2OverrideSolved || state.p2OverrideInput.length === 0}
                              style={{ width: 42, height: 30, fontSize: 12, borderRadius: 4 }}
                              onClick={() => dispatch({ type: 'BACKSPACE_OVERRIDE', role: 'p2' })}
                              aria-label="Backspace"
                            >
                              <Delete size={14} />
                            </button>
                            <button
                              type="button"
                              className="orb-btn orb-green"
                              disabled={!fiveReady || state.p2OverrideSolved || state.p2OverrideInput.length < 3}
                              style={{ width: 58, height: 30, fontSize: 12, borderRadius: 4 }}
                              onClick={() => dispatch({ type: 'SUBMIT_OVERRIDE', role: 'p2' })}
                            >
                              OK
                            </button>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sync Finale Escape Pod Button */}
                <SyncFinaleButton
                  role="p2"
                  isSolo={isSolo}
                  unlocked={finaleUnlocked}
                  solvedCount={solvedCount}
                  totalSystems={6}
                  title={t('RETTUNGSKAPSEL', 'ESCAPE POD')}
                  btnLine1={t('KAPSEL', 'LAUNCH')}
                  btnLine2={t('STARTEN', 'POD')}
                  finalPressedAt={state.finalPressedAt}
                  onPress={() => dispatch({ type: 'PRESS_ORBITAL_FINALE', role: 'p2', isSolo })}
                />
              </div>
            </div>
          </section>
        </>
      )}

      {/* ===================================================================
          WALL 2: SYSTEM 4 (OXYGEN CASCADE) + SOLAR DIAGNOSTICS & CAESAR -3
         =================================================================== */}
      {view === 2 && (
        <>
          {/* SYSTEM 4: 4-CHAMBER OXYGEN PRESSURE CASCADE (P2 VALVES) */}
          <section className="abyss-panel" style={{ left: 54, top: 62, width: 696, height: 636 }}>
            <div className="abyss-title-bar">
              <span>{t('SYS 4 · SAUERSTOFF-SCHLEUSEN (SOLAR-VENTILE)', 'SYS 4 · OXYGEN CASCADE (SOLAR VALVES)')}</span>
              <span className={`mini-led ${state.sys4Solved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div style={{ flex: 1, padding: '12px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: '#071519',
                  border: '1px solid #134e4a',
                  borderRadius: 8,
                  padding: '8px 14px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                }}
              >
                <span style={{ color: '#99f6e4' }}>
                  {t('ZIEL: ALLE 4 KAMMERN EXAKT 50 kPa', 'TARGET: ALL 4 CHAMBERS EXACTLY 50 kPa')}
                </span>
                <span
                  style={{
                    color: chamberSum === 200 ? '#4ade80' : '#fbbf24',
                    fontWeight: 700,
                  }}
                >
                  {t('GESAMT:', 'TOTAL:')} {chamberSum} / 200 kPa
                </span>
              </div>

              <TaskTimerBar
                startedAt={state.sys4TimerStartedAt}
                durationSec={35}
                isSolo={isSolo}
                solved={state.sys4Solved}
                timedOutAt={state.sys4TimedOutAt}
                onTimeout={handleSys4Timeout}
              />

              {/* 4 Pressurized Chambers SVG Display */}
              <div
                style={{
                  flex: 1,
                  minHeight: 0,
                  background: 'radial-gradient(circle at 50% 45%, #071c22 0%, #040d10 100%)',
                  border: `2px solid ${state.sys4Solved ? '#22c55e' : '#0f766e'}`,
                  borderRadius: 10,
                  padding: '8px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg viewBox="0 0 640 310" width="100%" height="100%" style={{ maxHeight: 300 }}>
                  {[
                    { x1: 142, x2: 196, lbl: 'S1', owner: 'p1' },
                    { x1: 296, x2: 350, lbl: 'S2', owner: 'p2' },
                    { x1: 450, x2: 504, lbl: 'S1', owner: 'p1' },
                  ].map((conn, idx) => (
                    <g key={idx}>
                      <line
                        x1={conn.x1}
                        y1={155}
                        x2={conn.x2}
                        y2={155}
                        stroke={conn.owner === 'p2' ? '#14b8a6' : '#f59e0b'}
                        strokeWidth="8"
                      />
                      <circle
                        cx={(conn.x1 + conn.x2) / 2}
                        cy={155}
                        r="14"
                        fill="#061418"
                        stroke={conn.owner === 'p2' ? '#2dd4bf' : '#fbbf24'}
                        strokeWidth="2"
                      />
                      <text
                        x={(conn.x1 + conn.x2) / 2}
                        y={159}
                        textAnchor="middle"
                        fill={conn.owner === 'p2' ? '#5eead4' : '#fde68a'}
                        fontSize="10"
                        fontFamily="monospace"
                        fontWeight="bold"
                      >
                        {conn.lbl}
                      </text>
                    </g>
                  ))}

                  <line
                    x1={24}
                    y1={155}
                    x2={616}
                    y2={155}
                    stroke="#4ade80"
                    strokeWidth="1.5"
                    strokeDasharray="6 4"
                    opacity="0.7"
                  />
                  <text x={616} y={147} textAnchor="end" fill="#4ade80" fontSize="11" fontFamily="monospace">
                    50 kPa TARGET
                  </text>

                  {state.chambers.map((kpa, idx) => {
                    const cx = 42 + idx * 154;
                    const tankH = 200;
                    const tankTop = 55;
                    const fillH = (kpa / 100) * tankH;
                    const isExact = kpa === 50;

                    return (
                      <g key={idx}>
                        <rect
                          x={cx}
                          y={tankTop}
                          width={100}
                          height={tankH}
                          rx={14}
                          fill="#041014"
                          stroke={isExact ? '#4ade80' : '#1e5361'}
                          strokeWidth={isExact ? '2.5' : '2'}
                        />
                        <rect
                          x={cx + 5}
                          y={tankTop + tankH - fillH + 2}
                          width={90}
                          height={Math.max(0, fillH - 4)}
                          rx={10}
                          fill={isExact ? 'rgba(34, 197, 94, 0.58)' : 'rgba(34, 211, 238, 0.5)'}
                        />
                        <text
                          x={cx + 50}
                          y={36}
                          textAnchor="middle"
                          fill="#99f6e4"
                          fontSize="14"
                          fontFamily="monospace"
                          fontWeight="bold"
                        >
                          C{idx + 1}
                        </text>
                        <text
                          x={cx + 50}
                          y={284}
                          textAnchor="middle"
                          fill={isExact ? '#4ade80' : '#f8fafc'}
                          fontSize="20"
                          fontFamily="monospace"
                          fontWeight="bold"
                        >
                          {kpa} kPa
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* P2 Valve Controls */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <button
                  type="button"
                  className="orb-btn"
                  style={{ height: 54, fontSize: 13.5 }}
                  disabled={state.sys4Solved}
                  onClick={() => dispatch({ type: 'OXY_EQUALIZE', pair: '23', by: 'p2' })}
                >
                  {t('AUSGLEICH C2 ↔ C3', 'EQUALIZE C2 ↔ C3')}
                </button>
                <button
                  type="button"
                  className="orb-btn orb-amber"
                  style={{ height: 54, fontSize: 13.5 }}
                  disabled={state.sys4Solved || state.chambers[3] >= 100}
                  onClick={() => dispatch({ type: 'OXY_PUMP', chamber: 3, by: 'p2' })}
                >
                  {t('PUMPE C4 (+20)', 'PUMP C4 (+20)')}
                </button>
                <button
                  type="button"
                  className="orb-btn"
                  style={{ height: 54, fontSize: 13 }}
                  disabled={state.sys4Solved}
                  onClick={() => dispatch({ type: 'OXY_RESET', by: 'p2' })}
                >
                  <RotateCcw size={15} /> {t('RESET [80·20·20·0]', 'RESET [80·20·20·0]')}
                </button>
              </div>

              <div
                style={{
                  textAlign: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11.5,
                  color: state.sys4Solved ? '#4ade80' : '#94a3b8',
                }}
              >
                {state.sys4Solved
                  ? t('✓ ALLE 4 SCHLEUSEN AUF 50 kPa STABILISIERT!', '✓ ALL 4 CHAMBERS STABILIZED AT 50 kPa!')
                  : t('Brücke (S1) bedient: Ausgleich C1↔C2 · Ausgleich C3↔C4 · Pumpe C1 (+20)', 'Bridge (P1) operates: Equalize C1↔C2 · Equalize C3↔C4 · Pump C1 (+20)')}
              </div>
            </div>
          </section>

          {/* SOLAR DECK DIAGNOSTICS & CAESAR -3 REFERENCE TABLE */}
          <section className="abyss-panel" style={{ left: 764, top: 62, width: 462, height: 636 }}>
            <div className="abyss-title-bar">
              <span>{t('ORBITAL-4 · SOLAR-DIAGNOSE & CAESAR −3', 'ORBITAL-4 · SOLAR DIAGNOSTICS & CAESAR −3')}</span>
              <span className="mini-led led-green" />
            </div>

            <div style={{ flex: 1, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Space Station Schematic SVG */}
              <div
                style={{
                  background: 'radial-gradient(circle at 50% 50%, #071b20 0%, #030a0d 100%)',
                  border: '1.5px solid #134e4a',
                  borderRadius: 10,
                  padding: 10,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    color: '#5eead4',
                    marginBottom: 6,
                  }}
                >
                  <span>
                    <Sparkles size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                    SOLAR DECK TELEMETRY
                  </span>
                  <strong>{solvedCount} / 6 ONLINE</strong>
                </div>
                <svg viewBox="0 0 400 185" width="100%" height="180" style={{ display: 'block' }}>
                  <rect x="14" y="46" width="84" height="36" rx="4" fill="#092129" stroke={state.sys3Solved ? '#4ade80' : '#0f766e'} strokeWidth="2" />
                  <rect x="14" y="102" width="84" height="36" rx="4" fill="#092129" stroke={state.sys3Solved ? '#4ade80' : '#0f766e'} strokeWidth="2" />
                  <rect x="302" y="46" width="84" height="36" rx="4" fill="#092129" stroke={state.sys1Solved ? '#4ade80' : '#0f766e'} strokeWidth="2" />
                  <rect x="302" y="102" width="84" height="36" rx="4" fill="#092129" stroke={state.sys5Solved ? '#4ade80' : '#0f766e'} strokeWidth="2" />
                  <line x1="98" y1="92" x2="302" y2="92" stroke="#14b8a6" strokeWidth="6" />
                  <rect x="148" y="20" width="104" height="38" rx="8" fill="#0a232b" stroke={state.sys2Solved ? '#4ade80' : '#2dd4bf'} strokeWidth="2" />
                  <text x="200" y="43" textAnchor="middle" fill={state.sys2Solved ? '#4ade80' : '#99f6e4'} fontSize="11" fontFamily="monospace">
                    DOCKING (S2)
                  </text>
                  <circle cx="200" cy="92" r="30" fill="#071d24" stroke={finaleUnlocked ? '#4ade80' : '#22d3ee'} strokeWidth="2.5" />
                  <text x="200" y="96" textAnchor="middle" fill={finaleUnlocked ? '#4ade80' : '#e0f2fe'} fontSize="11" fontFamily="monospace" fontWeight="bold">
                    POD (S6)
                  </text>
                  <rect x="148" y="128" width="104" height="38" rx="8" fill="#0a232b" stroke={state.sys4Solved ? '#4ade80' : '#2dd4bf'} strokeWidth="2" />
                  <text x="200" y="151" textAnchor="middle" fill={state.sys4Solved ? '#4ade80' : '#99f6e4'} fontSize="11" fontFamily="monospace">
                    O₂ RING (S4)
                  </text>
                  <text x="56" y="68" textAnchor="middle" fill={state.sys3Solved ? '#4ade80' : '#94a3b8'} fontSize="10" fontFamily="monospace">
                    BUS (S3)
                  </text>
                  <text x="344" y="68" textAnchor="middle" fill={state.sys1Solved ? '#4ade80' : '#94a3b8'} fontSize="10" fontFamily="monospace">
                    OSC (S1)
                  </text>
                  <text x="344" y="124" textAnchor="middle" fill={state.sys5Solved ? '#4ade80' : '#94a3b8'} fontSize="10" fontFamily="monospace">
                    BIN (S5)
                  </text>
                </svg>
              </div>

              {/* Caesar -3 Reference Table for System 6 */}
              <div
                style={{
                  flex: 1,
                  background: '#061216',
                  border: '1.5px solid #134e4a',
                  borderRadius: 10,
                  padding: '12px 14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontFamily: 'var(--font-display)', fontSize: 13.5, color: '#fde68a', letterSpacing: '0.06em' }}>
                    {t('CAESAR −3 DEKODIER-TABELLE (SYS 6)', 'CAESAR −3 DECODER TABLE (SYS 6)')}
                  </strong>
                  <RotateCw size={14} color="#5eead4" />
                </div>

                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#94a3b8', lineHeight: 1.4 }}>
                  {t(
                    'Geheimtext (oben) um 3 Buchstaben zurückschieben → Klartext (unten):',
                    'Shift ciphertext letter (top) backward by 3 → plaintext letter (bottom):'
                  )}
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(13, 1fr)', gap: 3 }}>
                  {ALPHABET.slice(0, 13).map((ch, idx) => {
                    const plain = ALPHABET[(idx - 3 + 26) % 26];
                    return (
                      <div
                        key={ch}
                        style={{
                          background: '#0a1c22',
                          border: '1px solid #1a3f4a',
                          borderRadius: 4,
                          padding: '4px 0',
                          textAlign: 'center',
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        <div style={{ fontSize: 11, color: '#fbbf24', fontWeight: 700 }}>{ch}</div>
                        <div style={{ fontSize: 9, color: '#475569' }}>↓</div>
                        <div style={{ fontSize: 11, color: '#5eead4', fontWeight: 700 }}>{plain}</div>
                      </div>
                    );
                  })}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(13, 1fr)', gap: 3 }}>
                  {ALPHABET.slice(13, 26).map((ch, idx) => {
                    const plain = ALPHABET[(idx + 13 - 3 + 26) % 26];
                    return (
                      <div
                        key={ch}
                        style={{
                          background: '#0a1c22',
                          border: '1px solid #1a3f4a',
                          borderRadius: 4,
                          padding: '4px 0',
                          textAlign: 'center',
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        <div style={{ fontSize: 11, color: '#fbbf24', fontWeight: 700 }}>{ch}</div>
                        <div style={{ fontSize: 9, color: '#475569' }}>↓</div>
                        <div style={{ fontSize: 11, color: '#5eead4', fontWeight: 700 }}>{plain}</div>
                      </div>
                    );
                  })}
                </div>

                <div
                  style={{
                    marginTop: 'auto',
                    background: 'rgba(20, 184, 166, 0.1)',
                    border: '1px solid rgba(45, 212, 191, 0.3)',
                    borderRadius: 6,
                    padding: '7px 10px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    color: '#99f6e4',
                  }}
                >
                  {t(
                    'Beispiel: D → A · E → B · F → C. Beide Startcodes werden auf Wand 2 eingegeben.',
                    'Example: D → A · E → B · F → C. Both launch keys are entered on Wall 2.'
                  )}
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
