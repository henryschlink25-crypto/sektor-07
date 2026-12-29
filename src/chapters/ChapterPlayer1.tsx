import React, { useEffect, useState } from 'react';
import {
  ArrowRightLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Delete,
  RotateCw,
} from 'lucide-react';
import { useLang } from '../i18n/lang';
import { allSevenChapterSolved, CHAPTER_CONFIGS } from './chapterEngine';
import { ChapterFinaleButton } from './ChapterFinaleButton';
import { getLocalizedChapterConfig, translateOptionLabel } from './chaptersEn';
import { ChapterAction, ChapterState, ChapterView } from './chapterTypes';

interface ChapterPlayer1Props {
  state: ChapterState;
  isSolo: boolean;
  dispatch: (action: ChapterAction) => void;
}

const COLS = ['A', 'B', 'C', 'D', 'E'] as const;
const ROWS = ['1', '2', '3', '4', '5'] as const;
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
const POLYBIUS_ROWS = [
  ['A', 'B', 'C', 'D', 'E'],
  ['F', 'G', 'H', 'I/J', 'K'],
  ['L', 'M', 'N', 'O', 'P'],
  ['Q', 'R', 'S', 'T', 'U'],
  ['V', 'W', 'X', 'Y', 'Z'],
];

function getRotatedHoles(base: [number, number][], rot: 0 | 90 | 180 | 270): Set<string> {
  const set = new Set<string>();
  for (const [r, c] of base) {
    let nr = r;
    let nc = c;
    if (rot === 90) { nr = c; nc = 3 - r; }
    else if (rot === 180) { nr = 3 - r; nc = 3 - c; }
    else if (rot === 270) { nr = 3 - c; nc = r; }
    set.add(`${nr}-${nc}`);
  }
  return set;
}

export const ChapterPlayer1: React.FC<ChapterPlayer1Props> = ({ state, isSolo, dispatch }) => {
  const { lang, t } = useLang();
  const cfg = getLocalizedChapterConfig(CHAPTER_CONFIGS[state.scenario], lang);
  const keyRows = lang === 'en' ? QWERTY_ROWS : QWERTZ_ROWS;
  const [view, setView] = useState<ChapterView>(1);
  const [err3, setErr3] = useState(false);
  const [err4, setErr4] = useState(false);
  const [err5, setErr5] = useState(false);
  const [errMeta, setErrMeta] = useState(false);
  const [hitNav, setHitNav] = useState(false);

  useEffect(() => {
    if (!state.sys3ErrorAt) { setErr3(false); return; }
    setErr3(true);
    const id = window.setTimeout(() => setErr3(false), 1500);
    return () => window.clearTimeout(id);
  }, [state.sys3ErrorAt]);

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
    if (!state.metaErrorAt) { setErrMeta(false); return; }
    setErrMeta(true);
    const id = window.setTimeout(() => setErrMeta(false), 1500);
    return () => window.clearTimeout(id);
  }, [state.metaErrorAt]);

  useEffect(() => {
    if (!state.navHitAt) { setHitNav(false); return; }
    setHitNav(true);
    const id = window.setTimeout(() => setHitNav(false), 1500);
    return () => window.clearTimeout(id);
  }, [state.navHitAt]);

  const navActive =
    cfg.id === 'express'
      ? state.sys4Solved && state.sys5Solved
      : state.sys2Solved && state.sys5Solved;

  const sevenReady = allSevenChapterSolved(state);

  const isFragKnown = (key: 'sys1' | 'sys3' | 'sys4' | 'sys5') => {
    if (key === 'sys1') return state.sys1Solved;
    if (key === 'sys3') return state.sys3Solved;
    if (key === 'sys4') return state.sys4Solved;
    return state.sys5Solved;
  };

  // Which A-Z lock lives on P1 Center (Bottom-Left): Sys4 for Express (DAMPF), Sys5 for Sternwarte/Orbital (KOMET/ORBIT)
  const centerLockIsSys4 = cfg.sys4.lockOn === 'p1';
  const centerLockSolved = centerLockIsSys4 ? state.sys4Solved : state.sys5Solved;
  const centerLockInput = centerLockIsSys4 ? state.sys4Word : state.sys5Word;
  const centerLockTarget = centerLockIsSys4 ? cfg.sys4.targetWord : cfg.sys5.targetWord;
  const centerLockTitle = centerLockIsSys4
    ? `${cfg.sys4.titleP1.split('(')[0].trim()} · ${t('CODEWORT', 'CODEWORD')} (SYSTEM 4)`
    : cfg.sys5.titleLock;
  const centerLockReward = centerLockIsSys4 ? cfg.sys4.rewardText : cfg.sys5.rewardText;
  const centerLockErr = centerLockIsSys4 ? err4 : err5;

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
          {cfg.p1Walls.map((lbl, idx) => (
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
          WALL 0 (LEFT): 5x5 MAP + SYS 1 TARGETS/TIMETABLE + SYS 5 CLUE/KEY
         ========================================================= */}
      {view === 0 && (
        <>
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 620, height: 616 }}>
            <div className="abyss-title-bar">
              <span>{cfg.sys6.titleMap}</span>
              <span className="abyss-pill">
                {state.sys6Solved
                  ? t('ZIEL ERREICHT ✓', 'TARGET REACHED ✓')
                  : navActive
                    ? `POS: ${COLS[state.navPos.x]}${ROWS[state.navPos.y]} · ${t('PUNKTE', 'POINTS')}: ${state.waypointsCollected}/3`
                    : 'OFFLINE'}
              </span>
            </div>
            {!navActive ? (
              <div className="abyss-offline-box">
                <strong>{t('KARTE INAKTIV', 'MAP INACTIVE')}</strong>
                <span>
                  {cfg.id === 'express'
                    ? t('Benötigt Lochkarte (4) & Brems-Freigabe (5)', 'Requires Punch Card (4) & Brake Release (5)')
                    : t('Benötigt Hauptsystem (2) & Codewort (5)', 'Requires Main System (2) & Codeword (5)')}
                </span>
              </div>
            ) : (
              <div className={`sonar-screen-wrap ${hitNav ? 'shake-error' : ''}`}>
                <div className="sonar-grid-header">
                  <span />
                  {COLS.map((c) => <span key={c}>{c}</span>)}
                </div>
                <div className="sonar-grid-body">
                  {ROWS.map((r, y) => (
                    <div key={r} className="sonar-row">
                      <span className="sonar-row-lbl">{r}</span>
                      {COLS.map((c, x) => {
                        const cell = cfg.sys6.map[y][x];
                        const isHere = state.navPos.x === x && state.navPos.y === y;
                        const isObs = cell === 'obstacle';
                        return (
                          <div key={`${c}${r}`} className={`sonar-cell ${isObs ? 'is-reef' : ''} ${isHere ? 'is-sub' : ''}`}>
                            {isObs && <span className="reef-mark">{cfg.sys6.obstacleLabel}</span>}
                            {isHere && <span className="sub-icon">{cfg.sys6.vehicleEmoji}</span>}
                            {!isObs && !isHere && <span className="sonar-coord-faint">{c}{r}</span>}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
                <div className={`abyss-strip ${hitNav ? 'is-error' : ''}`}>
                  {state.sys6Solved
                    ? t('ROUTE VOLLSTÄNDIG ABGEFAHREN ✓', 'ROUTE FULLY COMPLETED ✓')
                    : hitNav
                      ? `${t('HINDERNIS! ZURÜCK AUF START', 'OBSTACLE! BACK TO START')} ${cfg.sys6.startCoord}`
                      : t(
                          `Steuerung & Ziel-Koordinaten liegen bei ${cfg.p2Name} (Wand 1)`,
                          `Controls & target coordinates are at ${cfg.p2Name} (Wall 1)`
                        )}
                </div>
              </div>
            )}
          </section>

          {/* Top-Right: System 1 Timetable OR Equation Targets */}
          <section className="abyss-panel" style={{ left: 696, top: 66, width: 530, height: 292 }}>
            <div className="abyss-title-bar">
              <span>{cfg.sys1.titleP1}</span>
              <span className={`mini-led ${state.sys1Solved ? 'led-green' : 'led-amber'}`} />
            </div>
            <div className="abyss-plate-body">
              {cfg.sys1.kind === 'timetable' ? (
                <div className="timetable-list">
                  {cfg.sys1.schedule.map((row) => (
                    <div key={row.route} className="tt-row-card">
                      <strong>{row.route}</strong>
                      <span>{row.detail}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <div className="pressure-targets-grid">
                    {cfg.sys1.gauges.map((g) => (
                      <div key={g.label} className="pt-card">
                        <span>{g.label}</span>
                        <strong>{g.target} {cfg.sys1.kind === 'equation' ? cfg.sys1.unit : ''}</strong>
                      </div>
                    ))}
                  </div>
                  <div className="abyss-engraving">
                    <strong>{t('VORSCHRIFT:', 'RULE:')}</strong>
                    <p>{cfg.sys1.ruleTextP1}</p>
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Bottom-Right: System 5 Polybius Table (Express) OR Cipher Clue Plaque (Sternwarte/Orbital) */}
          <section className="abyss-panel" style={{ left: 696, top: 380, width: 530, height: 302 }}>
            <div className="abyss-title-bar">
              <span>{cfg.sys5.keyOn === 'p1' ? cfg.sys5.titleKey : cfg.sys5.titleClue}</span>
              <span className={`mini-led ${state.sys5Solved ? 'led-green' : 'led-amber'}`} />
            </div>
            {cfg.sys5.kind === 'polybius' ? (
              <div className="polybius-wrap">
                <div className="poly-header">
                  <span />
                  {[1, 2, 3, 4, 5].map((n) => <span key={n}>{n}</span>)}
                </div>
                {POLYBIUS_ROWS.map((row, r) => (
                  <div key={r} className="poly-row">
                    <span className="poly-rlbl">{r + 1}</span>
                    {row.map((ch) => <span key={ch} className="poly-cell">{ch}</span>)}
                  </div>
                ))}
              </div>
            ) : (
              <div className="cipher-clue-display">
                <div className="big-cipher-box">{cfg.sys5.clueDisplay}</div>
                <div className="abyss-strip">{cfg.sys5.clueSub}</div>
              </div>
            )}
          </section>
        </>
      )}

      {/* =========================================================
          WALL 1 (CENTER): SYS 2 RULES/GATES/BINARY + A-Z LOCK + META FINALE
         ========================================================= */}
      {view === 1 && (
        <>
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 616, height: 286 }}>
            <div className="abyss-title-bar">
              <span>{cfg.sys2.titleP1}</span>
              <span className={`mini-led ${state.sys2Solved ? 'led-green' : 'led-amber'}`} />
            </div>
            <div className="schematic-body">
              {cfg.sys2.kind === 'switches-lr' ? (
                <ul className="chapter-rules-list">
                  {cfg.sys2.rulesP1.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              ) : cfg.sys2.kind === 'logic-gates' ? (
                <>
                  <div className="gate-formula-grid">
                    {cfg.sys2.gates.map((g, i) => (
                      <div key={i} className="gate-card">
                        <span className="gate-out">O{i + 1}</span>
                        <code>{g.split('=')[1].trim()}</code>
                      </div>
                    ))}
                  </div>
                  <div className="abyss-engraving">
                    <strong>{t('BEDINGUNG:', 'CONDITION:')}</strong>
                    <p>{cfg.sys2.conditionText}</p>
                  </div>
                </>
              ) : (
                <div className="binary-target-box">
                  <span>{t('ZIEL-DEZIMALWERT (6-BIT)', 'TARGET DECIMAL (6-BIT)')}</span>
                  <strong>{cfg.sys2.targetDecimal}</strong>
                  <p>{cfg.sys2.ruleTextP1}</p>
                </div>
              )}
            </div>
          </section>

          {/* Bottom-Left: Full A-Z Lock on P1 */}
          <section className="abyss-panel" style={{ left: 54, top: 372, width: 616, height: 310 }}>
            <div className="abyss-title-bar">
              <span>{centerLockTitle}</span>
              <span className={`mini-led ${centerLockSolved ? 'led-green' : 'led-red'}`} />
            </div>
            <div className={`abyss-az-body ${centerLockErr ? 'shake-error' : ''}`}>
              <div className="abyss-slots-row">
                {Array.from({ length: centerLockTarget.length }, (_, i) => (
                  <div key={i} className={`abyss-char-slot ${centerLockSolved ? 'is-solved' : ''}`}>
                    {centerLockSolved ? centerLockTarget[i] : centerLockInput[i] ?? '_'}
                  </div>
                ))}
                <button
                  type="button"
                  className="code-clear-btn"
                  disabled={centerLockSolved || centerLockInput.length === 0}
                  onClick={() => dispatch({ type: centerLockIsSys4 ? 'SYS4_BS' : 'SYS5_BS', by: 'p1' })}
                >
                  <Delete size={14} />
                </button>
                <button
                  type="button"
                  className={`industrial-btn cyan-btn sm-btn ${centerLockSolved ? 'is-done' : ''}`}
                  disabled={centerLockSolved || centerLockInput.length < centerLockTarget.length}
                  onClick={() => dispatch({ type: centerLockIsSys4 ? 'SYS4_SUBMIT' : 'SYS5_SUBMIT', by: 'p1' })}
                >
                  {centerLockSolved ? 'OK ✓' : t('PRÜFEN', 'CHECK')}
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
                        disabled={centerLockSolved || centerLockInput.length >= centerLockTarget.length}
                        onClick={() =>
                          dispatch({
                            type: centerLockIsSys4 ? 'SYS4_CHAR' : 'SYS5_CHAR',
                            char: ch,
                            by: 'p1',
                          })
                        }
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
              {centerLockSolved && <div className="abyss-reward-tag">{centerLockReward}</div>}
            </div>
          </section>

          {/* Meta Computer (System 8) */}
          <section className="abyss-panel" style={{ left: 692, top: 66, width: 534, height: 392 }}>
            <div className="abyss-title-bar">
              <span>{t('META-COMPUTER · FINALCODE (SYSTEM 8)', 'META-COMPUTER · FINAL CODE (SYSTEM 8)')}</span>
              <span className={`mini-led ${state.sys8Solved ? 'led-green' : sevenReady ? 'led-amber pulse' : 'led-red'}`} />
            </div>
            <div className={`meta-computer-body ${errMeta ? 'shake-error' : ''}`}>
              <div className="coords-strip">
                {cfg.sys8.fragments.map((f) => {
                  const known = isFragKnown(f.unlockedBy);
                  return (
                    <div key={f.label} className={`coord-pill ${known ? 'is-known' : ''}`}>
                      <span>{f.label}</span>
                      <strong>{known ? f.value : '??'}</strong>
                    </div>
                  );
                })}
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
              <div className="meta-slots-row">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className={`pin-slot ${state.sys8Solved ? 'is-solved' : ''}`}>
                    {state.sys8Solved ? cfg.sys8.targetMetaCode[i] : state.metaInput[i] ?? '·'}
                  </div>
                ))}
              </div>
              <div className="meta-numpad">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    className="pin-key"
                    disabled={!sevenReady || state.sys8Solved || state.metaInput.length >= 6}
                    onClick={() => dispatch({ type: 'META_DIGIT', digit: d, by: 'p1' })}
                  >
                    {d}
                  </button>
                ))}
                <button
                  type="button"
                  className="pin-key pin-fn"
                  disabled={state.sys8Solved || state.metaInput.length === 0}
                  onClick={() => dispatch({ type: 'META_BS', by: 'p1' })}
                >
                  <Delete size={14} />
                </button>
                <button
                  type="button"
                  className="industrial-btn green-btn sm-btn"
                  disabled={!sevenReady || state.sys8Solved || state.metaInput.length < 6}
                  onClick={() => dispatch({ type: 'META_SUBMIT', by: 'p1' })}
                >
                  {state.sys8Solved ? 'OK ✓' : 'GO'}
                </button>
              </div>
            </div>
          </section>

          <div style={{ position: 'absolute', left: 692, top: 476, width: 534, height: 206 }}>
            <ChapterFinaleButton
              state={state}
              role="p1"
              isSolo={isSolo}
              onPress={() => dispatch({ type: 'PRESS_CHAPTER_FINALE', role: 'p1', isSolo })}
            />
          </div>
        </>
      )}

      {/* =========================================================
          WALL 2 (RIGHT): SYS 3 LOG/EINSTEIN + SYS 7 TARGET + SYS 4 STENCIL
         ========================================================= */}
      {view === 2 && (
        <>
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 590, height: 396 }}>
            <div className="abyss-title-bar">
              <span>{cfg.sys3.titleP1}</span>
              <span className={`mini-led ${state.sys3Solved ? 'led-green' : 'led-amber'}`} />
            </div>
            {cfg.sys3.kind === 'einstein-5' ? (
              <div className={`einstein-body ${err3 ? 'shake-error' : ''}`}>
                <ul className="chapter-rules-list compact">
                  {cfg.sys3.rulesP1.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
                <div className="einstein-slots-row">
                  {state.sys3Selects.map((val, idx) => (
                    <div key={idx} className="einstein-slot">
                      <span className="es-num">#{idx + 1}</span>
                      <button
                        type="button"
                        className="wheel-step-btn"
                        disabled={state.sys3Solved}
                        onClick={() => dispatch({ type: 'SYS3_CYCLE', slot: idx as 0 | 1 | 2 | 3 | 4, delta: -1, by: 'p1' })}
                      >
                        <ChevronUp size={15} />
                      </button>
                      <div className={`es-val ${state.sys3Solved ? 'is-solved' : ''}`}>
                        {translateOptionLabel(val, lang)}
                      </div>
                      <button
                        type="button"
                        className="wheel-step-btn"
                        disabled={state.sys3Solved}
                        onClick={() => dispatch({ type: 'SYS3_CYCLE', slot: idx as 0 | 1 | 2 | 3 | 4, delta: 1, by: 'p1' })}
                      >
                        <ChevronDown size={15} />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className={`industrial-btn amber-btn full-w ${state.sys3Solved ? 'is-done' : ''}`}
                  disabled={state.sys3Solved}
                  onClick={() => dispatch({ type: 'SYS3_SUBMIT', by: 'p1' })}
                >
                  {state.sys3Solved ? cfg.sys3.rewardText : t('MANIFEST PRÜFEN', 'CHECK MANIFEST')}
                </button>
              </div>
            ) : (
              <div className="logbook-body">
                {cfg.sys3.logEntries.map((e) => (
                  <div key={e.num} className="log-entry-row">
                    <span className="log-letter">#{e.num}</span>
                    <p>{e.text}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* System 7 Target (Boiler OR Balance) */}
          <section className="abyss-panel" style={{ left: 54, top: 480, width: 590, height: 202 }}>
            <div className="abyss-title-bar">
              <span>{cfg.sys7.titleP1}</span>
              <span className={`mini-led ${state.sys7Solved ? 'led-green' : 'led-amber'}`} />
            </div>
            <div className="trim-target-body">
              {cfg.sys7.kind === 'boiler-eq' ? (
                <>
                  <div className="pressure-targets-grid">
                    {cfg.sys7.gauges.map((g) => (
                      <div key={g.label} className="pt-card compact">
                        <span>{g.label}</span>
                        <strong>{g.target} {cfg.sys7.kind === 'boiler-eq' ? cfg.sys7.unit : ''}</strong>
                      </div>
                    ))}
                  </div>
                  <div className="abyss-strip">{cfg.sys7.ruleTextP1}</div>
                </>
              ) : (
                <>
                  <div className="trim-target-pair">
                    <div className="tt-box">
                      <span>{cfg.sys7.leftLabel} (◀)</span>
                      <strong>{cfg.sys7.targetLeft} {cfg.sys7.unit}</strong>
                    </div>
                    <div className="tt-box">
                      <span>{cfg.sys7.rightLabel} (▶)</span>
                      <strong>{cfg.sys7.targetRight} {cfg.sys7.unit}</strong>
                    </div>
                  </div>
                  <div className="abyss-strip">{cfg.sys7.ruleTextP1}</div>
                </>
              )}
            </div>
          </section>

          {/* Top-Right: Pulse Safe (Sternwarte/Orbital) OR Express Postschlitz Info */}
          <section className="abyss-panel" style={{ left: 666, top: 66, width: 560, height: 242 }}>
            <div className="abyss-title-bar">
              <span>{cfg.sys3.kind === 'pulse-safe' ? cfg.sys3.safeTitle : t('SCHLAFWAGEN · NOTIZFACH', 'SLEEPER CAR · NOTE TRAY')}</span>
              <span className={`mini-led ${state.sys3Solved ? 'led-green' : 'led-red'}`} />
            </div>
            {cfg.sys3.kind === 'pulse-safe' ? (
              <div className={`log-safe-body ${err3 ? 'shake-error' : ''}`}>
                <div className="pin-display-row">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className={`pin-slot ${state.sys3Solved ? 'is-solved' : ''}`}>
                      {state.sys3Solved ? cfg.sys3.kind === 'pulse-safe' && cfg.sys3.targetCode[i] : state.sys3Digits[i] ?? '·'}
                    </div>
                  ))}
                  <button
                    type="button"
                    className="code-clear-btn"
                    disabled={state.sys3Solved || state.sys3Digits.length === 0}
                    onClick={() => dispatch({ type: 'SYS3_BS', by: 'p1' })}
                  >
                    <Delete size={14} />
                  </button>
                  <button
                    type="button"
                    className={`industrial-btn cyan-btn sm-btn ${state.sys3Solved ? 'is-done' : ''}`}
                    disabled={state.sys3Solved || state.sys3Digits.length < 4}
                    onClick={() => dispatch({ type: 'SYS3_SUBMIT', by: 'p1' })}
                  >
                    {state.sys3Solved ? t('OFFEN ✓', 'OPEN ✓') : t('ÖFFNEN', 'OPEN')}
                  </button>
                </div>
                <div className="log-numpad-row">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
                    <button
                      key={d}
                      type="button"
                      className="pin-key"
                      disabled={state.sys3Solved || state.sys3Digits.length >= 4}
                      onClick={() => dispatch({ type: 'SYS3_DIGIT', digit: d, by: 'p1' })}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                {state.sys3Solved && <div className="abyss-reward-tag">{cfg.sys3.rewardText}</div>}
              </div>
            ) : (
              <div className="abyss-plate-body">
                <div className="abyss-engraving">
                  <strong>{t('EXPRESS-ARCHIV:', 'EXPRESS ARCHIVE:')}</strong>
                  <p>
                    {state.sys3Solved
                      ? t(
                          'Das Passagier-Manifest wurde bestätigt! Die 3×5-Buchstaben-Tabelle darunter ist jetzt offen – lasst euch die Schaffner-Lochkarte per Postschlitz senden!',
                          'The passenger manifest is confirmed! The 3×5 letter table below is now open — have the conductor punch card sent through the mail slot!'
                        )
                      : t(
                          'Löse zuerst das Passagier-Manifest links, um die versteckte 3×5-Lochzangen-Tabelle freizulegen.',
                          'Solve the passenger manifest on the left first to reveal the hidden 3×5 punch-ticket table.'
                        )}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Bottom-Right: System 4 Stencil Table (Punch Ticket 3x5 OR Cardan 4x4) */}
          <section className="abyss-panel" style={{ left: 666, top: 326, width: 560, height: 356 }}>
            <div className="abyss-title-bar">
              <span>{cfg.sys4.titleP1}</span>
              <span className="abyss-pill">
                {state.sys4ItemLoc === 'p1'
                  ? cfg.sys4.kind === 'cardan-4x4'
                    ? `${t('MASKE', 'MASK')}: ${state.sys4Rotation}°`
                    : t('LOCHKARTE AKTIV ✓', 'PUNCH CARD ACTIVE ✓')
                  : t('KEINE MASKE', 'NO MASK')}
              </span>
            </div>

            {!state.sys3Solved ? (
              <div className="abyss-offline-box">
                <strong>{t('TABELLE VERSCHLOSSEN', 'TABLE LOCKED')}</strong>
                <span>{t('Erst System 3 lösen', 'Solve System 3 first')}</span>
              </div>
            ) : cfg.sys4.kind === 'punch-ticket' ? (
              <div className="punch-table-body">
                <div className="punch-grid-3x5">
                  {cfg.sys4.letterGrid.map((row, r) =>
                    row.map((ch, c) => {
                      const hasTicket = state.sys4ItemLoc === 'p1';
                      const isPunched = cfg.sys4.kind === 'punch-ticket' && cfg.sys4.punches[c] === r;
                      return (
                        <div
                          key={`${r}-${c}`}
                          className={`cardan-cell ${hasTicket ? (isPunched ? 'is-hole' : 'is-masked') : ''}`}
                        >
                          {ch}
                        </div>
                      );
                    })
                  )}
                </div>
                <div className="abyss-strip">
                  {state.sys4ItemLoc === 'p1'
                    ? t(
                        'Lies die 5 gelochten Buchstaben von links nach rechts → Eingabe auf Schlafwagen Mitte!',
                        'Read the 5 punched letters from left to right → enter on Sleeper Car Center!'
                      )
                    : t(
                        `Warte auf ${cfg.sys4.transferName} aus dem Gepäckwagen (Wand 3)!`,
                        `Waiting for ${cfg.sys4.transferName} from Baggage Car (Wall 3)!`
                      )}
                </div>
              </div>
            ) : (
              <div className="cardan-table-body">
                <div className="cardan-grid-4x4">
                  {(() => {
                    const holes = getRotatedHoles(cfg.sys4.baseHoles, state.sys4Rotation);
                    return cfg.sys4.grid.map((row, r) =>
                      row.map((ch, c) => {
                        const hasMask = state.sys4ItemLoc === 'p1';
                        const isHole = holes.has(`${r}-${c}`);
                        return (
                          <div
                            key={`${r}-${c}`}
                            className={`cardan-cell ${hasMask ? (isHole ? 'is-hole' : 'is-masked') : ''}`}
                          >
                            {ch}
                          </div>
                        );
                      })
                    );
                  })()}
                </div>
                <div className="cardan-ctrl-col">
                  {state.sys4ItemLoc === 'p1' ? (
                    <>
                      <button
                        type="button"
                        className="industrial-btn amber-btn full-w"
                        onClick={() => dispatch({ type: 'SYS4_ROTATE', by: 'p1' })}
                      >
                        <RotateCw size={15} /> {t('90° DREHEN', 'ROTATE 90°')} ({state.sys4Rotation}°)
                      </button>
                      <p className="cardan-note">
                        {t(
                          `Drehe die Maske, bis die 4 sichtbaren Buchstaben ein klares Wort ergeben (Eingabe bei ${cfg.p2Name} Wand 3)!`,
                          `Rotate the mask until the 4 visible letters form a clear word (enter at ${cfg.p2Name} Wall 3)!`
                        )}
                      </p>
                      <button
                        type="button"
                        className="industrial-btn slate-btn sm-btn full-w"
                        onClick={() => dispatch({ type: 'SYS4_SEND', from: 'p1' })}
                      >
                        <ArrowRightLeft size={13} /> {t('ZURÜCK SENDEN', 'SEND BACK')}
                      </button>
                    </>
                  ) : (
                    <div className="cardan-wait">
                      <strong>{t('4×4-BUCHSTABENFELD', '4×4 LETTER GRID')}</strong>
                      <p>
                        {t(
                          `Warte auf ${cfg.sys4.transferName} von ${cfg.p2Name} (Wand 3)!`,
                          `Waiting for ${cfg.sys4.transferName} from ${cfg.p2Name} (Wall 3)!`
                        )}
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
