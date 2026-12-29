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
import { useLang } from '../i18n/lang';
import {
  allSevenChapterSolved,
  CHAPTER_CONFIGS,
  evalBinary6,
  evalCoupledEquation,
} from './chapterEngine';
import { ChapterFinaleButton } from './ChapterFinaleButton';
import { getLocalizedChapterConfig } from './chaptersEn';
import { ChapterAction, ChapterState, ChapterView } from './chapterTypes';

interface ChapterPlayer2Props {
  state: ChapterState;
  isSolo: boolean;
  dispatch: (action: ChapterAction) => void;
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

export const ChapterPlayer2: React.FC<ChapterPlayer2Props> = ({ state, isSolo, dispatch }) => {
  const { lang, t } = useLang();
  const cfg = getLocalizedChapterConfig(CHAPTER_CONFIGS[state.scenario], lang);
  const keyRows = lang === 'en' ? QWERTY_ROWS : QWERTZ_ROWS;
  const [view, setView] = useState<ChapterView>(1);
  const [err1, setErr1] = useState(false);
  const [err2, setErr2] = useState(false);
  const [err4, setErr4] = useState(false);
  const [err5, setErr5] = useState(false);
  const [err7, setErr7] = useState(false);

  // Audio/Blink Pulse Sender (for Sternwarte Foucault Pendulum & Orbital Beacon)
  const [playingPulseIdx, setPlayingPulseIdx] = useState<number | null>(null);
  const [pulseLampLit, setPulseLampLit] = useState(false);
  const pulseTimersRef = useRef<number[]>([]);

  const stopPulse = () => {
    pulseTimersRef.current.forEach((id) => window.clearTimeout(id));
    pulseTimersRef.current = [];
    setPlayingPulseIdx(null);
    setPulseLampLit(false);
  };

  useEffect(() => () => stopPulse(), []);

  const playPulseGroup = (idx: number, count: number) => {
    stopPulse();
    setPlayingPulseIdx(idx);
    let t = 50;
    for (let i = 0; i < count; i++) {
      const sId = window.setTimeout(() => {
        setPulseLampLit(true);
        bunkerAudio.playMorseTone(0.18);
      }, t);
      const eId = window.setTimeout(() => setPulseLampLit(false), t + 190);
      pulseTimersRef.current.push(sId, eId);
      t += 430;
    }
    const endId = window.setTimeout(() => {
      setPlayingPulseIdx(null);
      setPulseLampLit(false);
    }, t + 120);
    pulseTimersRef.current.push(endId);
  };

  useEffect(() => {
    if (!state.sys1ErrorAt) { setErr1(false); return; }
    setErr1(true);
    const id = window.setTimeout(() => setErr1(false), 1500);
    return () => window.clearTimeout(id);
  }, [state.sys1ErrorAt]);

  useEffect(() => {
    if (!state.sys2ErrorAt) { setErr2(false); return; }
    setErr2(true);
    const id = window.setTimeout(() => setErr2(false), 1500);
    return () => window.clearTimeout(id);
  }, [state.sys2ErrorAt]);

  useEffect(() => {
    if (!state.sys4ErrorAt) { setErr4(false); return; }
    setErr4(true);
    const id = window.setTimeout(() => setErr4(false), 1500);
    return () => window.clearTimeout(id);
  }, [state.sys4ErrorAt]);

  useEffect(() => {
    if (!state.sys5ErrorAt) { setErr5(false); return; }
    setErr5(true);
    const id = window.setTimeout(() => setErr5(false), 1500);
    return () => window.clearTimeout(id);
  }, [state.sys5ErrorAt]);

  useEffect(() => {
    if (!state.sys7ErrorAt) { setErr7(false); return; }
    setErr7(true);
    const id = window.setTimeout(() => setErr7(false), 1500);
    return () => window.clearTimeout(id);
  }, [state.sys7ErrorAt]);

  const navActive =
    cfg.id === 'express'
      ? state.sys4Solved && state.sys5Solved
      : state.sys2Solved && state.sys5Solved;

  const sevenReady = allSevenChapterSolved(state);

  return (
    <div className={`console-stage abyss-stage ${cfg.themeClass}`}>
      <div className="abyss-radar-bg" />

      {/* 3-Wall Nav */}
      <div className="abyss-wall-nav">
        <button
          type="button"
          className="wall-arrow-btn"
          disabled={view === 0}
          onClick={() => setView((v) => Math.max(0, v - 1) as ChapterView)}
        >
          <ChevronLeft size={18} />
        </button>
        <div className="wall-tabs">
          {cfg.p2Walls.map((lbl, idx) => (
            <button
              key={lbl}
              type="button"
              className={`wall-tab ${view === idx ? 'is-active' : ''}`}
              onClick={() => setView(idx as ChapterView)}
            >
              <span>{lbl}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="wall-arrow-btn"
          disabled={view === 2}
          onClick={() => setView((v) => Math.min(2, v + 1) as ChapterView)}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {view > 0 && (
        <button type="button" className="edge-turn-btn left" onClick={() => setView((v) => (v - 1) as ChapterView)}>
          <ChevronLeft size={26} />
        </button>
      )}
      {view < 2 && (
        <button type="button" className="edge-turn-btn right" onClick={() => setView((v) => (v + 1) as ChapterView)}>
          <ChevronRight size={26} />
        </button>
      )}

      {/* =========================================================
          WALL 0 (LEFT): SYS1 EQUATION (OR EXPRESS WEICHEN + KESSEL) & SYS6 STEERING
         ========================================================= */}
      {view === 0 && (
        <>
          {cfg.id === 'express' && cfg.sys2.kind === 'switches-lr' && cfg.sys7.kind === 'boiler-eq' ? (
            <>
              {/* Express Top-Left: 5 Track Switches W1-W5 (System 2) */}
              <section className="abyss-panel" style={{ left: 54, top: 66, width: 616, height: 256 }}>
                <div className="abyss-title-bar">
                  <span>{cfg.sys2.titleP2}</span>
                  <span className={`mini-led ${state.sys2Solved ? 'led-green' : 'led-amber'}`} />
                </div>
                <div className={`reactor-body ${err2 ? 'shake-error' : ''}`}>
                  <div className="lr-switches-row">
                    {cfg.sys2.labels.map((lbl, idx) => {
                      const isRight = state.sys2Bools[idx];
                      return (
                        <div key={lbl} className="lr-sw-unit">
                          <strong>{lbl}</strong>
                          <button
                            type="button"
                            className={`lr-btn ${isRight ? 'is-right' : 'is-left'}`}
                            disabled={state.sys2Solved}
                            onClick={() => dispatch({ type: 'SYS2_TOGGLE', index: idx, by: 'p2' })}
                          >
                            {isRight ? 'R ▶' : '◀ L'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    className={`industrial-btn green-btn full-w ${state.sys2Solved ? 'is-done' : ''}`}
                    disabled={state.sys2Solved}
                    onClick={() => dispatch({ type: 'SYS2_SUBMIT', by: 'p2' })}
                  >
                    {state.sys2Solved ? cfg.sys2.rewardText : t('WEICHEN SPERREN', 'LOCK SWITCHES')}
                  </button>
                </div>
              </section>

              {/* Express Bottom-Left: 4-Slider Boiler Equation (System 7) */}
              <section className="abyss-panel" style={{ left: 54, top: 340, width: 616, height: 342 }}>
                <div className="abyss-title-bar">
                  <span>{cfg.sys7.titleP2}</span>
                  <span className={`mini-led ${state.sys7Solved ? 'led-green' : 'led-amber'}`} />
                </div>
                <div className={`valves-panel-body compact-valves ${err7 ? 'shake-error' : ''}`}>
                  <div className="manometer-row">
                    {(() => {
                      const [g1, g2, g3] = evalCoupledEquation(state.sys7Vals);
                      return [g1, g2, g3].map((val, idx) => (
                        <div key={idx} className="manometer-card compact">
                          <span className="mano-lbl">{cfg.sys7.kind === 'boiler-eq' ? cfg.sys7.gauges[idx].label : ''}</span>
                          <strong className="compact-mano-val">{val} bar</strong>
                          <code className="mano-formula">{cfg.sys7.kind === 'boiler-eq' ? cfg.sys7.gauges[idx].formula : ''}</code>
                        </div>
                      ));
                    })()}
                  </div>
                  <div className="valves-grid">
                    {state.sys7Vals.map((val, idx) => (
                      <div key={idx} className="valve-unit compact">
                        <strong>S{idx + 1}</strong>
                        <div className="valve-wheel-row">
                          <button
                            type="button"
                            className="mini-step-btn"
                            disabled={state.sys7Solved || val <= 0}
                            onClick={() => dispatch({ type: 'SYS7_STEP', index: idx as 0 | 1 | 2 | 3, delta: -1, by: 'p2' })}
                          >
                            −
                          </button>
                          <span className="valve-num">{val}</span>
                          <button
                            type="button"
                            className="mini-step-btn"
                            disabled={state.sys7Solved || val >= 5}
                            onClick={() => dispatch({ type: 'SYS7_STEP', index: idx as 0 | 1 | 2 | 3, delta: 1, by: 'p2' })}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    className={`industrial-btn green-btn full-w sm-btn ${state.sys7Solved ? 'is-done' : ''}`}
                    disabled={state.sys7Solved}
                    onClick={() => dispatch({ type: 'SYS7_SUBMIT', by: 'p2' })}
                  >
                    {state.sys7Solved ? t('KESSEL STABIL ✓', 'BOILER STABLE ✓') : t('KESSEL-DRUCK PRÜFEN', 'CHECK BOILER PRESSURE')}
                  </button>
                </div>
              </section>
            </>
          ) : cfg.sys1.kind === 'equation' ? (
            /* Sternwarte & Orbital Left: System 1 Coupled Equation */
            <section className="abyss-panel" style={{ left: 54, top: 66, width: 616, height: 616 }}>
              <div className="abyss-title-bar">
                <span>{cfg.sys1.titleP2}</span>
                <span className={`mini-led ${state.sys1Solved ? 'led-green' : 'led-amber'}`} />
              </div>
              <div className={`valves-panel-body ${err1 ? 'shake-error' : ''}`}>
                <div className="manometer-row">
                  {(() => {
                    const [g1, g2, g3] = evalCoupledEquation(state.sys1Vals);
                    return [g1, g2, g3].map((val, idx) => (
                      <div key={idx} className="manometer-card">
                        <span className="mano-lbl">{cfg.sys1.kind === 'equation' ? cfg.sys1.gauges[idx].label : ''}</span>
                        <div className={`mano-dial ${state.sys1Solved ? 'is-ok' : ''}`}>
                          <strong>{val}</strong>
                          <small>{cfg.sys1.kind === 'equation' ? cfg.sys1.unit : ''}</small>
                        </div>
                        <code className="mano-formula">{cfg.sys1.kind === 'equation' ? cfg.sys1.gauges[idx].formula : ''}</code>
                      </div>
                    ));
                  })()}
                </div>
                <div className="valves-grid">
                  {state.sys1Vals.map((val, idx) => (
                    <div key={idx} className="valve-unit">
                      <strong>{cfg.sys1.kind === 'equation' ? `${cfg.sys1.controlLabel}${idx + 1}` : ''}</strong>
                      <div className="valve-wheel-row">
                        <button
                          type="button"
                          className="mini-step-btn"
                          disabled={state.sys1Solved || val <= 0}
                          onClick={() => dispatch({ type: 'SYS1_STEP', index: idx as 0 | 1 | 2 | 3, delta: -1, by: 'p2' })}
                        >
                          −
                        </button>
                        <span className="valve-num">{val}</span>
                        <button
                          type="button"
                          className="mini-step-btn"
                          disabled={state.sys1Solved || val >= 5}
                          onClick={() => dispatch({ type: 'SYS1_STEP', index: idx as 0 | 1 | 2 | 3, delta: 1, by: 'p2' })}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className={`industrial-btn green-btn full-w ${state.sys1Solved ? 'is-done' : ''}`}
                  disabled={state.sys1Solved}
                  onClick={() => dispatch({ type: 'SYS1_SUBMIT', by: 'p2' })}
                >
                  {state.sys1Solved ? cfg.sys1.rewardText : t('WERTE SPERREN', 'LOCK VALUES')}
                </button>
              </div>
            </section>
          ) : null}

          {/* Right: System 6 5x5 Steering & Waypoint List */}
          <section className="abyss-panel" style={{ left: 692, top: 66, width: 534, height: 616 }}>
            <div className="abyss-title-bar">
              <span>{cfg.sys6.titleSteer}</span>
              <span className="abyss-pill">
                {state.sys6Solved ? t('ZIEL ✓', 'GOAL ✓') : `${t('PUNKTE', 'POINTS')}: ${state.waypointsCollected}/3`}
              </span>
            </div>
            <div className="rudder-body">
              <div className="buoy-orders-card">
                <strong>
                  {t(`ZIEL-REIHENFOLGE (START: ${cfg.sys6.startCoord}):`, `TARGET ORDER (START: ${cfg.sys6.startCoord}):`)}
                </strong>
                <div className="buoy-steps">
                  {cfg.sys6.waypointLabels.map((lbl, idx) => {
                    const done = idx < 3 ? state.waypointsCollected > idx : state.sys6Solved;
                    return <span key={lbl} className={done ? 'is-done' : ''}>{lbl}</span>;
                  })}
                </div>
                <small>
                  {t(
                    `Hindernisse sind nur bei ${cfg.p1Name} (Wand 1) sichtbar!`,
                    `Obstacles are only visible at ${cfg.p1Name} (Wall 1)!`
                  )}
                </small>
              </div>
              {!navActive ? (
                <div className="abyss-offline-box compact">
                  <strong>{t('STEUERUNG GESPERRT', 'CONTROLS LOCKED')}</strong>
                  <span>
                    {cfg.id === 'express'
                      ? t('Benötigt Freigabe aus System 4 & 5', 'Requires clearance from System 4 & 5')
                      : t('Benötigt Freigabe aus System 2 & 5', 'Requires clearance from System 2 & 5')}
                  </span>
                </div>
              ) : (
                <div className="rudder-pad-wrap">
                  <button
                    type="button"
                    className="rudder-btn"
                    disabled={state.sys6Solved}
                    onClick={() => dispatch({ type: 'SYS6_STEER', dx: 0, dy: -1, by: 'p2' })}
                  >
                    <ArrowUp size={24} /> N
                  </button>
                  <div className="rudder-mid-row">
                    <button
                      type="button"
                      className="rudder-btn"
                      disabled={state.sys6Solved}
                      onClick={() => dispatch({ type: 'SYS6_STEER', dx: -1, dy: 0, by: 'p2' })}
                    >
                      <ArrowLeft size={24} /> W
                    </button>
                    <button
                      type="button"
                      className="rudder-reset-btn"
                      disabled={state.sys6Solved}
                      onClick={() => dispatch({ type: 'SYS6_RESET', by: 'p2' })}
                      title={t('Zurück auf Start', 'Reset to Start')}
                    >
                      <RotateCcw size={18} />
                    </button>
                    <button
                      type="button"
                      className="rudder-btn"
                      disabled={state.sys6Solved}
                      onClick={() => dispatch({ type: 'SYS6_STEER', dx: 1, dy: 0, by: 'p2' })}
                    >
                      <ArrowRight size={24} /> {t('O', 'E')}
                    </button>
                  </div>
                  <button
                    type="button"
                    className="rudder-btn"
                    disabled={state.sys6Solved}
                    onClick={() => dispatch({ type: 'SYS6_STEER', dx: 0, dy: 1, by: 'p2' })}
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
          WALL 1 (CENTER): SYS 2 / TELEGRAPH + PULSE + META FORMULA + FINALE
         ========================================================= */}
      {view === 1 && (
        <>
          {cfg.id === 'express' ? (
            <>
              {/* Express Top-Left: Polybius Telegraph Clue (System 5) */}
              <section className="abyss-panel" style={{ left: 54, top: 66, width: 616, height: 196 }}>
                <div className="abyss-title-bar">
                  <span>{cfg.sys5.titleClue}</span>
                  <span className={`mini-led ${state.sys2Solved ? 'led-green' : 'led-red'}`} />
                </div>
                {!state.sys2Solved ? (
                  <div className="abyss-offline-box compact">
                    <strong>{t('TELEGRAPH STUMM', 'TELEGRAPH SILENT')}</strong>
                    <span>{t('Erst Weichen-Stellwerk (Wand 1) sperren', 'Lock Track Switches (Wall 1) first')}</span>
                  </div>
                ) : (
                  <div className="cipher-clue-display compact">
                    <div className="big-cipher-box">{cfg.sys5.clueDisplay}</div>
                    <div className="abyss-strip">{cfg.sys5.clueSub}</div>
                  </div>
                )}
              </section>

              {/* Express Bottom-Left: Full A-Z Lock for NACHT (System 5) */}
              <section className="abyss-panel" style={{ left: 54, top: 280, width: 616, height: 402 }}>
                <div className="abyss-title-bar">
                  <span>{cfg.sys5.titleLock}</span>
                  <span className={`mini-led ${state.sys5Solved ? 'led-green' : 'led-red'}`} />
                </div>
                <div className={`abyss-az-body ${err5 ? 'shake-error' : ''}`}>
                  <div className="abyss-slots-row">
                    {Array.from({ length: cfg.sys5.targetWord.length }, (_, i) => (
                      <div key={i} className={`abyss-char-slot ${state.sys5Solved ? 'is-solved' : ''}`}>
                        {state.sys5Solved ? cfg.sys5.targetWord[i] : state.sys5Word[i] ?? '_'}
                      </div>
                    ))}
                    <button
                      type="button"
                      className="code-clear-btn"
                      disabled={state.sys5Solved || state.sys5Word.length === 0}
                      onClick={() => dispatch({ type: 'SYS5_BS', by: 'p2' })}
                    >
                      <Delete size={14} />
                    </button>
                    <button
                      type="button"
                      className={`industrial-btn cyan-btn sm-btn ${state.sys5Solved ? 'is-done' : ''}`}
                      disabled={state.sys5Solved || state.sys5Word.length < cfg.sys5.targetWord.length}
                      onClick={() => dispatch({ type: 'SYS5_SUBMIT', by: 'p2' })}
                    >
                      {state.sys5Solved ? 'OK ✓' : t('PRÜFEN', 'CHECK')}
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
                            disabled={state.sys5Solved || state.sys5Word.length >= cfg.sys5.targetWord.length}
                            onClick={() => dispatch({ type: 'SYS5_CHAR', char: ch, by: 'p2' })}
                          >
                            {ch}
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                  {state.sys5Solved && <div className="abyss-reward-tag">{cfg.sys5.rewardText}</div>}
                </div>
              </section>
            </>
          ) : (
            <>
              {/* Sternwarte (6 Logic Switches) / Orbital (6-Bit Binary Bus) */}
              <section className="abyss-panel" style={{ left: 54, top: 66, width: 616, height: 296 }}>
                <div className="abyss-title-bar">
                  <span>{cfg.sys2.titleP2}</span>
                  {cfg.sys2.kind === 'binary-6' && (
                    <span className="abyss-pill">{t('DEZIMAL', 'DECIMAL')}: {evalBinary6(state.sys2Bools)}</span>
                  )}
                </div>
                <div className={`reactor-body ${err2 ? 'shake-error' : ''}`}>
                  <div className="switch-bank compact-bank">
                    {state.sys2Bools.map((isOn, idx) => {
                      const lbl =
                        cfg.sys2.kind === 'logic-gates'
                          ? cfg.sys2.labels[idx]
                          : String([32, 16, 8, 4, 2, 1][idx]);
                      return (
                        <div key={idx} className="switch-unit">
                          <span className={`switch-led ${isOn ? 'is-on' : ''}`} />
                          <button
                            type="button"
                            className={`toggle-switch sm-toggle ${isOn ? 'is-up' : 'is-down'}`}
                            disabled={state.sys2Solved}
                            onClick={() => dispatch({ type: 'SYS2_TOGGLE', index: idx, by: 'p2' })}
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
                    className={`industrial-btn green-btn full-w ${state.sys2Solved ? 'is-done' : ''}`}
                    disabled={state.sys2Solved}
                    onClick={() => dispatch({ type: 'SYS2_SUBMIT', by: 'p2' })}
                  >
                    {state.sys2Solved ? cfg.sys2.rewardText : t('SCHALTUNG AKTIVIEREN', 'ACTIVATE CIRCUIT')}
                  </button>
                </div>
              </section>

              {/* Bottom-Left: Audio/Blink Pulse Sender (System 3 for Sternwarte/Orbital) */}
              {cfg.sys3.kind === 'pulse-safe' && (
                <section className="abyss-panel" style={{ left: 54, top: 382, width: 616, height: 300 }}>
                  <div className="abyss-title-bar">
                    <span>🔊 {cfg.sys3.titleP2}</span>
                    <span className={`mini-led ${state.sys2Solved ? 'led-green' : 'led-red'}`} />
                  </div>
                  {!state.sys2Solved ? (
                    <div className="abyss-offline-box compact">
                      <strong>{t('SIGNAL INAKTIV', 'SIGNAL INACTIVE')}</strong>
                      <span>{t('Erst System 2 (oben) aktivieren', 'Activate System 2 (above) first')}</span>
                    </div>
                  ) : (
                    <div className="hydrophone-body">
                      <div className="morse-lamp-row">
                        <div className={`morse-lamp ${pulseLampLit ? 'is-lit' : ''}`} />
                        <div className="morse-lamp-info">
                          <strong>
                            {playingPulseIdx !== null
                              ? t(
                                  `IMPULS-GRUPPE ${playingPulseIdx + 1} / 4 LÄUFT…`,
                                  `PULSE GROUP ${playingPulseIdx + 1} / 4 PLAYING…`
                                )
                              : t('BEREIT ZUM ZÄHLEN', 'READY TO COUNT')}
                          </strong>
                          <span>
                            {t(
                              `Zählt die Licht-/Ton-Impulse jeder Gruppe → Katalog/Log bei ${cfg.p1Name} (Wand 3)`,
                              `Count the light/sound pulses of each group → Catalog/Log at ${cfg.p1Name} (Wall 3)`
                            )}
                          </span>
                        </div>
                      </div>
                      <div className="morse-btn-grid">
                        {cfg.sys3.pulses.map((cnt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            className={`industrial-btn cyan-btn ${playingPulseIdx === idx ? 'pulse-glow' : ''}`}
                            onClick={() => playPulseGroup(idx, cnt)}
                          >
                            <Volume2 size={15} /> {t('GRUPPE', 'GROUP')} {idx + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              )}
            </>
          )}

          {/* Meta Formula Plaque (System 8) */}
          <section className="abyss-panel" style={{ left: 692, top: 66, width: 534, height: 392 }}>
            <div className="abyss-title-bar">
              <span>{t('META-FORMEL · FINALCODE (SYSTEM 8)', 'META-FORMULA · FINAL CODE (SYSTEM 8)')}</span>
              <span className={`mini-led ${sevenReady ? 'led-green' : 'led-amber'}`} />
            </div>
            <div className="meta-formula-body">
              <div className="formula-card">
                <strong>
                  {t(
                    `6-STELLIGER CODE (EINGABE BEI ${cfg.p1Name} MITTE):`,
                    `6-DIGIT CODE (ENTER AT ${cfg.p1Name} CENTER):`
                  )}
                </strong>
                {cfg.sys8.formulaRows.map((row) => (
                  <div key={row.digits} className="formula-row">
                    <span>{row.digits}:</span>
                    <code>{row.expr}</code>
                  </div>
                ))}
              </div>
              <div className="sys-leds-grid">
                {[
                  { n: cfg.topicLabels[0], ok: state.sys1Solved },
                  { n: cfg.topicLabels[1], ok: state.sys2Solved },
                  { n: cfg.topicLabels[2], ok: state.sys3Solved },
                  { n: cfg.topicLabels[3], ok: state.sys4Solved },
                  { n: cfg.topicLabels[4], ok: state.sys5Solved },
                  { n: cfg.topicLabels[5], ok: state.sys6Solved },
                  { n: cfg.topicLabels[6], ok: state.sys7Solved },
                ].map((s) => (
                  <span key={s.n} className={`sys-chip ${s.ok ? 'is-ok' : ''}`}>{s.n}</span>
                ))}
              </div>
            </div>
          </section>

          <div style={{ position: 'absolute', left: 692, top: 476, width: 534, height: 206 }}>
            <ChapterFinaleButton
              state={state}
              role="p2"
              isSolo={isSolo}
              onPress={() => dispatch({ type: 'PRESS_CHAPTER_FINALE', role: 'p2', isSolo })}
            />
          </div>
        </>
      )}

      {/* =========================================================
          WALL 2 (RIGHT): TRANSFER + LOCK + CIPHER KEY / EINSTEIN NOTES + BALANCE
         ========================================================= */}
      {view === 2 && (
        <>
          {cfg.id === 'express' && cfg.sys1.kind === 'timetable' && cfg.sys3.kind === 'einstein-5' ? (
            <>
              {/* Express Top-Left: System 1 Koffer-Safe (2135) */}
              <section className="abyss-panel" style={{ left: 54, top: 66, width: 586, height: 310 }}>
                <div className="abyss-title-bar">
                  <span>{cfg.sys1.titleP2}</span>
                  <span className={`mini-led ${state.sys1Solved ? 'led-green' : 'led-red'}`} />
                </div>
                <div className={`log-safe-body ${err1 ? 'shake-error' : ''}`}>
                  <div className="abyss-engraving">
                    <strong>{t('SCHAFFNER-ANWEISUNG:', 'CONDUCTOR INSTRUCTION:')}</strong>
                    <p>{cfg.sys1.ruleTextP2}</p>
                  </div>
                  <div className="pin-display-row">
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className={`pin-slot ${state.sys1Solved ? 'is-solved' : ''}`}>
                        {state.sys1Solved && cfg.sys1.kind === 'timetable'
                          ? cfg.sys1.targetCode[i]
                          : state.sys1Digits[i] ?? '·'}
                      </div>
                    ))}
                    <button
                      type="button"
                      className="code-clear-btn"
                      disabled={state.sys1Solved || state.sys1Digits.length === 0}
                      onClick={() => dispatch({ type: 'SYS1_BS', by: 'p2' })}
                    >
                      <Delete size={14} />
                    </button>
                    <button
                      type="button"
                      className={`industrial-btn amber-btn sm-btn ${state.sys1Solved ? 'is-done' : ''}`}
                      disabled={state.sys1Solved || state.sys1Digits.length < 4}
                      onClick={() => dispatch({ type: 'SYS1_SUBMIT', by: 'p2' })}
                    >
                      {state.sys1Solved ? t('OFFEN ✓', 'OPEN ✓') : t('ÖFFNEN', 'OPEN')}
                    </button>
                  </div>
                  <div className="log-numpad-row">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
                      <button
                        key={d}
                        type="button"
                        className="pin-key"
                        disabled={state.sys1Solved || state.sys1Digits.length >= 4}
                        onClick={() => dispatch({ type: 'SYS1_DIGIT', digit: d, by: 'p2' })}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                  {state.sys1Solved && <div className="abyss-reward-tag">{cfg.sys1.rewardText}</div>}
                </div>
              </section>

              {/* Express Bottom-Left: System 3 Schaffner Notes (Rules 4-5) */}
              <section className="abyss-panel" style={{ left: 54, top: 396, width: 586, height: 286 }}>
                <div className="abyss-title-bar">
                  <span>{cfg.sys3.titleP2}</span>
                </div>
                <div className="abyss-plate-body">
                  <ul className="chapter-rules-list">
                    {cfg.sys3.rulesP2.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
              </section>

              {/* Express Right: System 4 Postschlitz Transfer */}
              <section className="abyss-panel" style={{ left: 662, top: 66, width: 564, height: 616 }}>
                <div className="abyss-title-bar">
                  <span>{cfg.sys4.titleP2}</span>
                  <span className={`mini-led ${state.sys4ItemLoc !== 'locked' ? 'led-green' : 'led-red'}`} />
                </div>
                <div className="abyss-plate-body center-stack">
                  {state.sys4ItemLoc === 'locked' ? (
                    <div className="abyss-offline-box">
                      <strong>{t('KOFFER NOCH ZU', 'SUITCASE STILL LOCKED')}</strong>
                      <span>
                        {t(
                          'Öffne zuerst das Koffer-Zahlenschloss (System 1 links)',
                          'Open the suitcase combination lock first (System 1 on the left)'
                        )}
                      </span>
                    </div>
                  ) : state.sys4ItemLoc === 'p2' ? (
                    <div className="transfer-ready-card">
                      <strong>{t(`${cfg.sys4.transferName} gefunden!`, `${cfg.sys4.transferName} found!`)}</strong>
                      <p>
                        {t(
                          'Schiebe die gelochte Karte durch den Postschlitz in den Schlafwagen (Wand 3), um das 5-Buchstaben-Wort abzulesen!',
                          'Slide the punched card through the mail slot into the Sleeper Car (Wall 3) to read the 5-letter word!'
                        )}
                      </p>
                      <button
                        type="button"
                        className="industrial-btn cyan-btn"
                        onClick={() => dispatch({ type: 'SYS4_SEND', from: 'p2' })}
                      >
                        <ArrowRightLeft size={16} /> {t('PER POSTSCHLITZ → SCHLAFWAGEN', 'VIA MAIL SLOT → SLEEPER CAR')}
                      </button>
                    </div>
                  ) : (
                    <div className="transfer-ready-card is-sent">
                      <strong>
                        {t(`${cfg.sys4.transferName} im Schlafwagen ✓`, `${cfg.sys4.transferName} in Sleeper Car ✓`)}
                      </strong>
                      <p>
                        {t(
                          'Spieler 1 kann die Lochkarte jetzt auf die 3×5-Buchstaben-Tabelle legen!',
                          'Player 1 can now place the punch card onto the 3×5 letter table!'
                        )}
                      </p>
                    </div>
                  )}
                </div>
              </section>
            </>
          ) : (
            <>
              {/* Sternwarte & Orbital Top-Left: System 4 Transfer + Full A-Z Lock (MOND / MARS) */}
              <section className="abyss-panel" style={{ left: 54, top: 66, width: 586, height: 344 }}>
                <div className="abyss-title-bar">
                  <span>{cfg.sys4.titleP2}</span>
                  <span className={`mini-led ${state.sys4Solved ? 'led-green' : 'led-amber'}`} />
                </div>
                <div className={`kiel-panel-body ${err4 ? 'shake-error' : ''}`}>
                  <div className="rohrpost-bar">
                    {state.sys4ItemLoc === 'locked' ? (
                      <span>{t('Fach verriegelt (erst System 1 lösen)', 'Compartment locked (solve System 1 first)')}</span>
                    ) : state.sys4ItemLoc === 'p2' ? (
                      <>
                        <span>{t(`${cfg.sys4.transferName} bereit!`, `${cfg.sys4.transferName} ready!`)}</span>
                        <button
                          type="button"
                          className="industrial-btn cyan-btn sm-btn"
                          onClick={() => dispatch({ type: 'SYS4_SEND', from: 'p2' })}
                        >
                          <ArrowRightLeft size={13} />{' '}
                          {t(
                            `→ AN ${cfg.p1Name.replace(/\s*\(.*\)$/, '')} SENDEN`,
                            `→ SEND TO ${cfg.p1Name.replace(/\s*\(.*\)$/, '')}`
                          )}
                        </button>
                      </>
                    ) : (
                      <span className="rohr-sent">
                        {t(`${cfg.sys4.transferName} bei ${cfg.p1Name} ✓`, `${cfg.sys4.transferName} at ${cfg.p1Name} ✓`)}
                      </span>
                    )}
                  </div>

                  <div className="abyss-slots-row">
                    {Array.from({ length: cfg.sys4.targetWord.length }, (_, i) => (
                      <div key={i} className={`abyss-char-slot ${state.sys4Solved ? 'is-solved' : ''}`}>
                        {state.sys4Solved ? cfg.sys4.targetWord[i] : state.sys4Word[i] ?? '_'}
                      </div>
                    ))}
                    <button
                      type="button"
                      className="code-clear-btn"
                      disabled={state.sys4Solved || state.sys4Word.length === 0}
                      onClick={() => dispatch({ type: 'SYS4_BS', by: 'p2' })}
                    >
                      <Delete size={14} />
                    </button>
                    <button
                      type="button"
                      className={`industrial-btn amber-btn sm-btn ${state.sys4Solved ? 'is-done' : ''}`}
                      disabled={state.sys4Solved || state.sys4Word.length < cfg.sys4.targetWord.length}
                      onClick={() => dispatch({ type: 'SYS4_SUBMIT', by: 'p2' })}
                    >
                      {state.sys4Solved ? 'OK ✓' : t('PRÜFEN', 'CHECK')}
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
                            disabled={state.sys4Solved || state.sys4Word.length >= cfg.sys4.targetWord.length}
                            onClick={() => dispatch({ type: 'SYS4_CHAR', char: ch, by: 'p2' })}
                          >
                            {ch}
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                  {state.sys4Solved && <div className="abyss-reward-tag">{cfg.sys4.rewardText}</div>}
                </div>
              </section>

              {/* Bottom-Left: System 5 Cipher Key Table (Atbash OR Caesar -3, unlocked by System 4) */}
              <section className="abyss-panel" style={{ left: 54, top: 428, width: 586, height: 254 }}>
                <div className="abyss-title-bar">
                  <span>{cfg.sys5.titleKey}</span>
                  <span className={`mini-led ${state.sys4Solved ? 'led-green' : 'led-red'}`} />
                </div>
                {!state.sys4Solved ? (
                  <div className="abyss-offline-box compact">
                    <strong>{t('TAFEL VERRIEGELT', 'TABLE LOCKED')}</strong>
                    <span>{t('Erst Codewort (System 4 oben) eingeben', 'Enter codeword (System 4 above) first')}</span>
                  </div>
                ) : (
                  <div className="cipher-strip-panel">
                    <div className="caesar-strip-grid">
                      {ALPHABET.map((ch, idx) => {
                        const decoded =
                          cfg.sys5.kind === 'atbash'
                            ? ALPHABET[25 - idx]
                            : ALPHABET[(idx - 3 + 26) % 26];
                        return (
                          <div key={ch} className="caesar-cell">
                            <span className="cc-top">{ch}</span>
                            <span className="cc-bot">{decoded}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="abyss-strip">
                      {t(
                        'Oben: Geheim-Buchstabe · Unten: Klartext-Buchstabe',
                        'Top: Cipher Letter · Bottom: Plaintext Letter'
                      )}
                    </div>
                  </div>
                )}
              </section>

              {/* Right: System 7 7-Module Weight Balance */}
              {cfg.sys7.kind === 'balance-7' && (
                <section className="abyss-panel" style={{ left: 662, top: 66, width: 564, height: 616 }}>
                  <div className="abyss-title-bar">
                    <span>{cfg.sys7.titleP2}</span>
                    <span className={`mini-led ${state.sys7Solved ? 'led-green' : 'led-amber'}`} />
                  </div>
                  <div className={`trim-panel-body ${err7 ? 'shake-error' : ''}`}>
                    {(() => {
                      let lSum = 0;
                      let rSum = 0;
                      cfg.sys7.weights.forEach((w, i) => {
                        if (state.sys7Sides[i] === 'left') lSum += w;
                        else rSum += w;
                      });
                      return (
                        <div className="trim-sums-row">
                          <div className="trim-sum-box">
                            <span>◀ {cfg.sys7.leftLabel}</span>
                            <strong>{lSum} {cfg.sys7.unit}</strong>
                          </div>
                          <div className="trim-sum-box">
                            <span>{cfg.sys7.rightLabel} ▶</span>
                            <strong>{rSum} {cfg.sys7.unit}</strong>
                          </div>
                        </div>
                      );
                    })()}

                    <div className="trim-modules-grid">
                      {cfg.sys7.weights.map((w, idx) => {
                        const side = state.sys7Sides[idx];
                        return (
                          <button
                            key={w}
                            type="button"
                            className={`trim-mod-btn ${side === 'left' ? 'side-port' : 'side-starboard'}`}
                            disabled={state.sys7Solved}
                            onClick={() => dispatch({ type: 'SYS7_TOGGLE', index: idx, by: 'p2' })}
                          >
                            <strong>{w}</strong>
                            <small>{side === 'left' ? '◀ L' : 'R ▶'}</small>
                          </button>
                        );
                      })}
                    </div>

                    <div className="abyss-strip">
                      {t(
                        `Klicke ein Modul an, um es zwischen ${cfg.sys7.leftLabel} und ${cfg.sys7.rightLabel} zu wechseln.`,
                        `Click a module to move it between ${cfg.sys7.leftLabel} and ${cfg.sys7.rightLabel}.`
                      )}
                    </div>

                    <button
                      type="button"
                      className={`industrial-btn green-btn full-w ${state.sys7Solved ? 'is-done' : ''}`}
                      disabled={state.sys7Solved}
                      onClick={() => dispatch({ type: 'SYS7_SUBMIT', by: 'p2' })}
                    >
                      {state.sys7Solved ? t('BALANCE STABIL ✓', 'BALANCE STABLE ✓') : t('BALANCE SPERREN', 'LOCK BALANCE')}
                    </button>
                  </div>
                </section>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};
