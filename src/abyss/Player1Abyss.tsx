import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Delete, RotateCw, ArrowRightLeft } from 'lucide-react';
import { bunkerAudio } from '../game/audio';
import { TaskTimerBar } from '../components/TaskTimerBar';
import {
  CAPTAIN_LOG_ENTRIES,
  CARDAN_BASE_HOLES,
  CARDAN_GRID,
  LOGIC_SW_LABELS,
  PIGPEN_CLUE_LETTERS,
  SONAR_COLS,
  SONAR_MAP,
  SONAR_ROWS,
  TARGET_MANOMETERS,
  TARGET_PORT_WEIGHT,
  TARGET_STARBOARD_WEIGHT,
} from './constants';
import { allSevenSystemsSolved, getManometerReadings } from './engine';
import { PigpenGlyph } from './PigpenGlyphs';
import { SurfaceButton } from './SurfaceButton';
import { AbyssAction, AbyssState, AbyssView } from './types';
import { useLang } from '../i18n/lang';

interface Player1AbyssProps {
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

const CAPTAIN_LOG_EN: Record<string, string> = {
  A: 'Oct 14 – Heavy storm at 12 knots. Periscope visibility down to zero.',
  B: 'Oct 16 – Metallic sonar echo at 7 knots. Hull pressure rising.',
  C: 'Oct 18 – Engines throttled to 3 knots. Leak in Section IV sealed.',
  D: 'Oct 19 – Emergency dive at 9 knots. Radio contact with base lost.',
  E: 'Oct 21 – Silent running at 4 knots. Dead silence on the seabed.',
};

function getRotatedHoles(rot: 0 | 90 | 180 | 270): Set<string> {
  const set = new Set<string>();
  for (const [r, c] of CARDAN_BASE_HOLES) {
    let nr = r;
    let nc = c;
    if (rot === 90) {
      nr = c;
      nc = 3 - r;
    } else if (rot === 180) {
      nr = 3 - r;
      nc = 3 - c;
    } else if (rot === 270) {
      nr = 3 - c;
      nc = r;
    }
    set.add(`${nr}-${nc}`);
  }
  return set;
}

export const Player1Abyss: React.FC<Player1AbyssProps> = ({ state, isSolo, dispatch }) => {
  const { lang, t } = useLang();
  const [view, setView] = useState<AbyssView>(1); // Start on Center Bridge!
  const [isValveErr, setIsValveErr] = useState(false);
  const [isReactorErr, setIsReactorErr] = useState(false);
  const [isLogErr, setIsLogErr] = useState(false);
  const [isPigpenErr, setIsPigpenErr] = useState(false);
  const [isMetaErr, setIsMetaErr] = useState(false);
  const [isSonarHit, setIsSonarHit] = useState(false);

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
    if (!state.logSafeErrorAt) { setIsLogErr(false); return; }
    setIsLogErr(true);
    const id = window.setTimeout(() => setIsLogErr(false), 1600);
    return () => window.clearTimeout(id);
  }, [state.logSafeErrorAt]);

  useEffect(() => {
    if (!state.pigpenErrorAt) { setIsPigpenErr(false); return; }
    setIsPigpenErr(true);
    const id = window.setTimeout(() => setIsPigpenErr(false), 1600);
    return () => window.clearTimeout(id);
  }, [state.pigpenErrorAt]);

  useEffect(() => {
    if (!state.metaCodeErrorAt) { setIsMetaErr(false); return; }
    setIsMetaErr(true);
    const id = window.setTimeout(() => setIsMetaErr(false), 1600);
    return () => window.clearTimeout(id);
  }, [state.metaCodeErrorAt]);

  useEffect(() => {
    if (!state.sonarHitAt) { setIsSonarHit(false); return; }
    setIsSonarHit(true);
    const id = window.setTimeout(() => setIsSonarHit(false), 1600);
    return () => window.clearTimeout(id);
  }, [state.sonarHitAt]);

  const readings = getManometerReadings(state.valves);
  const sonarActive = state.p2ReactorSolved && state.p5PigpenSolved;
  const sevenReady = allSevenSystemsSolved(state);
  const holes = getRotatedHoles(state.cardanRotation);
  const keyRows = lang === 'en' ? QWERTY_ROWS : QWERTZ_ROWS;

  const views = [
    { id: 0 as AbyssView, label: t('1. SONAR & VENTILE', '1. SONAR & VALVES'), badge: state.p1ValvesSolved && state.p6SonarSolved ? '✓' : '' },
    { id: 1 as AbyssView, label: t('2. STEUERPULT', '2. HELM CONSOLE'), badge: state.p8MetaCodeSolved ? '✓' : '' },
    { id: 2 as AbyssView, label: t('3. KAPITÄNS-KABINE', "3. CAPTAIN'S CABIN"), badge: state.p3LogSafeSolved ? '✓' : '' },
  ];

  return (
    <div className="console-stage abyss-stage abyss-bridge">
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

      {/* Side Quick-Turn Chevrons */}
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
          WALL 0 (LEFT): SONAR 5x5 + PRESSURE TARGETS + PIGPEN PLAQUE
         ========================================================= */}
      {view === 0 && (
        <>
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 620, height: 616 }}>
            <div className="abyss-title-bar">
              <span>{t('SONAR-RIFFKARTE (A1–E5)', 'SONAR REEF CHART (A1–E5)')}</span>
              <span className="abyss-pill">
                {state.p6SonarSolved
                  ? t('KURS PROGRAMMIERT ✓', 'COURSE LOCKED ✓')
                  : sonarActive
                    ? `POS: ${SONAR_COLS[state.subPos.x]}${SONAR_ROWS[state.subPos.y]} · ${t('BOJEN', 'BUOYS')}: ${state.buoysCollected}/3`
                    : 'OFFLINE'}
              </span>
            </div>

            {!state.p6SonarSolved && (
              <div style={{ padding: '8px 16px 0' }}>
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
              </div>
            )}

            {!sonarActive ? (
              <div className="abyss-offline-box">
                <strong>{t('SONAR INAKTIV', 'SONAR INACTIVE')}</strong>
                <span>{t('Benötigt Reaktor-Hauptstrom & freigegebene Tiefen-Peilung', 'Requires main reactor power & unlocked depth sounding')}</span>
              </div>
            ) : (
              <div
                className={`sonar-screen-wrap ${isSonarHit ? 'shake-error' : ''}`}
                style={{ paddingTop: state.p6SonarSolved ? 12 : 4 }}
              >
                <div className="sonar-grid-header">
                  <span />
                  {SONAR_COLS.map((c) => (
                    <span key={c}>{c}</span>
                  ))}
                </div>
                <div className="sonar-grid-body">
                  {SONAR_ROWS.map((r, y) => (
                    <div key={r} className="sonar-row">
                      <span className="sonar-row-lbl">{r}</span>
                      {SONAR_COLS.map((c, x) => {
                        const cell = SONAR_MAP[y][x];
                        const isSub = state.subPos.x === x && state.subPos.y === y;
                        const isReef = cell === 'reef';
                        return (
                          <div
                            key={`${c}${r}`}
                            className={`sonar-cell ${isReef ? 'is-reef' : ''} ${isSub ? 'is-sub' : ''}`}
                          >
                            {isReef && <span className="reef-mark">▲ {t('RIFF', 'REEF')}</span>}
                            {isSub && <span className="sub-icon">🚤</span>}
                            {!isReef && !isSub && <span className="sonar-coord-faint">{c}{r}</span>}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
                <div className={`abyss-strip ${isSonarHit ? 'is-error' : ''}`}>
                  {state.p6SonarSolved
                    ? t('AUFTAUCH-PUNKT E1 ERREICHT ✓', 'SURFACING POINT E1 REACHED ✓')
                    : isSonarHit
                      ? state.sonarTimedOutAt !== null && state.sonarTimedOutAt === state.sonarHitAt
                        ? t('ZEIT ABGELAUFEN! ZURÜCK AUF START A5', 'TIME UP! RETURNED TO START A5')
                        : t('RIFF-KOLLISION! ZURÜCK AUF START A5', 'REEF COLLISION! RETURNED TO START A5')
                      : t('Ruder-Steuerung & Bojen-Ziele liegen im Maschinenraum (Links)', 'Rudder controls & buoy targets are in the Engine Room (Left)')}
                </div>
              </div>
            )}
          </section>

          {/* Pressure Targets & Valves V1-V2 (Puzzle 1 - 50/50 Split) */}
          <section className="abyss-panel" style={{ left: 696, top: 66, width: 530, height: 364 }}>
            <div className="abyss-title-bar">
              <span>{t('DRUCKVENTILE V1–V2 & SOLLWERTE (SYSTEM 1)', 'PRESSURE VALVES V1–V2 & TARGETS (SYSTEM 1)')}</span>
              <span className={`mini-led ${state.p1ValvesSolved ? 'led-green' : 'led-amber'}`} />
            </div>
            <div
              className={`abyss-plate-body ${isValveErr ? 'shake-error' : ''}`}
              style={{ padding: '8px 14px', gap: 6 }}
            >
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
              <div className="pressure-targets-grid">
                {[
                  { label: t('M1 · BUG', 'M1 · BOW'), live: readings.m1, target: TARGET_MANOMETERS.m1 },
                  { label: t('M2 · MITTE', 'M2 · MID'), live: readings.m2, target: TARGET_MANOMETERS.m2 },
                  { label: t('M3 · HECK', 'M3 · STERN'), live: readings.m3, target: TARGET_MANOMETERS.m3 },
                ].map((m) => {
                  const match = m.live === m.target;
                  return (
                    <div
                      key={m.label}
                      className="pt-card"
                      style={{
                        padding: '6px 6px',
                        gap: 1,
                        borderColor: state.p1ValvesSolved || match ? '#22c55e' : undefined,
                      }}
                    >
                      <span>{m.label}</span>
                      <strong style={{ fontSize: 21, color: state.p1ValvesSolved || match ? '#4ade80' : '#fde047' }}>
                        {m.live} bar
                      </strong>
                      <small style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: '#94a3b8' }}>
                        {t('SOLL', 'TARGET')}: <b style={{ color: '#e0f2fe' }}>{m.target} bar</b>
                      </small>
                    </div>
                  );
                })}
              </div>

              {/* Bridge Controls: Valves V1 & V2 */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {([0, 1] as const).map((idx) => {
                  const val = state.valves[idx];
                  return (
                    <div key={idx} className="valve-unit" style={{ padding: '6px 10px', gap: 4 }}>
                      <strong>{t('VENTIL', 'VALVE')} V{idx + 1}</strong>
                      <div className="valve-wheel-row" style={{ justifyContent: 'center' }}>
                        <button
                          type="button"
                          className="mini-step-btn"
                          disabled={state.p1ValvesSolved || val <= 0}
                          onClick={() => dispatch({ type: 'STEP_VALVE', index: idx, delta: -1, by: 'p1' })}
                        >
                          −
                        </button>
                        <span className="valve-num">{val}</span>
                        <button
                          type="button"
                          className="mini-step-btn"
                          disabled={state.p1ValvesSolved || val >= 5}
                          onClick={() => dispatch({ type: 'STEP_VALVE', index: idx, delta: 1, by: 'p1' })}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="abyss-engraving" style={{ padding: '6px 10px', fontSize: 11, lineHeight: 1.35 }}>
                <strong>{t('HYDRAULIK-VORSCHRIFT:', 'HYDRAULICS REGULATION:')}</strong>
                {lang === 'en' ? (
                  <p>
                    <strong>V1–V2</strong> (Bridge) &amp; <strong>V3–V4</strong> (Engine Room) must be set to{' '}
                    <strong>4 distinct levels (1–5, no 0)</strong>. Lock pressure in Engine Room Left.
                  </p>
                ) : (
                  <p>
                    <strong>V1–V2</strong> (Brücke) &amp; <strong>V3–V4</strong> (Maschinenraum) auf{' '}
                    <strong>4 verschiedene Stufen (1–5, keine 0)</strong> stellen. Sperren im Maschinenraum Links.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Corroded Pigpen Wall Plaque (Puzzle 5) */}
          <section className="abyss-panel" style={{ left: 696, top: 446, width: 530, height: 236 }}>
            <div className="abyss-title-bar">
              <span>{t('KORRODIERTE STAHLPLAKETTE (SYSTEM 5)', 'CORRODED STEEL PLAQUE (SYSTEM 5)')}</span>
              <span className={`mini-led ${state.p5PigpenSolved ? 'led-green' : 'led-amber'}`} />
            </div>
            <div className="pigpen-plaque-body" style={{ padding: '10px 14px', gap: 8 }}>
              <div className="pigpen-symbols-row">
                {PIGPEN_CLUE_LETTERS.map((ch, idx) => (
                  <div key={idx} className="pigpen-tile">
                    <span className="pigpen-idx">{idx + 1}</span>
                    <PigpenGlyph letter={ch} size={46} color="#7dd3fc" />
                  </div>
                ))}
              </div>
              <div className="abyss-strip">
                {t('Eingabe auf Brücke Mitte (5-Zeichen A–Z-Schloss)', 'Enter on Bridge Center (5-letter A–Z lock)')}
              </div>
            </div>
          </section>
        </>
      )}

      {/* =========================================================
          WALL 1 (CENTER): LOGIC SCHEMATIC + PIGPEN LOCK + META FINALE
         ========================================================= */}
      {view === 1 && (
        <>
          {/* Boolean Reactor Logic Schematic & Switches A-C (Puzzle 2 - 50/50 Split) */}
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 616, height: 326 }}>
            <div className="abyss-title-bar">
              <span>{t('REAKTOR-LOGIK & SCHALTER A–C (SYSTEM 2)', 'REACTOR LOGIC & SWITCHES A–C (SYSTEM 2)')}</span>
              <span className={`mini-led ${state.p2ReactorSolved ? 'led-green' : 'led-amber'}`} />
            </div>
            <div
              className={`schematic-body ${isReactorErr ? 'shake-error' : ''}`}
              style={{ padding: '10px 12px', gap: 8 }}
            >
              <div className="gate-formula-grid" style={{ gap: 6 }}>
                <div className="gate-card" style={{ padding: '7px 10px' }}>
                  <span className="gate-out">Q1</span>
                  <code>A  AND  (NOT B)</code>
                </div>
                <div className="gate-card" style={{ padding: '7px 10px' }}>
                  <span className="gate-out">Q2</span>
                  <code>B  XOR  C</code>
                </div>
                <div className="gate-card" style={{ padding: '7px 10px' }}>
                  <span className="gate-out">Q3</span>
                  <code>(C AND D)  XOR  E</code>
                </div>
                <div className="gate-card" style={{ padding: '7px 10px' }}>
                  <span className="gate-out">Q4</span>
                  <code>(NOT D)  AND  (NOT F)</code>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'stretch', gap: 10, flex: 1 }}>
                {/* Bridge Switches A, B, C */}
                <div
                  style={{
                    width: 242,
                    flexShrink: 0,
                    background: '#07131d',
                    border: '1.5px solid #22546e',
                    borderRadius: 6,
                    padding: '6px 10px',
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
                    {t('BRÜCKE · SCHALTER A–C', 'BRIDGE · SWITCHES A–C')}
                  </span>
                  <div className="switch-bank compact-bank" style={{ padding: '4px 0 0' }}>
                    {([0, 1, 2] as const).map((idx) => {
                      const lbl = LOGIC_SW_LABELS[idx];
                      const isOn = state.logicSwitches[idx];
                      return (
                        <div key={lbl} className="switch-unit" style={{ gap: 4 }}>
                          <span className={`switch-led ${isOn ? 'is-on' : ''}`} />
                          <button
                            type="button"
                            className={`toggle-switch sm-toggle ${isOn ? 'is-up' : 'is-down'}`}
                            disabled={state.p2ReactorSolved}
                            onClick={() => dispatch({ type: 'TOGGLE_LOGIC_SW', index: idx, by: 'p1' })}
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

                {/* Ignition Condition & Split Info */}
                <div
                  className="abyss-engraving"
                  style={{
                    flex: 1,
                    padding: '9px 11px',
                    fontSize: 11.5,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    gap: 5,
                  }}
                >
                  <strong>{t('ZÜND-BEDINGUNG (A–C BRÜCKE · D–F MASCH.):', 'IGNITION RULE (A–C BRIDGE · D–F ENGINE):')}</strong>
                  {lang === 'en' ? (
                    <>
                      <p>
                        All 4 outputs <strong>Q1–Q4 = 1 (GREEN)</strong> and exactly <strong>3 of 6 switches ON</strong>.
                        <em> (XOR = 1 when exactly one input is 1.)</em>
                      </p>
                      <p style={{ color: '#94a3b8', fontSize: 11 }}>
                        Switches D–F, live Q1–Q4 LEDs &amp; Ignition are in the Engine Room (Center).
                      </p>
                    </>
                  ) : (
                    <>
                      <p>
                        Alle 4 Ausgänge <strong>Q1–Q4 = 1 (GRÜN)</strong> und exakt <strong>3 von 6 Schaltern EIN</strong>.
                        <em> (XOR = 1, wenn genau ein Eingang 1 ist.)</em>
                      </p>
                      <p style={{ color: '#94a3b8', fontSize: 11 }}>
                        Schalter D–F, Live-Gatter Q1–Q4 &amp; Zündung liegen im Maschinenraum (Mitte).
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Full A-Z Pigpen Lock (ORKAN - Puzzle 5) */}
          <section className="abyss-panel" style={{ left: 54, top: 408, width: 616, height: 274 }}>
            <div className="abyss-title-bar">
              <span>{t('TIEFEN-PEILUNG · CODEWORT (SYSTEM 5)', 'DEPTH SOUNDING · CODEWORD (SYSTEM 5)')}</span>
              <span className={`mini-led ${state.p5PigpenSolved ? 'led-green' : 'led-red'}`} />
            </div>
            <div className={`abyss-az-body ${isPigpenErr ? 'shake-error' : ''}`} style={{ padding: '8px 14px', gap: 6 }}>
              <div className="abyss-slots-row">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className={`abyss-char-slot ${state.p5PigpenSolved ? 'is-solved' : ''}`}>
                    {state.p5PigpenSolved ? ['O', 'R', 'K', 'A', 'N'][i] : state.pigpenInput[i] ?? '_'}
                  </div>
                ))}
                <button
                  type="button"
                  className="code-clear-btn"
                  disabled={state.p5PigpenSolved || state.pigpenInput.length === 0}
                  onClick={() => dispatch({ type: 'BACKSPACE_PIGPEN', by: 'p1' })}
                >
                  <Delete size={14} />
                </button>
                <button
                  type="button"
                  className="code-clear-btn"
                  disabled={state.p5PigpenSolved || state.pigpenInput.length === 0}
                  onClick={() => dispatch({ type: 'CLEAR_PIGPEN', by: 'p1' })}
                >
                  CLR
                </button>
                <button
                  type="button"
                  className={`industrial-btn cyan-btn sm-btn ${state.p5PigpenSolved ? 'is-done' : ''}`}
                  disabled={state.p5PigpenSolved || state.pigpenInput.length < 5}
                  onClick={() => dispatch({ type: 'SUBMIT_PIGPEN', by: 'p1' })}
                >
                  {state.p5PigpenSolved ? 'OK ✓' : t('PRÜFEN', 'CHECK')}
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
                        disabled={state.p5PigpenSolved || state.pigpenInput.length >= 5}
                        onClick={() => dispatch({ type: 'PRESS_PIGPEN_CHAR', char: ch, by: 'p1' })}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
              {state.p5PigpenSolved && (
                <div className="abyss-reward-tag">
                  {t('FREIGESCHALTET: TIEFE = 420 m · SONAR AKTIV!', 'UNLOCKED: DEPTH = 420 m · SONAR ACTIVE!')}
                </div>
              )}
            </div>
          </section>

          {/* Meta Surface Coordinates & 6-Digit Terminal (Puzzle 8) */}
          <section className="abyss-panel" style={{ left: 692, top: 66, width: 534, height: 392 }}>
            <div className="abyss-title-bar">
              <span>{t('AUFTAUCH-COMPUTER · META-CODE (SYSTEM 8)', 'SURFACING COMPUTER · META CODE (SYSTEM 8)')}</span>
              <span className={`mini-led ${state.p8MetaCodeSolved ? 'led-green' : sevenReady ? 'led-amber pulse' : 'led-red'}`} />
            </div>

            <div className={`meta-computer-body ${isMetaErr ? 'shake-error' : ''}`}>
              {/* Collected Coordinates */}
              <div className="coords-strip">
                <div className={`coord-pill ${state.p3LogSafeSolved ? 'is-known' : ''}`}>
                  <span>LAT</span>
                  <strong>{state.p3LogSafeSolved ? '54' : '??'}</strong>
                </div>
                <div className={`coord-pill ${state.p4CardanSolved ? 'is-known' : ''}`}>
                  <span>LON</span>
                  <strong>{state.p4CardanSolved ? '18' : '??'}</strong>
                </div>
                <div className={`coord-pill ${state.p5PigpenSolved ? 'is-known' : ''}`}>
                  <span>{t('TIEFE', 'DEPTH')}</span>
                  <strong>{state.p5PigpenSolved ? '420' : '???'}</strong>
                </div>
              </div>

              {/* 7 System Status LEDs */}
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

              {/* 6-Digit Code Display & Numpad */}
              <div className="meta-slots-row">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className={`pin-slot ${state.p8MetaCodeSolved ? 'is-solved' : ''}`}>
                    {state.p8MetaCodeSolved ? ['7', '2', '4', '2', '3', '6'][i] : state.metaCodeInput[i] ?? '·'}
                  </div>
                ))}
              </div>

              <div className="meta-numpad">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    className="pin-key"
                    disabled={!sevenReady || state.p8MetaCodeSolved || state.metaCodeInput.length >= 6}
                    onClick={() => dispatch({ type: 'PRESS_META_DIGIT', digit: d, by: 'p1' })}
                  >
                    {d}
                  </button>
                ))}
                <button
                  type="button"
                  className="pin-key pin-fn"
                  disabled={state.p8MetaCodeSolved || state.metaCodeInput.length === 0}
                  onClick={() => dispatch({ type: 'BACKSPACE_META', by: 'p1' })}
                >
                  <Delete size={14} />
                </button>
                <button
                  type="button"
                  className="industrial-btn green-btn sm-btn"
                  disabled={!sevenReady || state.p8MetaCodeSolved || state.metaCodeInput.length < 6}
                  onClick={() => dispatch({ type: 'SUBMIT_META', by: 'p1' })}
                >
                  {state.p8MetaCodeSolved ? 'OK ✓' : 'GO'}
                </button>
              </div>
            </div>
          </section>

          {/* Synchronized Surface Finale */}
          <div style={{ position: 'absolute', left: 692, top: 476, width: 534, height: 206 }}>
            <SurfaceButton
              state={state}
              role="p1"
              isSolo={isSolo}
              onPress={() => dispatch({ type: 'PRESS_FINAL_SURFACE', role: 'p1', isSolo })}
            />
          </div>
        </>
      )}

      {/* =========================================================
          WALL 2 (RIGHT): CAPTAIN'S LOGBOOK + SAFE + CARDAN GRILLE + TRIM TARGET
         ========================================================= */}
      {view === 2 && (
        <>
          {/* Captain's Logbook (Puzzle 3) */}
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 590, height: 396 }}>
            <div className="abyss-title-bar">
              <span>{t('KAPITÄNS-LOGBUCH (SYSTEM 3)', "CAPTAIN'S LOGBOOK (SYSTEM 3)")}</span>
            </div>
            <div className="logbook-body">
              {CAPTAIN_LOG_ENTRIES.map((e) => (
                <div key={e.id} className="log-entry-row">
                  <span className="log-letter">{e.id}</span>
                  <p>{lang === 'en' ? (CAPTAIN_LOG_EN[e.id] ?? e.text) : e.text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Inclinometer / Trim Target (Puzzle 7) */}
          <section className="abyss-panel" style={{ left: 54, top: 480, width: 590, height: 202 }}>
            <div className="abyss-title-bar">
              <span>{t('KRÄNGUNGSMESSER · TRIMM-SOLLWERT (SYSTEM 7)', 'INCLINOMETER · TRIM TARGET (SYSTEM 7)')}</span>
              <span className={`mini-led ${state.p7TrimSolved ? 'led-green' : 'led-amber'}`} />
            </div>
            <div className="trim-target-body">
              <div className="trim-target-pair">
                <div className="tt-box">
                  <span>{t('BACKBORD (◀)', 'PORT (◀)')}</span>
                  <strong>{TARGET_PORT_WEIGHT} t</strong>
                </div>
                <div className="tt-box">
                  <span>{t('STEUERBORD (▶)', 'STARBOARD (▶)')}</span>
                  <strong>{TARGET_STARBOARD_WEIGHT} t</strong>
                </div>
              </div>
              <div className="abyss-strip">
                {t(
                  'Sicherheitsregel: 11 t und 9 t dürfen niemals auf derselben Seite liegen!',
                  'Safety rule: 11 t and 9 t must never be on the same side!'
                )}
              </div>
            </div>
          </section>

          {/* Captain's Safe (9743 - Puzzle 3) */}
          <section className="abyss-panel" style={{ left: 666, top: 66, width: 560, height: 242 }}>
            <div className="abyss-title-bar">
              <span>{t('🔊 KAPITÄNS-SAFE · KNOTEN-CODE (SYSTEM 3)', "🔊 CAPTAIN'S SAFE · KNOTS CODE (SYSTEM 3)")}</span>
              <span className={`mini-led ${state.p3LogSafeSolved ? 'led-green' : 'led-red'}`} />
            </div>
            <div className={`log-safe-body ${isLogErr ? 'shake-error' : ''}`}>
              <div className="pin-display-row">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className={`pin-slot ${state.p3LogSafeSolved ? 'is-solved' : ''}`}>
                    {state.p3LogSafeSolved ? ['9', '7', '4', '3'][i] : state.logSafeInput[i] ?? '·'}
                  </div>
                ))}
                <button
                  type="button"
                  className="code-clear-btn"
                  disabled={state.p3LogSafeSolved || state.logSafeInput.length === 0}
                  onClick={() => dispatch({ type: 'BACKSPACE_LOG', by: 'p1' })}
                >
                  <Delete size={14} />
                </button>
                <button
                  type="button"
                  className={`industrial-btn cyan-btn sm-btn ${state.p3LogSafeSolved ? 'is-done' : ''}`}
                  disabled={state.p3LogSafeSolved || state.logSafeInput.length < 4}
                  onClick={() => dispatch({ type: 'SUBMIT_LOG_SAFE', by: 'p1' })}
                >
                  {state.p3LogSafeSolved ? t('OFFEN ✓', 'OPEN ✓') : t('ÖFFNEN', 'OPEN')}
                </button>
              </div>
              <div className="log-numpad-row">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    className="pin-key"
                    disabled={state.p3LogSafeSolved || state.logSafeInput.length >= 4}
                    onClick={() => dispatch({ type: 'PRESS_LOG_DIGIT', digit: d, by: 'p1' })}
                  >
                    {d}
                  </button>
                ))}
              </div>
              {state.p3LogSafeSolved && (
                <div className="abyss-reward-tag">
                  {t('SAFE OFFEN: LAT = 54°N · 4×4-TEXTBLATT ENTHÜLLT!', 'SAFE OPEN: LAT = 54°N · 4×4 LETTER SHEET REVEALED!')}
                </div>
              )}
            </div>
          </section>

          {/* 4x4 Cardan Grille Table & Pneumatic Tube (Puzzle 4) */}
          <section className="abyss-panel" style={{ left: 666, top: 326, width: 560, height: 356 }}>
            <div className="abyss-title-bar">
              <span>{t('4×4-CARDAN-TISCH & ROHRPOST (SYSTEM 4)', '4×4 CARDAN TABLE & PNEUMATIC TUBE (SYSTEM 4)')}</span>
              <span className="abyss-pill">
                {state.cardanLocation === 'p1'
                  ? `${t('SCHABLONE', 'STENCIL')}: ${state.cardanRotation}°`
                  : t('KEINE SCHABLONE', 'NO STENCIL')}
              </span>
            </div>

            {!state.p3LogSafeSolved ? (
              <div className="abyss-offline-box">
                <strong>{t('BLATT IM KAPITÄNS-SAFE', "SHEET INSIDE CAPTAIN'S SAFE")}</strong>
                <span>{t('Öffne zuerst den Kapitäns-Safe darüber', "Open the Captain's Safe above first")}</span>
              </div>
            ) : (
              <div className="cardan-table-body">
                <div className="cardan-grid-4x4">
                  {CARDAN_GRID.map((row, r) =>
                    row.map((ch, c) => {
                      const hasStencil = state.cardanLocation === 'p1';
                      const isHole = holes.has(`${r}-${c}`);
                      return (
                        <div
                          key={`${r}-${c}`}
                          className={`cardan-cell ${hasStencil ? (isHole ? 'is-hole' : 'is-masked') : ''}`}
                        >
                          {ch}
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="cardan-ctrl-col">
                  {state.cardanLocation === 'p1' ? (
                    <>
                      <button
                        type="button"
                        className="industrial-btn amber-btn full-w"
                        onClick={() => dispatch({ type: 'ROTATE_CARDAN', by: 'p1' })}
                      >
                        <RotateCw size={15} /> {t('90° DREHEN', 'ROTATE 90°')} ({state.cardanRotation}°)
                      </button>
                      <p className="cardan-note">
                        {t(
                          'Drehe die Lochschablone, bis die 4 sichtbaren Buchstaben von oben nach unten ein Wort bilden!',
                          'Rotate the perforated stencil until the 4 visible letters spell a word (homeport) from top to bottom!'
                        )}
                      </p>
                      <button
                        type="button"
                        className="industrial-btn slate-btn sm-btn full-w"
                        onClick={() => dispatch({ type: 'SEND_CARDAN', from: 'p1' })}
                      >
                        <ArrowRightLeft size={13} /> {t('ZURÜCK PER ROHRPOST', 'RETURN VIA TUBE')}
                      </button>
                    </>
                  ) : (
                    <div className="cardan-wait">
                      <strong>{t('4×4-BUCHSTABENFELD', '4×4 LETTER GRID')}</strong>
                      {lang === 'en' ? (
                        <p>
                          Waiting for the <strong>Cardan stencil</strong> via pneumatic tube from the Engine Room (Right)!
                        </p>
                      ) : (
                        <p>
                          Warte auf die <strong>Cardan-Lochschablone</strong> per Rohrpost aus dem Maschinenraum (Rechts)!
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
