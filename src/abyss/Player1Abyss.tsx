import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Delete, RotateCw, ArrowRightLeft } from 'lucide-react';
import {
  CAPTAIN_LOG_ENTRIES,
  CARDAN_BASE_HOLES,
  CARDAN_GRID,
  PIGPEN_CLUE_LETTERS,
  SONAR_COLS,
  SONAR_MAP,
  SONAR_ROWS,
  TARGET_MANOMETERS,
  TARGET_PORT_WEIGHT,
  TARGET_STARBOARD_WEIGHT,
} from './constants';
import { allSevenSystemsSolved } from './engine';
import { PigpenGlyph } from './PigpenGlyphs';
import { SurfaceButton } from './SurfaceButton';
import { AbyssAction, AbyssState, AbyssView } from './types';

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
  const [view, setView] = useState<AbyssView>(1); // Start on Center Bridge!
  const [isLogErr, setIsLogErr] = useState(false);
  const [isPigpenErr, setIsPigpenErr] = useState(false);
  const [isMetaErr, setIsMetaErr] = useState(false);
  const [isSonarHit, setIsSonarHit] = useState(false);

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

  const sonarActive = state.p2ReactorSolved && state.p5PigpenSolved;
  const sevenReady = allSevenSystemsSolved(state);
  const holes = getRotatedHoles(state.cardanRotation);

  const views = [
    { id: 0 as AbyssView, label: '1. SONAR & KARTE', badge: state.p6SonarSolved ? '✓' : '' },
    { id: 1 as AbyssView, label: '2. STEUERPULT', badge: state.p8MetaCodeSolved ? '✓' : '' },
    { id: 2 as AbyssView, label: '3. KAPITÄNS-KABINE', badge: state.p3LogSafeSolved ? '✓' : '' },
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

      {/* Side Quick-Turn Chevrons */}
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
          WALL 0 (LEFT): SONAR 5x5 + PRESSURE TARGETS + PIGPEN PLAQUE
         ========================================================= */}
      {view === 0 && (
        <>
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 620, height: 616 }}>
            <div className="abyss-title-bar">
              <span>SONAR-RIFFKARTE (A1–E5)</span>
              <span className="abyss-pill">
                {state.p6SonarSolved
                  ? 'KURS PROGRAMMIERT ✓'
                  : sonarActive
                    ? `POS: ${SONAR_COLS[state.subPos.x]}${SONAR_ROWS[state.subPos.y]} · BOJEN: ${state.buoysCollected}/3`
                    : 'OFFLINE'}
              </span>
            </div>

            {!sonarActive ? (
              <div className="abyss-offline-box">
                <strong>SONAR INAKTIV</strong>
                <span>Benötigt Reaktor-Hauptstrom &amp; freigegebene Tiefen-Peilung</span>
              </div>
            ) : (
              <div className={`sonar-screen-wrap ${isSonarHit ? 'shake-error' : ''}`}>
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
                            {isReef && <span className="reef-mark">▲ RIFF</span>}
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
                    ? 'AUFTAUCH-PUNKT E1 ERREICHT ✓'
                    : isSonarHit
                      ? 'RIFF-KOLLISION! ZURÜCK AUF START A5'
                      : 'Ruder-Steuerung & Bojen-Ziele liegen im Maschinenraum (Links)'}
                </div>
              </div>
            )}
          </section>

          {/* Pressure Targets Plate (Puzzle 1) */}
          <section className="abyss-panel" style={{ left: 696, top: 66, width: 530, height: 292 }}>
            <div className="abyss-title-bar">
              <span>TIEFENDRUCK-SOLLWERTE (SYSTEM 1)</span>
              <span className={`mini-led ${state.p1ValvesSolved ? 'led-green' : 'led-amber'}`} />
            </div>
            <div className="abyss-plate-body">
              <div className="pressure-targets-grid">
                <div className="pt-card">
                  <span>M1 · BUG</span>
                  <strong>{TARGET_MANOMETERS.m1} bar</strong>
                </div>
                <div className="pt-card">
                  <span>M2 · MITTE</span>
                  <strong>{TARGET_MANOMETERS.m2} bar</strong>
                </div>
                <div className="pt-card">
                  <span>M3 · HECK</span>
                  <strong>{TARGET_MANOMETERS.m3} bar</strong>
                </div>
              </div>
              <div className="abyss-engraving">
                <strong>HYDRAULIK-VORSCHRIFT:</strong>
                <p>
                  Alle 4 Druckventile (V1–V4 im Maschinenraum) müssen auf <strong>verschiedenen Stufen zwischen 1 und 5</strong> stehen (kein Ventil auf 0).
                </p>
              </div>
            </div>
          </section>

          {/* Corroded Pigpen Wall Plaque (Puzzle 5) */}
          <section className="abyss-panel" style={{ left: 696, top: 380, width: 530, height: 302 }}>
            <div className="abyss-title-bar">
              <span>KORRODIERTE STAHLPLAKETTE (SYSTEM 5)</span>
              <span className={`mini-led ${state.p5PigpenSolved ? 'led-green' : 'led-amber'}`} />
            </div>
            <div className="pigpen-plaque-body">
              <div className="pigpen-symbols-row">
                {PIGPEN_CLUE_LETTERS.map((ch, idx) => (
                  <div key={idx} className="pigpen-tile">
                    <span className="pigpen-idx">{idx + 1}</span>
                    <PigpenGlyph letter={ch} size={46} color="#7dd3fc" />
                  </div>
                ))}
              </div>
              <div className="abyss-strip">
                Eingabe auf Brücke Mitte (5-Zeichen A–Z-Schloss)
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
          {/* Boolean Reactor Logic Schematic (Puzzle 2) */}
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 616, height: 286 }}>
            <div className="abyss-title-bar">
              <span>REAKTOR-SCHALTPLAN · LOGIK-GATTER (SYSTEM 2)</span>
              <span className={`mini-led ${state.p2ReactorSolved ? 'led-green' : 'led-amber'}`} />
            </div>
            <div className="schematic-body">
              <div className="gate-formula-grid">
                <div className="gate-card">
                  <span className="gate-out">Q1</span>
                  <code>A  AND  (NOT B)</code>
                </div>
                <div className="gate-card">
                  <span className="gate-out">Q2</span>
                  <code>B  XOR  C</code>
                </div>
                <div className="gate-card">
                  <span className="gate-out">Q3</span>
                  <code>(C AND D)  XOR  E</code>
                </div>
                <div className="gate-card">
                  <span className="gate-out">Q4</span>
                  <code>(NOT D)  AND  (NOT F)</code>
                </div>
              </div>
              <div className="abyss-engraving">
                <strong>ZÜND-BEDINGUNG (SCHALTER A–F IM MASCHINENRAUM):</strong>
                <p>
                  Alle 4 Ausgänge <strong>Q1–Q4 = 1 (GRÜN)</strong> und exakt <strong>3 der 6 Schalter</strong> auf EIN.
                  <em> (XOR = 1, wenn genau einer der beiden Eingänge 1 ist.)</em>
                </p>
              </div>
            </div>
          </section>

          {/* Full A-Z Pigpen Lock (ORKAN - Puzzle 5) */}
          <section className="abyss-panel" style={{ left: 54, top: 372, width: 616, height: 310 }}>
            <div className="abyss-title-bar">
              <span>TIEFEN-PEILUNG · CODEWORT (SYSTEM 5)</span>
              <span className={`mini-led ${state.p5PigpenSolved ? 'led-green' : 'led-red'}`} />
            </div>
            <div className={`abyss-az-body ${isPigpenErr ? 'shake-error' : ''}`}>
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
                  {state.p5PigpenSolved ? 'OK ✓' : 'PRÜFEN'}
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
                <div className="abyss-reward-tag">FREIGESCHALTET: TIEFE = 420 m · SONAR AKTIV!</div>
              )}
            </div>
          </section>

          {/* Meta Surface Coordinates & 6-Digit Terminal (Puzzle 8) */}
          <section className="abyss-panel" style={{ left: 692, top: 66, width: 534, height: 392 }}>
            <div className="abyss-title-bar">
              <span>AUFTAUCH-COMPUTER · META-CODE (SYSTEM 8)</span>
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
                  <span>TIEFE</span>
                  <strong>{state.p5PigpenSolved ? '420' : '???'}</strong>
                </div>
              </div>

              {/* 7 System Status LEDs */}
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
              <span>KAPITÄNS-LOGBUCH (SYSTEM 3)</span>
            </div>
            <div className="logbook-body">
              {CAPTAIN_LOG_ENTRIES.map((e) => (
                <div key={e.id} className="log-entry-row">
                  <span className="log-letter">{e.id}</span>
                  <p>{e.text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Inclinometer / Trim Target (Puzzle 7) */}
          <section className="abyss-panel" style={{ left: 54, top: 480, width: 590, height: 202 }}>
            <div className="abyss-title-bar">
              <span>KRÄNGUNGSMESSER · TRIMM-SOLLWERT (SYSTEM 7)</span>
              <span className={`mini-led ${state.p7TrimSolved ? 'led-green' : 'led-amber'}`} />
            </div>
            <div className="trim-target-body">
              <div className="trim-target-pair">
                <div className="tt-box">
                  <span>BACKBORD (◀)</span>
                  <strong>{TARGET_PORT_WEIGHT} t</strong>
                </div>
                <div className="tt-box">
                  <span>STEUERBORD (▶)</span>
                  <strong>{TARGET_STARBOARD_WEIGHT} t</strong>
                </div>
              </div>
              <div className="abyss-strip">
                Sicherheitsregel: 11 t und 9 t dürfen niemals auf derselben Seite liegen!
              </div>
            </div>
          </section>

          {/* Captain's Safe (9743 - Puzzle 3) */}
          <section className="abyss-panel" style={{ left: 666, top: 66, width: 560, height: 242 }}>
            <div className="abyss-title-bar">
              <span>🔊 KAPITÄNS-SAFE · KNOTEN-CODE (SYSTEM 3)</span>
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
                  {state.p3LogSafeSolved ? 'OFFEN ✓' : 'ÖFFNEN'}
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
                <div className="abyss-reward-tag">SAFE OFFEN: LAT = 54°N · 4×4-TEXTBLATT ENTHÜLLT!</div>
              )}
            </div>
          </section>

          {/* 4x4 Cardan Grille Table & Pneumatic Tube (Puzzle 4) */}
          <section className="abyss-panel" style={{ left: 666, top: 326, width: 560, height: 356 }}>
            <div className="abyss-title-bar">
              <span>4×4-CARDAN-TISCH &amp; ROHRPOST (SYSTEM 4)</span>
              <span className="abyss-pill">
                {state.cardanLocation === 'p1' ? `SCHABLONE: ${state.cardanRotation}°` : 'KEINE SCHABLONE'}
              </span>
            </div>

            {!state.p3LogSafeSolved ? (
              <div className="abyss-offline-box">
                <strong>BLATT IM KAPITÄNS-SAFE</strong>
                <span>Öffne zuerst den Kapitäns-Safe darüber</span>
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
                        <RotateCw size={15} /> 90° DREHEN ({state.cardanRotation}°)
                      </button>
                      <p className="cardan-note">
                        Drehe die Lochschablone, bis die 4 sichtbaren Buchstaben von oben nach unten ein Wort bilden!
                      </p>
                      <button
                        type="button"
                        className="industrial-btn slate-btn sm-btn full-w"
                        onClick={() => dispatch({ type: 'SEND_CARDAN', from: 'p1' })}
                      >
                        <ArrowRightLeft size={13} /> ZURÜCK PER ROHRPOST
                      </button>
                    </>
                  ) : (
                    <div className="cardan-wait">
                      <strong>4×4-BUCHSTABENFELD</strong>
                      <p>
                        Warte auf die <strong>Cardan-Lochschablone</strong> per Rohrpost aus dem Maschinenraum (Rechts)!
                      </p>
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
