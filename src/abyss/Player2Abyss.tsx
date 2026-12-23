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
import {
  HYDROPHONE_MORSE,
  LOGIC_SW_LABELS,
  MORSE_TABLE,
  TRIM_WEIGHTS,
} from './constants';
import { allSevenSystemsSolved, getManometerReadings, getTrimTotals } from './engine';
import { PigpenReferenceKey } from './PigpenGlyphs';
import { SurfaceButton } from './SurfaceButton';
import { AbyssAction, AbyssState, AbyssView } from './types';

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

export const Player2Abyss: React.FC<Player2AbyssProps> = ({ state, isSolo, dispatch }) => {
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

    let t = 40;
    for (let i = 0; i < pattern.length; i++) {
      const dur = pattern[i] === '-' ? unit * 3 : unit;
      const startId = window.setTimeout(() => {
        setMorseLampLit(true);
        bunkerAudio.playMorseTone(dur / 1000);
      }, t);
      const endId = window.setTimeout(() => {
        setMorseLampLit(false);
      }, t + dur);
      morseTimersRef.current.push(startId, endId);
      t += dur + unit;
    }
    const doneId = window.setTimeout(() => {
      setPlayingMorseIdx(null);
      setMorseLampLit(false);
    }, t + 120);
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
  const trimTotals = getTrimTotals(state.trimSides);
  const sonarActive = state.p2ReactorSolved && state.p5PigpenSolved;
  const sevenReady = allSevenSystemsSolved(state);

  const views = [
    { id: 0 as AbyssView, label: '1. VENTILE & RUDER', badge: state.p1ValvesSolved && state.p6SonarSolved ? '✓' : '' },
    { id: 1 as AbyssView, label: '2. REAKTOR & FUNK', badge: state.p2ReactorSolved ? '✓' : '' },
    { id: 2 as AbyssView, label: '3. WERKZEUG & TRIMM', badge: state.p4CardanSolved && state.p7TrimSolved ? '✓' : '' },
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
          aria-label="Wand links"
        >
          <ChevronLeft size={18} />
        </button>
        <div className="wall-tabs">
          {views.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`wall-tab ${view === t.id ? 'is-active' : ''}`}
              onClick={() => setView(t.id)}
            >
              <span>{t.label}</span>
              {t.badge && <em className="tab-done">{t.badge}</em>}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="wall-arrow-btn"
          disabled={view === 2}
          onClick={() => setView((v) => Math.min(2, v + 1) as AbyssView)}
          aria-label="Wand rechts"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {view > 0 && (
        <button
          type="button"
          className="edge-turn-btn left"
          onClick={() => setView((v) => (v - 1) as AbyssView)}
          title="Nach links drehen"
        >
          <ChevronLeft size={26} />
        </button>
      )}
      {view < 2 && (
        <button
          type="button"
          className="edge-turn-btn right"
          onClick={() => setView((v) => (v + 1) as AbyssView)}
          title="Nach rechts drehen"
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
              <span>DRUCKVENTILE V1–V4 &amp; MANOMETER (SYSTEM 1)</span>
              <span className={`mini-led ${state.p1ValvesSolved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div className={`valves-panel-body ${isValveErr ? 'shake-error' : ''}`}>
              {/* 3 Live Manometers */}
              <div className="manometer-row">
                {[
                  { label: 'M1 (BUG)', val: readings.m1, formula: '2·V1 + V2' },
                  { label: 'M2 (MITTE)', val: readings.m2, formula: 'V2 + 2·V3' },
                  { label: 'M3 (HECK)', val: readings.m3, formula: 'V1 + V3 + 2·V4' },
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

              {/* 4 Valve Controls */}
              <div className="valves-grid">
                {state.valves.map((val, idx) => (
                  <div key={idx} className="valve-unit">
                    <strong>VENTIL V{idx + 1}</strong>
                    <div className="valve-wheel-row">
                      <button
                        type="button"
                        className="mini-step-btn"
                        disabled={state.p1ValvesSolved || val <= 0}
                        onClick={() => dispatch({ type: 'STEP_VALVE', index: idx as 0 | 1 | 2 | 3, delta: -1, by: 'p2' })}
                      >
                        −
                      </button>
                      <span className="valve-num">{val}</span>
                      <button
                        type="button"
                        className="mini-step-btn"
                        disabled={state.p1ValvesSolved || val >= 5}
                        onClick={() => dispatch({ type: 'STEP_VALVE', index: idx as 0 | 1 | 2 | 3, delta: 1, by: 'p2' })}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className={`industrial-btn green-btn full-w ${state.p1ValvesSolved ? 'is-done' : ''}`}
                disabled={state.p1ValvesSolved}
                onClick={() => dispatch({ type: 'SUBMIT_VALVES', by: 'p2' })}
              >
                {state.p1ValvesSolved ? 'HYDRAULIK STABIL ✓ · SPIND RECHTS OFFEN' : 'DRUCK SPERREN'}
              </button>
            </div>
          </section>

          {/* Rudder Control & Buoy Coordinates (Puzzle 6) */}
          <section className="abyss-panel" style={{ left: 692, top: 66, width: 534, height: 616 }}>
            <div className="abyss-title-bar">
              <span>RUDER-STEUERUNG &amp; BOJEN-KARTE (SYSTEM 6)</span>
              <span className="abyss-pill">
                {state.p6SonarSolved ? 'ZIEL E1 ✓' : `BOJEN: ${state.buoysCollected}/3`}
              </span>
            </div>

            <div className="rudder-body">
              <div className="buoy-orders-card">
                <strong>NOT-BOJEN-REIHENFOLGE (START: A5):</strong>
                <div className="buoy-steps">
                  <span className={state.buoysCollected >= 1 ? 'is-done' : ''}>1. Boje B2</span>
                  <span className={state.buoysCollected >= 2 ? 'is-done' : ''}>2. Boje E3</span>
                  <span className={state.buoysCollected >= 3 ? 'is-done' : ''}>3. Boje C5</span>
                  <span className={state.p6SonarSolved ? 'is-done' : ''}>4. Ziel E1</span>
                </div>
                <small>Unterwasser-Riffe sind nur auf dem Sonar der Brücke sichtbar!</small>
              </div>

              {!sonarActive ? (
                <div className="abyss-offline-box compact">
                  <strong>RUDER GESPERRT</strong>
                  <span>Benötigt Reaktor (2) &amp; Tiefen-Peilung (5)</span>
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
                      title="Zurück auf A5"
                    >
                      <RotateCcw size={18} />
                    </button>
                    <button
                      type="button"
                      className="rudder-btn"
                      disabled={state.p6SonarSolved}
                      onClick={() => dispatch({ type: 'STEER_SUB', dx: 1, dy: 0, by: 'p2' })}
                    >
                      <ArrowRight size={24} /> O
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
          {/* 6 Logic Switches A-F (Puzzle 2) */}
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 616, height: 296 }}>
            <div className="abyss-title-bar">
              <span>REAKTOR-SCHALTPULT A–F (SYSTEM 2)</span>
              <div className="gate-leds-row">
                {['Q1', 'Q2', 'Q3', 'Q4'].map((lbl, idx) => {
                  const res = state.lastGateFeedback?.[idx];
                  return (
                    <span
                      key={lbl}
                      className={`ch-pill ${res === true ? 'is-locked' : res === false ? 'is-fail' : ''}`}
                    >
                      {lbl}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className={`reactor-body ${isReactorErr ? 'shake-error' : ''}`}>
              <div className="switch-bank compact-bank">
                {LOGIC_SW_LABELS.map((lbl, idx) => {
                  const isOn = state.logicSwitches[idx];
                  return (
                    <div key={lbl} className="switch-unit">
                      <span className={`switch-led ${isOn ? 'is-on' : ''}`} />
                      <button
                        type="button"
                        className={`toggle-switch sm-toggle ${isOn ? 'is-up' : 'is-down'}`}
                        disabled={state.p2ReactorSolved}
                        onClick={() => dispatch({ type: 'TOGGLE_LOGIC_SW', index: idx as 0 | 1 | 2 | 3 | 4 | 5, by: 'p2' })}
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

              <button
                type="button"
                className={`industrial-btn green-btn full-w ${state.p2ReactorSolved ? 'is-done' : ''}`}
                disabled={state.p2ReactorSolved}
                onClick={() => dispatch({ type: 'SUBMIT_REACTOR', by: 'p2' })}
              >
                {state.p2ReactorSolved ? 'REAKTOR AKTIV ✓ · HYDROPHON & SONAR-STROM AN' : 'REAKTOR ZÜNDEN (Q1–Q4 PRÜFEN)'}
              </button>
            </div>
          </section>

          {/* Real Audio + Blink Morse Hydrophone (Puzzle 3) */}
          <section className="abyss-panel" style={{ left: 54, top: 382, width: 616, height: 300 }}>
            <div className="abyss-title-bar">
              <span>🔊 HYDROPHON · MORSE-EMPFÄNGER (SYSTEM 3)</span>
              <button
                type="button"
                className="zoom-mini-btn"
                onClick={() => setMorseSlow((s) => !s)}
              >
                Tempo: {morseSlow ? 'Langsam' : 'Normal'}
              </button>
            </div>

            {!state.p2ReactorSolved ? (
              <div className="abyss-offline-box compact">
                <strong>KEIN STROM</strong>
                <span>Erst Reaktor-Schaltkreis (oben) zünden</span>
              </div>
            ) : (
              <div className="hydrophone-body">
                <div className="morse-lamp-row">
                  <div className={`morse-lamp ${morseLampLit ? 'is-lit' : ''}`} />
                  <div className="morse-lamp-info">
                    <strong>
                      {playingMorseIdx !== null
                        ? `SENDE ZEICHEN ${playingMorseIdx + 1} / 4…`
                        : 'EMPFANG BEREIT'}
                    </strong>
                    <span>Kurz = Punkt (•) · Lang = Strich (—) · Tabelle an Wand Rechts</span>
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
                      <Volume2 size={15} /> ZEICHEN {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Meta Surface Formula Plaque (Puzzle 8) */}
          <section className="abyss-panel" style={{ left: 692, top: 66, width: 534, height: 392 }}>
            <div className="abyss-title-bar">
              <span>AUFTAUCH-FORMEL · HANDBUCH (SYSTEM 8)</span>
              <span className={`mini-led ${sevenReady ? 'led-green' : 'led-amber'}`} />
            </div>

            <div className="meta-formula-body">
              <div className="formula-card">
                <strong>6-STELLIGER AUFTAUCH-CODE (BRÜCKE MITTE):</strong>
                <div className="formula-row"><span>Stellen 1–2:</span><code>LAT + LON</code></div>
                <div className="formula-row"><span>Stellen 3–4:</span><code>TIEFE ÷ 10</code></div>
                <div className="formula-row"><span>Stellen 5–6:</span><code>LAT − LON</code></div>
              </div>

              <div className="sys-leds-grid">
                {[
                  { n: '1.Ventile', ok: state.p1ValvesSolved },
                  { n: '2.Reaktor', ok: state.p2ReactorSolved },
                  { n: '3.Log-Safe', ok: state.p3LogSafeSolved },
                  { n: '4.Cardan', ok: state.p4CardanSolved },
                  { n: '5.Pigpen', ok: state.p5PigpenSolved },
                  { n: '6.Sonar', ok: state.p6SonarSolved },
                  { n: '7.Trimm', ok: state.p7TrimSolved },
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
              <span>WERKZEUG-SPIND &amp; HEIMATHAFEN (SYSTEM 4)</span>
              <span className={`mini-led ${state.p4CardanSolved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div className={`kiel-panel-body ${isKielErr ? 'shake-error' : ''}`}>
              {/* Cardan Pneumatic Tube Bar */}
              <div className="rohrpost-bar">
                {state.cardanLocation === 'locked' ? (
                  <span>Spind verriegelt (erst Druckventile System 1 lösen)</span>
                ) : state.cardanLocation === 'p2' ? (
                  <>
                    <span>4×4-Cardan-Schablone gefunden!</span>
                    <button
                      type="button"
                      className="industrial-btn cyan-btn sm-btn"
                      onClick={() => dispatch({ type: 'SEND_CARDAN', from: 'p2' })}
                    >
                      <ArrowRightLeft size={13} /> PER ROHRPOST → BRÜCKE
                    </button>
                  </>
                ) : (
                  <span className="rohr-sent">Cardan-Schablone liegt auf Brücke Rechts ✓</span>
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
                  {state.p4CardanSolved ? 'OK ✓' : 'PRÜFEN'}
                </button>
              </div>

              <div className="abyss-qwertz">
                {QWERTZ_ROWS.map((row, idx) => (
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
                <div className="abyss-reward-tag">FREIGESCHALTET: LON = 18°O · PIGPEN-SCHLÜSSEL OFFEN!</div>
              )}
            </div>
          </section>

          {/* International Morse Table (Puzzle 3 Reference) */}
          <section className="abyss-panel" style={{ left: 54, top: 428, width: 586, height: 254 }}>
            <div className="abyss-title-bar">
              <span>INTERNATIONALE MORSE-TABELLE</span>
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
              <span>PIGPEN-SCHLÜSSEL (SYSTEM 5)</span>
              <span className={`mini-led ${state.p4CardanSolved ? 'led-green' : 'led-red'}`} />
            </div>
            {!state.p4CardanSolved ? (
              <div className="abyss-offline-box compact">
                <strong>FACH VERRIEGELT</strong>
                <span>Erst Heimathafen-Schloss (links) öffnen</span>
              </div>
            ) : (
              <PigpenReferenceKey />
            )}
          </section>

          {/* 7-Module Weight Trim Balance (Puzzle 7) */}
          <section className="abyss-panel" style={{ left: 662, top: 362, width: 564, height: 320 }}>
            <div className="abyss-title-bar">
              <span>TRIMM-BALANCE · 7 GEWICHTSMODULE (SYSTEM 7)</span>
              <span className={`mini-led ${state.p7TrimSolved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div className={`trim-panel-body ${isTrimErr ? 'shake-error' : ''}`}>
              <div className="trim-sums-row">
                <div className="trim-sum-box">
                  <span>◀ BACKBORD</span>
                  <strong>{trimTotals.port} t</strong>
                </div>
                <div className="trim-sum-box">
                  <span>STEUERBORD ▶</span>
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
                      <small>{side === 'port' ? '◀ BB' : 'SB ▶'}</small>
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
                {state.p7TrimSolved ? 'TRIMM STABIL ✓' : 'TRIMM SPERREN'}
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
