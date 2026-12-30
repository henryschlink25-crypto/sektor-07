import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Delete,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { bunkerAudio } from '../game/audio';
import { TaskTimerBar } from '../components/TaskTimerBar';
import {
  HYDROPHONE_MORSE,
  LOGIC_SW_LABELS,
  MORSE_TABLE,
  TRIM_WEIGHTS,
} from './constants';
import { allSevenSystemsSolved, evaluateLogicGates, getManometerReadings, getTrimTotals } from './engine';
import { PigpenReferenceKey } from './PigpenGlyphs';
import { SurfaceButton } from './SurfaceButton';
import { AbyssAction, AbyssState, AbyssView } from './types';
import { useLang } from '../i18n/lang';

interface Player2AbyssProps {
  state: AbyssState;
  isSolo: boolean;
  dispatch: (action: AbyssAction) => void;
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

export const Player2Abyss: React.FC<Player2AbyssProps> = ({ state, isSolo, dispatch }) => {
  const { lang, t } = useLang();
  const [view, setView] = useState<AbyssView>(1); // Start on Center Engine Room!
  const [isValveErr, setIsValveErr] = useState(false);
  const [isReactorErr, setIsReactorErr] = useState(false);
  const [isKielErr, setIsKielErr] = useState(false);
  const [isTrimErr, setIsTrimErr] = useState(false);

  // Live Morse Hydrophone Playback State
  const [playingMorseIdx, setPlayingMorseIdx] = useState<number | null>(null);
  const [morseLampLit, setMorseLampLit] = useState(false);
  const [morseSlow, setMorseSlow] = useState(true);
  const morseTimersRef = useRef<number[]>([]);

  const stopMorse = () => {
    morseTimersRef.current.forEach((id) => window.clearTimeout(id));
    morseTimersRef.current = [];
    setPlayingMorseIdx(null);
    setMorseLampLit(false);
  };

  useEffect(() => () => stopMorse(), []);

  const playMorseChar = (charIdx: number) => {
    stopMorse();
    const pattern = HYDROPHONE_MORSE[charIdx].pattern;
    const unit = morseSlow ? 220 : 130;
    setPlayingMorseIdx(charIdx);

    let offset = 40;
    for (let i = 0; i < pattern.length; i++) {
      const dur = pattern[i] === '-' ? unit * 3 : unit;
      const startId = window.setTimeout(() => {
        setMorseLampLit(true);
        bunkerAudio.playMorseTone(dur / 1000);
      }, offset);
      const endId = window.setTimeout(() => {
        setMorseLampLit(false);
      }, offset + dur);
      morseTimersRef.current.push(startId, endId);
      offset += dur + unit;
    }
    const doneId = window.setTimeout(() => {
      setPlayingMorseIdx(null);
      setMorseLampLit(false);
    }, offset + 120);
    morseTimersRef.current.push(doneId);
  };

  useEffect(() => {
    if (!state.valvesErrorAt) { setIsValveErr(false); return; }
    setIsValveErr(true);
    const id = window.setTimeout(() => setIsValveErr(false), 1600);
    return () => window.clearTimeout(id);
  }, [state.valvesErrorAt]);

  useEffect(() => {
    if (!state.reactorErrorAt) { setIsReactorErr(false); return; }
    setIsReactorErr(true);
    const id = window.setTimeout(() => setIsReactorErr(false), 1600);
    return () => window.clearTimeout(id);
  }, [state.reactorErrorAt]);

  useEffect(() => {
    if (!state.kielErrorAt) { setIsKielErr(false); return; }
    setIsKielErr(true);
    const id = window.setTimeout(() => setIsKielErr(false), 1600);
    return () => window.clearTimeout(id);
  }, [state.kielErrorAt]);

  useEffect(() => {
    if (!state.trimErrorAt) { setIsTrimErr(false); return; }
    setIsTrimErr(true);
    const id = window.setTimeout(() => setIsTrimErr(false), 1600);
    return () => window.clearTimeout(id);
  }, [state.trimErrorAt]);

  const readings = getManometerReadings(state.valves);
  const liveGates = evaluateLogicGates(state.logicSwitches);
  const trimTotals = getTrimTotals(state.trimSides);
  const sonarActive = state.p2ReactorSolved && state.p5PigpenSolved;
  const sevenReady = allSevenSystemsSolved(state);
  const keyRows = lang === 'en' ? QWERTY_ROWS : QWERTZ_ROWS;

  const views = [
    { id: 0 as AbyssView, label: t('1. VENTILE & RUDER', '1. VALVES & RUDDER'), badge: state.p1ValvesSolved && state.p6SonarSolved ? '✓' : '' },
    { id: 1 as AbyssView, label: t('2. REAKTOR & FUNK', '2. REACTOR & RADIO'), badge: state.p2ReactorSolved ? '✓' : '' },
    { id: 2 as AbyssView, label: t('3. WERKZEUG & TRIMM', '3. TOOLS & TRIM'), badge: state.p4CardanSolved && state.p7TrimSolved ? '✓' : '' },
  ];

  return (
    <div className="console-stage abyss-stage abyss-engine">
      <div className="abyss-radar-bg" />

      {/* 3-Wall Navigation Bar */}
      <div className="abyss-wall-nav">
        <button
          type="button"
          className="wall-arrow-btn"
          disabled={view === 0}
          onClick={() => setView((v) => Math.max(0, v - 1) as AbyssView)}
          aria-label={t('Wand links', 'Wall left')}
        >
          <ChevronLeft size={18} />
        </button>
        <div className="wall-tabs">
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
          onClick={() => setView((v) => Math.min(2, v + 1) as AbyssView)}
          aria-label={t('Wand rechts', 'Wall right')}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {view > 0 && (
        <button
          type="button"
          className="edge-turn-btn left"
          onClick={() => setView((v) => (v - 1) as AbyssView)}
          title={t('Nach links drehen', 'Turn left')}
        >
          <ChevronLeft size={26} />
        </button>
      )}
      {view < 2 && (
        <button
          type="button"
          className="edge-turn-btn right"
          onClick={() => setView((v) => (v + 1) as AbyssView)}
          title={t('Nach rechts drehen', 'Turn right')}
        >
          <ChevronRight size={26} />
        </button>
      )}

      {/* =========================================================
          WALL 0 (LEFT): 4 COUPLED PRESSURE VALVES + RUDDER & BUOY LIST
         ========================================================= */}
      {view === 0 && (
        <>
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 616, height: 616 }}>
            <div className="abyss-title-bar">
              <span>{t('DRUCKVENTILE V3–V4 & MANOMETER (SYSTEM 1)', 'PRESSURE VALVES V3–V4 & MANOMETERS (SYSTEM 1)')}</span>
              <span className={`mini-led ${state.p1ValvesSolved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div className={`valves-panel-body ${isValveErr ? 'shake-error' : ''}`} style={{ padding: '12px 16px', gap: 10 }}>
              <TaskTimerBar
                startedAt={state.valvesTimerStartedAt}
                durationSec={45}
                isSolo={isSolo}
                solved={state.p1ValvesSolved}
                timedOutAt={state.valvesTimedOutAt}
                onTimeout={() => {
                  bunkerAudio.playError();
                  dispatch({ type: 'TIMEOUT_VALVES' });
                }}
              />
              {/* 3 Live Manometers */}
              <div className="manometer-row">
                {[
                  { label: t('M1 (BUG)', 'M1 (BOW)'), val: readings.m1, formula: '2·V1 + V2' },
                  { label: t('M2 (MITTE)', 'M2 (MID)'), val: readings.m2, formula: 'V2 + 2·V3' },
                  { label: t('M3 (HECK)', 'M3 (STERN)'), val: readings.m3, formula: 'V1 + V3 + 2·V4' },
                ].map((m) => (
                  <div key={m.label} className="manometer-card">
                    <span className="mano-lbl">{m.label}</span>
                    <div className={`mano-dial ${state.p1ValvesSolved ? 'is-ok' : ''}`}>
                      <strong>{m.val}</strong>
                      <small>bar</small>
                    </div>
                    <code className="mano-formula">{m.formula}</code>
                  </div>
                ))}
              </div>

              {/* 50/50 Split: V1-V2 on Bridge (remote), V3-V4 active in Engine Room */}
              <div className="valves-grid">
                {([0, 1] as const).map((idx) => (
                  <div
                    key={idx}
                    className="valve-unit"
                    style={{ opacity: 0.72, borderStyle: 'dashed', justifyContent: 'center' }}
                  >
                    <strong>{t('VENTIL', 'VALVE')} V{idx + 1}</strong>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 11,
                        color: '#7dd3fc',
                        background: '#061018',
                        border: '1px solid #1e4b63',
                        borderRadius: 4,
                        padding: '4px 8px',
                        textAlign: 'center',
                      }}
                    >
                      {t('BRÜCKE (P1)', 'BRIDGE (P1)')}
                    </span>
                  </div>
                ))}
                {([2, 3] as const).map((idx) => {
                  const val = state.valves[idx];
                  return (
                    <div key={idx} className="valve-unit">
                      <strong>{t('VENTIL', 'VALVE')} V{idx + 1}</strong>
                      <div className="valve-wheel-row" style={{ justifyContent: 'center' }}>
                        <button
                          type="button"
                          className="mini-step-btn"
                          disabled={state.p1ValvesSolved || val <= 0}
                          onClick={() => dispatch({ type: 'STEP_VALVE', index: idx, delta: -1, by: 'p2' })}
                        >
                          −
                        </button>
                        <span className="valve-num">{val}</span>
                        <button
                          type="button"
                          className="mini-step-btn"
                          disabled={state.p1ValvesSolved || val >= 5}
                          onClick={() => dispatch({ type: 'STEP_VALVE', index: idx, delta: 1, by: 'p2' })}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="abyss-strip">
                {t(
                  'V1–V2 & Soll-Drücke liegen auf Brücke Links · Alle 4 Ventile verschieden (1–5)',
                  'V1–V2 & target pressures are on Bridge Left · All 4 valves distinct (1–5)'
                )}
              </div>

              <button
                type="button"
                className={`industrial-btn green-btn full-w ${state.p1ValvesSolved ? 'is-done' : ''}`}
                disabled={state.p1ValvesSolved}
                onClick={() => dispatch({ type: 'SUBMIT_VALVES', by: 'p2' })}
              >
                {state.p1ValvesSolved
                  ? t('HYDRAULIK STABIL ✓ · SPIND RECHTS OFFEN', 'HYDRAULICS STABLE ✓ · RIGHT LOCKER OPEN')
                  : t('DRUCK SPERREN', 'LOCK PRESSURE')}
              </button>
            </div>
          </section>

          {/* Rudder Control & Buoy Coordinates (Puzzle 6) */}
          <section className="abyss-panel" style={{ left: 692, top: 66, width: 534, height: 616 }}>
            <div className="abyss-title-bar">
              <span>{t('RUDER-STEUERUNG & BOJEN-KARTE (SYSTEM 6)', 'RUDDER CONTROLS & BUOY CHART (SYSTEM 6)')}</span>
              <span className="abyss-pill">
                {state.p6SonarSolved ? t('ZIEL E1 ✓', 'GOAL E1 ✓') : `${t('BOJEN', 'BUOYS')}: ${state.buoysCollected}/3`}
              </span>
            </div>

            <div className="rudder-body" style={{ padding: '12px 16px', gap: 10 }}>
              <TaskTimerBar
                startedAt={state.sonarTimerStartedAt}
                durationSec={55}
                isSolo={isSolo}
                solved={state.p6SonarSolved}
                timedOutAt={state.sonarTimedOutAt}
                onTimeout={() => {
                  bunkerAudio.playError();
                  dispatch({ type: 'TIMEOUT_SONAR' });
                }}
              />
              <div className="buoy-orders-card">
                <strong>{t('NOT-BOJEN-REIHENFOLGE (START: A5):', 'EMERGENCY BUOY ORDER (START: A5):')}</strong>
                <div className="buoy-steps">
                  <span className={state.buoysCollected >= 1 ? 'is-done' : ''}>{t('1. Boje B2', '1. Buoy B2')}</span>
                  <span className={state.buoysCollected >= 2 ? 'is-done' : ''}>{t('2. Boje E3', '2. Buoy E3')}</span>
                  <span className={state.buoysCollected >= 3 ? 'is-done' : ''}>{t('3. Boje C5', '3. Buoy C5')}</span>
                  <span className={state.p6SonarSolved ? 'is-done' : ''}>{t('4. Ziel E1', '4. Goal E1')}</span>
                </div>
                <small>{t('Unterwasser-Riffe sind nur auf dem Sonar der Brücke sichtbar!', 'Underwater reefs are only visible on the Bridge sonar!')}</small>
              </div>

              {!sonarActive ? (
                <div className="abyss-offline-box compact">
                  <strong>{t('RUDER GESPERRT', 'RUDDER LOCKED')}</strong>
                  <span>{t('Benötigt Reaktor (2) & Tiefen-Peilung (5)', 'Requires Reactor (2) & Depth Sounding (5)')}</span>
                </div>
              ) : (
                <div className="rudder-pad-wrap">
                  <button
                    type="button"
                    className="rudder-btn"
                    disabled={state.p6SonarSolved}
                    onClick={() => dispatch({ type: 'STEER_SUB', dx: 0, dy: -1, by: 'p2' })}
                  >
                    <ArrowUp size={24} /> N
                  </button>
                  <div className="rudder-mid-row">
                    <button
                      type="button"
                      className="rudder-btn"
                      disabled={state.p6SonarSolved}
                      onClick={() => dispatch({ type: 'STEER_SUB', dx: -1, dy: 0, by: 'p2' })}
                    >
                      <ArrowLeft size={24} /> W
                    </button>
                    <button
                      type="button"
                      className="rudder-reset-btn"
                      disabled={state.p6SonarSolved}
                      onClick={() => dispatch({ type: 'RESET_SUB', by: 'p2' })}
                      title={t('Zurück auf A5', 'Reset to A5')}
                    >
                      <RotateCcw size={18} />
                    </button>
                    <button
                      type="button"
                      className="rudder-btn"
                      disabled={state.p6SonarSolved}
                      onClick={() => dispatch({ type: 'STEER_SUB', dx: 1, dy: 0, by: 'p2' })}
                    >
                      <ArrowRight size={24} /> {t('O', 'E')}
                    </button>
                  </div>
                  <button
                    type="button"
                    className="rudder-btn"
                    disabled={state.p6SonarSolved}
                    onClick={() => dispatch({ type: 'STEER_SUB', dx: 0, dy: 1, by: 'p2' })}
                  >
                    <ArrowDown size={24} /> S
                  </button>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* =========================================================
          WALL 1 (CENTER): REACTOR SWITCHES + MORSE HYDROPHONE + FORMULA + FINALE
         ========================================================= */}
      {view === 1 && (
        <>
          {/* Logic Switches D-F & Live Gate Indicators (Puzzle 2 - 50/50 Split) */}
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 616, height: 296 }}>
            <div className="abyss-title-bar">
              <span>{t('REAKTOR-SCHALTPULT D–F (SYSTEM 2)', 'REACTOR SWITCHBOARD D–F (SYSTEM 2)')}</span>
              <div className="gate-leds-row">
                {['Q1', 'Q2', 'Q3', 'Q4'].map((lbl, idx) => {
                  const res = liveGates[idx];
                  return (
                    <span
                      key={lbl}
                      className={`ch-pill ${res ? 'is-locked' : 'is-fail'}`}
                    >
                      {lbl}: {res ? '1' : '0'}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className={`reactor-body ${isReactorErr ? 'shake-error' : ''}`} style={{ gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'stretch', gap: 12, flex: 1 }}>
                {/* Live Gate Indicators & Bridge A-C Info */}
                <div
                  style={{
                    width: 252,
                    flexShrink: 0,
                    background: '#07131d',
                    border: '1.5px solid #22546e',
                    borderRadius: 6,
                    padding: '8px 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 6,
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10,
                      color: '#7dd3fc',
                      textAlign: 'center',
                      letterSpacing: '0.06em',
                    }}
                  >
                    {t('LIVE-GATTER-ANZEIGE (Q1–Q4)', 'LIVE GATE INDICATORS (Q1–Q4)')}
                  </span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    {['Q1', 'Q2', 'Q3', 'Q4'].map((lbl, idx) => {
                      const on = liveGates[idx];
                      return (
                        <div
                          key={lbl}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '6px 9px',
                            borderRadius: 5,
                            background: on ? 'rgba(34, 197, 94, 0.14)' : 'rgba(239, 68, 68, 0.14)',
                            border: `1px solid ${on ? '#22c55e' : '#ef4444'}`,
                            fontFamily: 'var(--font-mono)',
                            fontSize: 12,
                            color: on ? '#4ade80' : '#fca5a5',
                          }}
                        >
                          <strong>{lbl}</strong>
                          <span>{on ? '● 1' : '○ 0'}</span>
                        </div>
                      );
                    })}
                  </div>
                  <small
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10,
                      color: '#94a3b8',
                      textAlign: 'center',
                      lineHeight: 1.3,
                    }}
                  >
                    {t('Schalter A–C & Schaltplan: Brücke Mitte', 'Switches A–C & Schematic: Bridge Center')}
                  </small>
                </div>

                {/* Engine Room Switches D, E, F */}
                <div
                  style={{
                    flex: 1,
                    background: '#07131d',
                    border: '1.5px solid #22546e',
                    borderRadius: 6,
                    padding: '8px 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10,
                      color: '#7dd3fc',
                      textAlign: 'center',
                      letterSpacing: '0.06em',
                    }}
                  >
                    {t('MASCHINENRAUM · SCHALTER D–F', 'ENGINE ROOM · SWITCHES D–F')}
                  </span>
                  <div className="switch-bank compact-bank" style={{ padding: '4px 0 0' }}>
                    {([3, 4, 5] as const).map((idx) => {
                      const lbl = LOGIC_SW_LABELS[idx];
                      const isOn = state.logicSwitches[idx];
                      return (
                        <div key={lbl} className="switch-unit" style={{ gap: 5 }}>
                          <span className={`switch-led ${isOn ? 'is-on' : ''}`} />
                          <button
                            type="button"
                            className={`toggle-switch sm-toggle ${isOn ? 'is-up' : 'is-down'}`}
                            disabled={state.p2ReactorSolved}
                            onClick={() => dispatch({ type: 'TOGGLE_LOGIC_SW', index: idx, by: 'p2' })}
                          >
                            <div className="toggle-housing">
                              <div className="toggle-bat" />
                            </div>
                          </button>
                          <span className="switch-label">{lbl}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <button
                type="button"
                className={`industrial-btn green-btn full-w ${state.p2ReactorSolved ? 'is-done' : ''}`}
                disabled={state.p2ReactorSolved}
                onClick={() => dispatch({ type: 'SUBMIT_REACTOR', by: 'p2' })}
              >
                {state.p2ReactorSolved
                  ? t('REAKTOR AKTIV ✓ · HYDROPHON & SONAR-STROM AN', 'REACTOR ACTIVE ✓ · HYDROPHONE & SONAR POWER ON')
                  : t('REAKTOR ZÜNDEN (Q1–Q4 PRÜFEN)', 'IGNITE REACTOR (CHECK Q1–Q4)')}
              </button>
            </div>
          </section>

          {/* Real Audio + Blink Morse Hydrophone (Puzzle 3) */}
          <section className="abyss-panel" style={{ left: 54, top: 382, width: 616, height: 300 }}>
            <div className="abyss-title-bar">
              <span>{t('🔊 HYDROPHON · MORSE-EMPFÄNGER (SYSTEM 3)', '🔊 HYDROPHONE · MORSE RECEIVER (SYSTEM 3)')}</span>
              <button
                type="button"
                className="zoom-mini-btn"
                onClick={() => setMorseSlow((s) => !s)}
              >
                {t('Tempo', 'Speed')}: {morseSlow ? t('Langsam', 'Slow') : t('Normal', 'Normal')}
              </button>
            </div>

            {!state.p2ReactorSolved ? (
              <div className="abyss-offline-box compact">
                <strong>{t('KEIN STROM', 'NO POWER')}</strong>
                <span>{t('Erst Reaktor-Schaltkreis (oben) zünden', 'Ignite the Reactor circuit (above) first')}</span>
              </div>
            ) : (
              <div className="hydrophone-body">
                <div className="morse-lamp-row">
                  <div className={`morse-lamp ${morseLampLit ? 'is-lit' : ''}`} />
                  <div className="morse-lamp-info">
                    <strong>
                      {playingMorseIdx !== null
                        ? t(`SENDE ZEICHEN ${playingMorseIdx + 1} / 4…`, `PLAYING SIGNAL ${playingMorseIdx + 1} / 4…`)
                        : t('EMPFANG BEREIT', 'READY TO RECEIVE')}
                    </strong>
                    <span>{t('Kurz = Punkt (•) · Lang = Strich (—) · Tabelle an Wand Rechts', 'Short = Dot (•) · Long = Dash (—) · Chart on Right Wall')}</span>
                  </div>
                </div>

                <div className="morse-btn-grid">
                  {[0, 1, 2, 3].map((idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`industrial-btn cyan-btn ${playingMorseIdx === idx ? 'pulse-glow' : ''}`}
                      onClick={() => playMorseChar(idx)}
                    >
                      <Volume2 size={15} /> {t('ZEICHEN', 'SIGNAL')} {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Meta Surface Formula Plaque (Puzzle 8) */}
          <section className="abyss-panel" style={{ left: 692, top: 66, width: 534, height: 392 }}>
            <div className="abyss-title-bar">
              <span>{t('AUFTAUCH-FORMEL · HANDBUCH (SYSTEM 8)', 'SURFACING FORMULA · MANUAL (SYSTEM 8)')}</span>
              <span className={`mini-led ${sevenReady ? 'led-green' : 'led-amber'}`} />
            </div>

            <div className="meta-formula-body">
              <div className="formula-card">
                <strong>{t('6-STELLIGER AUFTAUCH-CODE (BRÜCKE MITTE):', '6-DIGIT SURFACING CODE (BRIDGE CENTER):')}</strong>
                <div className="formula-row"><span>{t('Stellen 1–2:', 'Digits 1–2:')}</span><code>LAT + LON</code></div>
                <div className="formula-row"><span>{t('Stellen 3–4:', 'Digits 3–4:')}</span><code>{t('TIEFE ÷ 10', 'DEPTH ÷ 10')}</code></div>
                <div className="formula-row"><span>{t('Stellen 5–6:', 'Digits 5–6:')}</span><code>LAT − LON</code></div>
              </div>

              <div className="sys-leds-grid">
                {[
                  { n: t('1.Ventile', '1.Valves'), ok: state.p1ValvesSolved },
                  { n: t('2.Reaktor', '2.Reactor'), ok: state.p2ReactorSolved },
                  { n: t('3.Log-Safe', '3.Log Safe'), ok: state.p3LogSafeSolved },
                  { n: t('4.Cardan', '4.Cardan'), ok: state.p4CardanSolved },
                  { n: t('5.Pigpen', '5.Pigpen'), ok: state.p5PigpenSolved },
                  { n: t('6.Sonar', '6.Sonar'), ok: state.p6SonarSolved },
                  { n: t('7.Trimm', '7.Trim'), ok: state.p7TrimSolved },
                ].map((s) => (
                  <span key={s.n} className={`sys-chip ${s.ok ? 'is-ok' : ''}`}>
                    {s.n}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Synchronized Surface Finale */}
          <div style={{ position: 'absolute', left: 692, top: 476, width: 534, height: 206 }}>
            <SurfaceButton
              state={state}
              role="p2"
              isSolo={isSolo}
              onPress={() => dispatch({ type: 'PRESS_FINAL_SURFACE', role: 'p2', isSolo })}
            />
          </div>
        </>
      )}

      {/* =========================================================
          WALL 2 (RIGHT): LOCKER/KIEL LOCK + MORSE TABLE + PIGPEN KEY + TRIM
         ========================================================= */}
      {view === 2 && (
        <>
          {/* Tool Locker (Cardan Rohrpost) + Homeport A-Z Lock (KIEL - Puzzle 4) */}
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 586, height: 344 }}>
            <div className="abyss-title-bar">
              <span>{t('WERKZEUG-SPIND & HEIMATHAFEN (SYSTEM 4)', 'TOOL LOCKER & HOMEPORT (SYSTEM 4)')}</span>
              <span className={`mini-led ${state.p4CardanSolved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div className={`kiel-panel-body ${isKielErr ? 'shake-error' : ''}`}>
              {/* Cardan Pneumatic Tube Bar */}
              <div className="rohrpost-bar">
                {state.cardanLocation === 'locked' ? (
                  <span>{t('Spind verriegelt (erst Druckventile System 1 lösen)', 'Locker locked (solve Pressure Valves System 1 first)')}</span>
                ) : state.cardanLocation === 'p2' ? (
                  <>
                    <span>{t('4×4-Cardan-Schablone gefunden!', '4×4 Cardan stencil found!')}</span>
                    <button
                      type="button"
                      className="industrial-btn cyan-btn sm-btn"
                      onClick={() => dispatch({ type: 'SEND_CARDAN', from: 'p2' })}
                    >
                      <ArrowRightLeft size={13} /> {t('PER ROHRPOST → BRÜCKE', 'SEND VIA TUBE → BRIDGE')}
                    </button>
                  </>
                ) : (
                  <span className="rohr-sent">{t('Cardan-Schablone liegt auf Brücke Rechts ✓', 'Cardan stencil is on Bridge Right ✓')}</span>
                )}
              </div>

              {/* 4-Letter Full A-Z Lock for KIEL */}
              <div className="abyss-slots-row">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className={`abyss-char-slot ${state.p4CardanSolved ? 'is-solved' : ''}`}>
                    {state.p4CardanSolved ? ['K', 'I', 'E', 'L'][i] : state.kielInput[i] ?? '_'}
                  </div>
                ))}
                <button
                  type="button"
                  className="code-clear-btn"
                  disabled={state.p4CardanSolved || state.kielInput.length === 0}
                  onClick={() => dispatch({ type: 'BACKSPACE_KIEL', by: 'p2' })}
                >
                  <Delete size={14} />
                </button>
                <button
                  type="button"
                  className={`industrial-btn amber-btn sm-btn ${state.p4CardanSolved ? 'is-done' : ''}`}
                  disabled={state.p4CardanSolved || state.kielInput.length < 4}
                  onClick={() => dispatch({ type: 'SUBMIT_KIEL', by: 'p2' })}
                >
                  {state.p4CardanSolved ? 'OK ✓' : t('PRÜFEN', 'CHECK')}
                </button>
              </div>

              <div className="abyss-qwertz">
                {keyRows.map((row, idx) => (
                  <div key={idx} className="qwertz-row">
                    {row.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        className="abyss-az-key"
                        disabled={state.p4CardanSolved || state.kielInput.length >= 4}
                        onClick={() => dispatch({ type: 'PRESS_KIEL_CHAR', char: ch, by: 'p2' })}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
              {state.p4CardanSolved && (
                <div className="abyss-reward-tag">
                  {t('FREIGESCHALTET: LON = 18°O · PIGPEN-SCHLÜSSEL OFFEN!', 'UNLOCKED: LON = 18°E · PIGPEN KEY OPEN!')}
                </div>
              )}
            </div>
          </section>

          {/* International Morse Table (Puzzle 3 Reference) */}
          <section className="abyss-panel" style={{ left: 54, top: 428, width: 586, height: 254 }}>
            <div className="abyss-title-bar">
              <span>{t('INTERNATIONALE MORSE-TABELLE', 'INTERNATIONAL MORSE CHART')}</span>
            </div>
            <div className="morse-table-grid">
              {MORSE_TABLE.map((row) => (
                <div key={row.char} className="morse-cell">
                  <strong>{row.char}</strong>
                  <span>{row.code}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Pigpen Cipher Key (Unlocked by KIEL - Puzzle 5) */}
          <section className="abyss-panel" style={{ left: 662, top: 66, width: 564, height: 278 }}>
            <div className="abyss-title-bar">
              <span>{t('PIGPEN-SCHLÜSSEL (SYSTEM 5)', 'PIGPEN CIPHER KEY (SYSTEM 5)')}</span>
              <span className={`mini-led ${state.p4CardanSolved ? 'led-green' : 'led-red'}`} />
            </div>
            {!state.p4CardanSolved ? (
              <div className="abyss-offline-box compact">
                <strong>{t('FACH VERRIEGELT', 'COMPARTMENT LOCKED')}</strong>
                <span>{t('Erst Heimathafen-Schloss (links) öffnen', 'Open the Homeport lock (left) first')}</span>
              </div>
            ) : (
              <PigpenReferenceKey />
            )}
          </section>

          {/* 7-Module Weight Trim Balance (Puzzle 7) */}
          <section className="abyss-panel" style={{ left: 662, top: 362, width: 564, height: 320 }}>
            <div className="abyss-title-bar">
              <span>{t('TRIMM-BALANCE · 7 GEWICHTSMODULE (SYSTEM 7)', 'TRIM BALANCE · 7 WEIGHT MODULES (SYSTEM 7)')}</span>
              <span className={`mini-led ${state.p7TrimSolved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div className={`trim-panel-body ${isTrimErr ? 'shake-error' : ''}`}>
              <div className="trim-sums-row">
                <div className="trim-sum-box">
                  <span>{t('◀ BACKBORD', '◀ PORT')}</span>
                  <strong>{trimTotals.port} t</strong>
                </div>
                <div className="trim-sum-box">
                  <span>{t('STEUERBORD ▶', 'STARBOARD ▶')}</span>
                  <strong>{trimTotals.starboard} t</strong>
                </div>
              </div>

              <div className="trim-modules-grid">
                {TRIM_WEIGHTS.map((w, idx) => {
                  const side = state.trimSides[idx];
                  return (
                    <button
                      key={w}
                      type="button"
                      className={`trim-mod-btn side-${side}`}
                      disabled={state.p7TrimSolved}
                      onClick={() => dispatch({ type: 'TOGGLE_TRIM_MODULE', index: idx, by: 'p2' })}
                    >
                      <strong>{w} t</strong>
                      <small>{side === 'port' ? t('◀ BB', '◀ PT') : 'SB ▶'}</small>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className={`industrial-btn green-btn full-w ${state.p7TrimSolved ? 'is-done' : ''}`}
                disabled={state.p7TrimSolved}
                onClick={() => dispatch({ type: 'SUBMIT_TRIM', by: 'p2' })}
              >
                {state.p7TrimSolved ? t('TRIMM STABIL ✓', 'TRIM STABLE ✓') : t('TRIMM SPERREN', 'LOCK TRIM')}
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
