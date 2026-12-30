import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, ChevronLeft, ChevronRight, Delete, Lock, Radio } from 'lucide-react';
import { SyncFinaleButton } from '../components/SyncFinaleButton';
import { TaskTimerBar } from '../components/TaskTimerBar';
import { bunkerAudio } from '../game/audio';
import { useLang } from '../i18n/lang';
import {
  allFiveExpressSolved,
  BOILER_TARGETS,
  CAR_META,
  countExpressSolved,
  EXPRESS_STAGE_CSS,
  getBoilerReadings,
  MORSE_ALPHABET,
  PASSENGER_LABELS,
  TARGET_CARS,
} from './engine';
import { ExpressAction, ExpressState, ExpressView } from './types';

interface Player2ExpressProps {
  state: ExpressState;
  isSolo: boolean;
  dispatch: (action: ExpressAction) => void;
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

export const Player2Express: React.FC<Player2ExpressProps> = ({ state, isSolo, dispatch }) => {
  const { lang, t } = useLang();
  const [view, setView] = useState<ExpressView>(1);
  const [errBoiler, setErrBoiler] = useState(false);
  const [errCabin, setErrCabin] = useState(false);
  const [errClock, setErrClock] = useState(false);
  const [errTelegraph, setErrTelegraph] = useState(false);
  const [errMeta, setErrMeta] = useState(false);
  const [pulseBlink, setPulseBlink] = useState(false);

  const prevSolvedRef = useRef<number>(countExpressSolved(state));

  useEffect(() => {
    const cur = countExpressSolved(state);
    if (cur > prevSolvedRef.current) {
      bunkerAudio.playChannelLock();
    }
    prevSolvedRef.current = cur;
  }, [state.sys1Solved, state.sys2Solved, state.sys3Solved, state.sys4Solved, state.sys5Solved, state.sys6Solved]);

  useEffect(() => {
    if (!state.telegraphLastPulseAt) return;
    setPulseBlink(true);
    const id = window.setTimeout(() => setPulseBlink(false), 380);
    return () => window.clearTimeout(id);
  }, [state.telegraphLastPulseAt]);

  useEffect(() => {
    if (!state.sys2ErrorAt) { setErrBoiler(false); return; }
    bunkerAudio.playError();
    setErrBoiler(true);
    const id = window.setTimeout(() => setErrBoiler(false), 1500);
    return () => window.clearTimeout(id);
  }, [state.sys2ErrorAt]);

  useEffect(() => {
    if (!state.sys3ErrorAt) { setErrCabin(false); return; }
    bunkerAudio.playError();
    setErrCabin(true);
    const id = window.setTimeout(() => setErrCabin(false), 1500);
    return () => window.clearTimeout(id);
  }, [state.sys3ErrorAt]);

  useEffect(() => {
    if (!state.sys4ErrorAt) { setErrClock(false); return; }
    bunkerAudio.playError();
    setErrClock(true);
    const id = window.setTimeout(() => setErrClock(false), 1500);
    return () => window.clearTimeout(id);
  }, [state.sys4ErrorAt]);

  useEffect(() => {
    if (!state.sys5ErrorAt) { setErrTelegraph(false); return; }
    bunkerAudio.playError();
    setErrTelegraph(true);
    const id = window.setTimeout(() => setErrTelegraph(false), 1500);
    return () => window.clearTimeout(id);
  }, [state.sys5ErrorAt]);

  useEffect(() => {
    if (!state.metaRightErrorAt) { setErrMeta(false); return; }
    bunkerAudio.playError();
    setErrMeta(true);
    const id = window.setTimeout(() => setErrMeta(false), 1500);
    return () => window.clearTimeout(id);
  }, [state.metaRightErrorAt]);

  const boiler = getBoilerReadings(state);
  const fiveReady = allFiveExpressSolved(state);
  const solvedCount = countExpressSolved(state);
  const keyRows = lang === 'en' ? QWERTY_ROWS : QWERTZ_ROWS;

  const handleTimeoutSys1 = useCallback(() => {
    bunkerAudio.playError();
    dispatch({ type: 'TIMEOUT_EXPRESS_SYS', sys: 1 });
  }, [dispatch]);

  const handleTimeoutSys2 = useCallback(() => {
    bunkerAudio.playError();
    dispatch({ type: 'TIMEOUT_EXPRESS_SYS', sys: 2 });
  }, [dispatch]);

  const handleTimeoutSys5 = useCallback(() => {
    bunkerAudio.playError();
    dispatch({ type: 'TIMEOUT_EXPRESS_SYS', sys: 5 });
  }, [dispatch]);

  const wall0Done = state.sys1Solved && state.sys2Solved;
  const wall1Done = state.sys4Solved && state.sys5Solved && state.sys6Solved;
  const wall2Done = state.sys3Solved;

  const views = [
    {
      id: 0 as ExpressView,
      label: t('1. RANGIER & KESSEL', '1. SHUNTING & BOILER'),
      badge: wall0Done ? '✓' : `${Number(state.sys1Solved) + Number(state.sys2Solved)}/2`,
    },
    {
      id: 1 as ExpressView,
      label: t('2. TELEGRAPH, UHR & BREMSE', '2. TELEGRAPH, CLOCK & BRAKE'),
      badge: wall1Done ? '✓' : `${Number(state.sys4Solved) + Number(state.sys5Solved) + Number(state.sys6Solved)}/3`,
    },
    {
      id: 2 as ExpressView,
      label: t('3. ABTEILE & ARCHIV', '3. CABINS & ARCHIVE'),
      badge: wall2Done ? '✓' : '0/1',
    },
  ];

  const leftDigits = state.metaLeftSolved ? '332' : state.metaLeftInput;
  const rightDigits = state.metaRightSolved ? '812' : state.metaRightInput;
  const telegraphDisplay = state.sys5Solved ? 'BERN' : state.telegraphInput;

  return (
    <div className="console-stage abyss-stage theme-express">
      <style>{EXPRESS_STAGE_CSS}</style>
      <div className="ex-deco-bg" />

      {/* 3-Wall Navigation Bar */}
      <div className="abyss-wall-nav">
        <button
          type="button"
          className="wall-arrow-btn"
          disabled={view === 0}
          onClick={() => setView((v) => Math.max(0, v - 1) as ExpressView)}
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
              <em className="tab-done" style={{ opacity: v.badge === '✓' ? 1 : 0.72, fontSize: 11 }}>
                {v.badge}
              </em>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="wall-arrow-btn"
          disabled={view === 2}
          onClick={() => setView((v) => Math.min(2, v + 1) as ExpressView)}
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
          onClick={() => setView((v) => (v - 1) as ExpressView)}
          title={t('Nach links drehen', 'Turn left')}
        >
          <ChevronLeft size={26} />
        </button>
      )}
      {view < 2 && (
        <button
          type="button"
          className="edge-turn-btn right"
          onClick={() => setView((v) => (v + 1) as ExpressView)}
          title={t('Nach rechts drehen', 'Turn right')}
        >
          <ChevronRight size={26} />
        </button>
      )}

      {/* =========================================================
          WALL 0: SYSTEM 1 (SHUNTING MANIFEST) + SYSTEM 2 (BOILER P2)
         ========================================================= */}
      {view === 0 && (
        <>
          {/* System 1: Split Waggon Shunting (P2 swaps 1↔2 and 3↔4, sees Target Manifest) */}
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 1172, height: 292 }}>
            <div className="abyss-title-bar">
              <span>{t('RANGIER-MANIFEST · GEPÄCKWAGEN-KUPPLUNGEN (SYSTEM 1)', 'SHUNTING MANIFEST · BAGGAGE COUPLERS (SYSTEM 1)')}</span>
              <span className="abyss-pill">
                {state.sys1Solved
                  ? t('GEKOPPELT ✓ · ZUG = 19', 'COUPLED ✓ · ZUG = 19')
                  : t('DEINE WEICHEN: (2↔3) & (4↔5)', 'YOUR SWITCHES: (2↔3) & (4↔5)')}
              </span>
            </div>

            <div className="ex-track-wrap">
              <TaskTimerBar
                startedAt={state.sys1TimerStartedAt}
                durationSec={40}
                isSolo={isSolo}
                solved={state.sys1Solved}
                timedOutAt={state.sys1TimedOutAt}
                onTimeout={handleTimeoutSys1}
              />

              <div className="ex-manifest-bar">
                <span>{t('ZIEL-REIHENFOLGE (MANIFEST):', 'TARGET ORDER (MANIFEST):')}</span>
                <span style={{ color: '#4ade80', fontWeight: 700, letterSpacing: '0.04em' }}>
                  {TARGET_CARS.map((c, i) => `${i + 1}. ${lang === 'en' ? CAR_META[c].shortEn : CAR_META[c].shortDe}`).join('  →  ')}
                </span>
              </div>

              <div className="ex-rail-line">
                {state.cars.map((carId, idx) => {
                  const meta = CAR_META[carId];
                  const canSwapAfter = idx === 1 || idx === 3;
                  const inRightSlot = carId === TARGET_CARS[idx];
                  return (
                    <React.Fragment key={`${carId}-${idx}`}>
                      <div className={`ex-car-card ${inRightSlot ? 'is-match' : ''}`}>
                        <span className="ex-car-slot">
                          #{idx + 1} {inRightSlot ? '✓' : ''}
                        </span>
                        <span className="ex-car-icon">{meta.icon}</span>
                        <span className="ex-car-code">{lang === 'en' ? meta.shortEn : meta.shortDe}</span>
                        <span className="ex-car-sub">{lang === 'en' ? meta.en : meta.de}</span>
                      </div>

                      {idx < 4 &&
                        (canSwapAfter ? (
                          <button
                            type="button"
                            className="ex-swap-btn"
                            disabled={state.sys1Solved}
                            onClick={() => {
                              bunkerAudio.playSwitch(true);
                              dispatch({ type: 'SWAP_CARS', pairIndex: idx as 1 | 3, by: 'p2' });
                            }}
                          >
                            <ArrowLeftRight size={16} />
                            <span>
                              {idx + 1}↔{idx + 2}
                            </span>
                          </button>
                        ) : (
                          <div className="ex-swap-locked" title={t('Nur Schlafwagen (S1)', 'Sleeper Car (P1) only')}>
                            <Lock size={14} />
                            <span>{t('S1', 'P1')}</span>
                            <span>
                              {idx + 1}↔{idx + 2}
                            </span>
                          </div>
                        ))}
                    </React.Fragment>
                  );
                })}
              </div>

              {state.sys1Solved && (
                <div className="abyss-reward-tag">
                  {t(
                    'ZUG-REIHENFOLGE KORREKT GEKOPPELT ✓ — SIEGEL-FRAGMENT ENTHÜLLT: ZUG = 19',
                    'TRAIN CONSIST CORRECTLY COUPLED ✓ — SEAL FRAGMENT REVEALED: ZUG = 19'
                  )}
                </div>
              )}
            </div>
          </section>

          {/* System 2: Dual-Valve Live Steam Boiler (P2: Water Pump & Steam Valve) */}
          <section className="abyss-panel" style={{ left: 54, top: 374, width: 1172, height: 312 }}>
            <div className="abyss-title-bar">
              <span>{t('DOPPEL-KESSEL · WASSERPUMPE & DAMPFVENTIL (SYSTEM 2)', 'TWIN STEAM BOILER · WATER PUMP & STEAM VALVE (SYSTEM 2)')}</span>
              <span className={`mini-led ${state.sys2Solved ? 'led-green' : 'led-amber'}`} />
            </div>

            {!state.sys2Solved && (
              <div style={{ padding: '6px 16px 0' }}>
                <TaskTimerBar
                  startedAt={state.sys2TimerStartedAt}
                  durationSec={45}
                  isSolo={isSolo}
                  solved={state.sys2Solved}
                  timedOutAt={state.sys2TimedOutAt}
                  onTimeout={handleTimeoutSys2}
                />
              </div>
            )}

            <div className={`ex-boiler-grid ${errBoiler ? 'shake-error' : ''}`}>
              {/* Live Coupled Gauges (P2 knows Water=60% & Temp=150°C; Pressure target is on P1) */}
              <div className="ex-gauges-col">
                <div className="ex-gauges-row">
                  <div className={`ex-gauge-card ${state.sys2Solved ? 'is-ok' : ''}`}>
                    <span className="ex-gauge-lbl">{t('DRUCK', 'PRESSURE')}</span>
                    <div className="ex-gauge-dial">
                      <strong>{boiler.pressure}</strong>
                      <small>bar</small>
                    </div>
                    <div className="ex-gauge-target">
                      {t('ZIEL: Im Schlafwagen (S1)', 'TARGET: In Sleeper Car (P1)')}
                    </div>
                  </div>

                  <div className={`ex-gauge-card ${boiler.temp === BOILER_TARGETS.temp ? 'is-ok' : ''}`}>
                    <span className="ex-gauge-lbl">{t('TEMPERATUR', 'TEMP')}</span>
                    <div className="ex-gauge-dial">
                      <strong>{boiler.temp}</strong>
                      <small>°C</small>
                    </div>
                    <div className="ex-gauge-target">
                      {t('ZIEL:', 'TARGET:')} <strong>{BOILER_TARGETS.temp}°C</strong>
                    </div>
                  </div>

                  <div className={`ex-gauge-card ${boiler.water === BOILER_TARGETS.water ? 'is-ok' : ''}`}>
                    <span className="ex-gauge-lbl">{t('WASSER', 'WATER')}</span>
                    <div className="ex-gauge-dial">
                      <strong>{boiler.water}</strong>
                      <small>%</small>
                    </div>
                    <div className="ex-gauge-target">
                      {t('ZIEL:', 'TARGET:')} <strong>{BOILER_TARGETS.water}%</strong>
                    </div>
                  </div>
                </div>

                <div className={`abyss-strip ${errBoiler ? 'is-error' : ''}`}>
                  {state.sys2Solved
                    ? t('KESSELDRUCK STABILISIERT ✓ — VOLLE DAMPFKRAFT BEREIT!', 'BOILER EQUILIBRIUM LOCKED ✓ — FULL STEAM READY!')
                    : errBoiler
                      ? t('KESSEL-WERTE STIMMEN NOCH NICHT! ALLE 3 ANZEIGEN ABGLEICHEN.', 'BOILER READINGS OUT OF TARGET! ALIGN ALL 3 GAUGES.')
                      : t(
                          'Live gekoppelt: Wasserpumpe & Dampfventil greifen direkt in S1-Kohle & Ventil ein.',
                          'Live coupled: Water Pump & Steam Valve interact directly with P1 Coal & Vent.'
                        )}
                </div>
              </div>

              {/* P2 Boiler Controls */}
              <div className="ex-controls-col">
                <div className="ex-ctrl-pair">
                  <div className="ex-valve-box">
                    <strong>{t('WASSERPUMPE', 'WATER PUMP')}</strong>
                    <div className="ex-step-row">
                      <button
                        type="button"
                        className="ex-step-btn"
                        disabled={state.sys2Solved || state.waterPump <= 1}
                        onClick={() => {
                          bunkerAudio.playDialTick();
                          dispatch({ type: 'STEP_BOILER', control: 'waterPump', delta: -1, by: 'p2' });
                        }}
                      >
                        −
                      </button>
                      <span className="ex-step-val">{state.waterPump}</span>
                      <button
                        type="button"
                        className="ex-step-btn"
                        disabled={state.sys2Solved || state.waterPump >= 6}
                        onClick={() => {
                          bunkerAudio.playDialTick();
                          dispatch({ type: 'STEP_BOILER', control: 'waterPump', delta: 1, by: 'p2' });
                        }}
                      >
                        +
                      </button>
                    </div>
                    <small>{t('Stufe 1 – 6 (+Wasser)', 'Level 1 – 6 (+Water)')}</small>
                  </div>

                  <div className="ex-valve-box">
                    <strong>{t('DAMPFVENTIL', 'STEAM VALVE')}</strong>
                    <div className="ex-step-row">
                      <button
                        type="button"
                        className="ex-step-btn"
                        disabled={state.sys2Solved || state.steamValve <= 1}
                        onClick={() => {
                          bunkerAudio.playDialTick();
                          dispatch({ type: 'STEP_BOILER', control: 'steamValve', delta: -1, by: 'p2' });
                        }}
                      >
                        −
                      </button>
                      <span className="ex-step-val">{state.steamValve}</span>
                      <button
                        type="button"
                        className="ex-step-btn"
                        disabled={state.sys2Solved || state.steamValve >= 5}
                        onClick={() => {
                          bunkerAudio.playDialTick();
                          dispatch({ type: 'STEP_BOILER', control: 'steamValve', delta: 1, by: 'p2' });
                        }}
                      >
                        +
                      </button>
                    </div>
                    <small>{t('Stufe 1 – 5 (+Druck, +Temp)', 'Level 1 – 5 (+Press, +Temp)')}</small>
                  </div>
                </div>

                <div className="ex-partner-readout">
                  <span>{t('SCHLAFWAGEN (S1) LIVE:', 'SLEEPER CAR (P1) LIVE:')}</span>
                  <span>
                    {t('Kohle', 'Coal')} <b>{state.coal}</b> · {t('Ventil', 'Vent')} <b>{state.vent}</b>
                  </span>
                </div>

                <button
                  type="button"
                  className={`industrial-btn green-btn full-w ${state.sys2Solved ? 'is-done' : ''}`}
                  disabled={state.sys2Solved}
                  onClick={() => dispatch({ type: 'SUBMIT_BOILER', by: 'p2' })}
                >
                  {state.sys2Solved
                    ? t('KESSEL VERIFIZIERT ✓', 'BOILER LOCKED ✓')
                    : t('KESSEL-WERTE PRÜFEN', 'CHECK BOILER')}
                </button>
              </div>
            </div>
          </section>
        </>
      )}

      {/* =========================================================
          WALL 1 (CENTER): SYS 4 (CLOCK) + SYS 5 (TICKER TAPE) + SYS 6 (BRAKE & FINALE)
         ========================================================= */}
      {view === 1 && (
        <>
          {/* Top-Left: System 4 — Conductor Telegram & Minute Wheel */}
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 604, height: 226 }}>
            <div className="abyss-title-bar">
              <span>{t('SCHAFFNER-TELEGRAMM & MINUTENRAD (SYSTEM 4)', 'CONDUCTOR TELEGRAM & MINUTE WHEEL (SYSTEM 4)')}</span>
              <span className={`mini-led ${state.sys4Solved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div
              className={errClock ? 'shake-error' : ''}
              style={{
                flex: 1,
                padding: '10px 14px',
                display: 'grid',
                gridTemplateColumns: '1fr 278px',
                gap: 12,
                alignItems: 'center',
              }}
            >
              {/* Telegram + Stamp Button */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', gap: 8 }}>
                <div className="abyss-engraving" style={{ margin: 0, borderColor: '#b47b34' }}>
                  <strong>{t('EIL-TELEGRAMM:', 'URGENT TELEGRAM:')}</strong>
                  <p style={{ marginTop: 4 }}>
                    {t(
                      'Stempelzeit = Ankunftszeit in Belgrad (Fahrplan S1) minus 10 Minuten.',
                      'Target = Belgrade arrival time (P1 timetable) minus 10 minutes.'
                    )}
                  </p>
                </div>

                {state.sys4Solved ? (
                  <div className="abyss-reward-tag">
                    {t('GESTEMPELT (21:35) ✓ · GLEIS = 14', 'STAMPED (21:35) ✓ · GLEIS = 14')}
                  </div>
                ) : (
                  <button
                    type="button"
                    className="industrial-btn amber-btn full-w"
                    onClick={() => dispatch({ type: 'SUBMIT_CLOCK', by: 'p2' })}
                  >
                    {errClock ? t('ZEIT FALSCH!', 'WRONG TIME!') : t('FAHRKARTE STEMPELN', 'STAMP TICKET')}
                  </button>
                )}
              </div>

              {/* Brass Clock (P2 controls MINUTE wheel 00..55 step 5) */}
              <div className="ex-clock-face" style={{ padding: '8px 10px', gap: 8 }}>
                <div className="ex-clock-wheel" style={{ minWidth: 74 }}>
                  <span className="ex-cabin-num">{t('STUNDE (S1)', 'HOUR (P1)')}</span>
                  <div style={{ height: 22, display: 'flex', alignItems: 'center', color: '#94a3b8', fontSize: 10, fontFamily: 'var(--font-mono)' }}>
                    <Lock size={11} style={{ marginRight: 3 }} /> {t('S1', 'P1')}
                  </div>
                  <div className={`ex-clock-digits is-partner ${state.sys4Solved ? 'is-solved' : ''}`} style={{ width: 68, height: 46, fontSize: 28 }}>
                    {String(state.clockHour).padStart(2, '0')}
                  </div>
                  <div style={{ height: 22 }} />
                </div>

                <span className="ex-clock-colon" style={{ fontSize: 26 }}>:</span>

                <div className="ex-clock-wheel" style={{ minWidth: 74 }}>
                  <span className="ex-cabin-num">{t('MINUTE (DU)', 'MIN (YOU)')}</span>
                  <button
                    type="button"
                    className="ex-clock-btn"
                    style={{ width: 68, height: 22 }}
                    disabled={state.sys4Solved}
                    onClick={() => {
                      bunkerAudio.playDialTick();
                      dispatch({ type: 'STEP_CLOCK_MINUTE', delta: 5, by: 'p2' });
                    }}
                  >
                    ▲ +5m
                  </button>
                  <div className={`ex-clock-digits ${state.sys4Solved ? 'is-solved' : ''}`} style={{ width: 68, height: 46, fontSize: 28 }}>
                    {String(state.clockMinute).padStart(2, '0')}
                  </div>
                  <button
                    type="button"
                    className="ex-clock-btn"
                    style={{ width: 68, height: 22 }}
                    disabled={state.sys4Solved}
                    onClick={() => {
                      bunkerAudio.playDialTick();
                      dispatch({ type: 'STEP_CLOCK_MINUTE', delta: -5, by: 'p2' });
                    }}
                  >
                    ▼ −5m
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Bottom-Left: System 5 — Live Ticker Tape + Vintage Morse Table + A-Z Keypad */}
          <section className="abyss-panel" style={{ left: 54, top: 304, width: 604, height: 382 }}>
            <div className="abyss-title-bar">
              <span>{t('TELEGRAPHEN-LOCHSTREIFEN & CODE-TASTATUR (SYSTEM 5)', 'TELEGRAPH TICKER TAPE & DECODER (SYSTEM 5)')}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Radio size={13} color={pulseBlink ? '#4ade80' : '#fbbf24'} />
                <span className={`mini-led ${state.sys5Solved ? 'led-green' : pulseBlink ? 'led-green' : 'led-amber'}`} />
              </span>
            </div>

            <div
              className={errTelegraph ? 'shake-error' : ''}
              style={{
                flex: 1,
                padding: '6px 12px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 4,
              }}
            >
              <TaskTimerBar
                startedAt={state.sys5TimerStartedAt}
                durationSec={60}
                isSolo={isSolo}
                solved={state.sys5Solved}
                timedOutAt={state.sys5TimedOutAt}
                onTimeout={handleTimeoutSys5}
              />

              {/* Live Scrolling Paper Ticker Tape */}
              <div className="ex-ticker-strip" style={{ minHeight: 34, padding: '4px 10px', fontSize: 16 }}>
                <span className="ex-ticker-text">
                  {state.telegraphTape || t('… warte auf Morse-Signal aus Schlafwagen (Wand 3) …', '… awaiting Morse signal from Sleeper Car (Wall 3) …')}
                </span>
                {!state.sys5Solved && state.telegraphTape.length > 0 && (
                  <button
                    type="button"
                    className="industrial-btn slate-btn sm-btn"
                    style={{ padding: '2px 7px', fontSize: 10 }}
                    onClick={() => dispatch({ type: 'CLEAR_TELEGRAPH_TAPE', by: 'p2' })}
                  >
                    CLR
                  </button>
                )}
              </div>

              {/* Compact Vintage Morse-to-Letter Table (26 letters in 9x3 grid) */}
              <div className="ex-morse-mini-grid">
                {MORSE_ALPHABET.map((m) => (
                  <div key={m.char} className="ex-morse-chip">
                    <strong>{m.char}</strong>
                    <span>{m.code}</span>
                  </div>
                ))}
              </div>

              {/* 4-Letter Slots + Backspace + Submit */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div className="abyss-slots-row" style={{ gap: 5 }}>
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`ex-code-digit ${state.sys5Solved ? 'is-locked' : ''}`}
                      style={{ width: 40, height: 34, fontSize: 19 }}
                    >
                      {telegraphDisplay[i] ?? '·'}
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 6, flex: 1, justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="industrial-btn slate-btn sm-btn"
                    disabled={state.sys5Solved || state.telegraphInput.length === 0}
                    onClick={() => {
                      bunkerAudio.playTypewriterKey();
                      dispatch({ type: 'BACKSPACE_TELEGRAPH', by: 'p2' });
                    }}
                  >
                    <Delete size={13} />
                  </button>
                  <button
                    type="button"
                    className={`industrial-btn ${state.sys5Solved ? 'green-btn is-done' : 'green-btn'} sm-btn`}
                    disabled={state.sys5Solved || state.telegraphInput.length < 4}
                    onClick={() => dispatch({ type: 'SUBMIT_TELEGRAPH', by: 'p2' })}
                  >
                    {state.sys5Solved
                      ? t('BERN BESTÄTIGT ✓', 'BERN CONFIRMED ✓')
                      : errTelegraph
                        ? t('FALSCHES WORT!', 'WRONG WORD!')
                        : t('STATION SENDEN', 'CONFIRM WORD')}
                  </button>
                </div>
              </div>

              {/* Full A-Z Keypad (QWERTZ in DE, QWERTY in EN) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {keyRows.map((row, rIdx) => (
                  <div key={rIdx} className="ex-az-compact-row">
                    {row.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        className="ex-az-key"
                        disabled={state.sys5Solved || state.telegraphInput.length >= 4}
                        onClick={() => {
                          bunkerAudio.playTypewriterKey();
                          dispatch({ type: 'PRESS_TELEGRAPH_CHAR', char: ch, by: 'p2' });
                        }}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Top-Right: System 6 — Split Emergency Brake Lock (Right Half: 812) */}
          <section className="abyss-panel" style={{ left: 674, top: 66, width: 552, height: 360 }}>
            <div className="abyss-title-bar">
              <span>{t('NOTBREMSEN-SCHLOSS · RECHTE HÄLFTE (SYSTEM 6)', 'EMERGENCY BRAKE LOCK · RIGHT HALF (SYSTEM 6)')}</span>
              <span className="abyss-pill">
                {state.sys6Solved
                  ? t('BEIDE HÄLFTEN FREI ✓', 'BOTH HALVES LOCKED ✓')
                  : state.metaRightSolved
                    ? t('RECHTS OK · WARTE S1', 'RIGHT OK · WAIT P1')
                    : `${solvedCount}/6`}
              </span>
            </div>

            <div className={`meta-computer-body ${errMeta ? 'shake-error' : ''}`} style={{ padding: '8px 12px', gap: 7 }}>
              {/* 5 System Status Chips */}
              <div className="sys-leds-grid">
                <span className={`sys-chip ${state.sys1Solved ? 'is-ok' : ''}`}>1. {t('Rangier', 'Shunt')}</span>
                <span className={`sys-chip ${state.sys2Solved ? 'is-ok' : ''}`}>2. {t('Kessel', 'Boiler')}</span>
                <span className={`sys-chip ${state.sys3Solved ? 'is-ok' : ''}`}>3. {t('Abteile', 'Cabins')}</span>
                <span className={`sys-chip ${state.sys4Solved ? 'is-ok' : ''}`}>4. {t('Uhr', 'Clock')}</span>
                <span className={`sys-chip ${state.sys5Solved ? 'is-ok' : ''}`}>5. {t('Telegraph', 'Telegraph')}</span>
              </div>

              {/* 3 Seal Fragments */}
              <div className="coords-strip">
                <div className={`coord-pill ${state.sys1Solved ? 'is-known' : ''}`}>
                  <span>ZUG</span>
                  <strong>{state.sys1Solved ? '19' : '??'}</strong>
                </div>
                <div className={`coord-pill ${state.sys3Solved ? 'is-known' : ''}`}>
                  <span>WAGON</span>
                  <strong>{state.sys3Solved ? '07' : '??'}</strong>
                </div>
                <div className={`coord-pill ${state.sys4Solved ? 'is-known' : ''}`}>
                  <span>GLEIS</span>
                  <strong>{state.sys4Solved ? '14' : '??'}</strong>
                </div>
              </div>

              {/* Right Formula Card */}
              <div className="ex-manifest-bar" style={{ padding: '6px 10px', fontSize: 11 }}>
                <span>{t('DEINE FORMEL (4–6):', 'YOUR FORMULA (4–6):')}</span>
                <strong style={{ color: '#4ade80' }}>
                  {t('2. Ziffer (WAGON × 4) & (ZUG − WAGON)', '2nd digit (WAGON × 4) & (ZUG − WAGON)')}
                </strong>
              </div>

              {/* 6-Digit Split Display */}
              <div className="ex-split-code-row">
                {[0, 1, 2].map((i) => (
                  <div
                    key={`L${i}`}
                    className={`ex-code-digit is-partner ${state.metaLeftSolved ? 'is-locked' : ''}`}
                    title={t('Linke 3 Ziffern: Schlafwagen (S1)', 'Left 3 digits: Sleeper Car (P1)')}
                  >
                    {state.metaLeftSolved ? leftDigits[i] : leftDigits[i] ? '•' : '·'}
                  </div>
                ))}
                <span className="ex-code-sep">—</span>
                {[0, 1, 2].map((i) => (
                  <div key={`R${i}`} className={`ex-code-digit ${state.metaRightSolved ? 'is-locked' : ''}`}>
                    {rightDigits[i] ?? '·'}
                  </div>
                ))}
              </div>

              {/* Brass 0-9 Numpad */}
              <div className="ex-numpad-row">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    className="ex-num-key"
                    disabled={!fiveReady || state.metaRightSolved}
                    onClick={() => {
                      bunkerAudio.playTypewriterKey();
                      dispatch({ type: 'PRESS_META_DIGIT', side: 'right', digit: d, by: 'p2' });
                    }}
                  >
                    {d}
                  </button>
                ))}
              </div>

              {/* Action Row */}
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="industrial-btn slate-btn sm-btn"
                  disabled={!fiveReady || state.metaRightSolved || state.metaRightInput.length === 0}
                  onClick={() => {
                    bunkerAudio.playTypewriterKey();
                    dispatch({ type: 'BACKSPACE_META', side: 'right', by: 'p2' });
                  }}
                >
                  <Delete size={14} /> {t('ZURÜCK', 'DEL')}
                </button>
                <button
                  type="button"
                  className={`industrial-btn ${state.metaRightSolved ? 'green-btn is-done' : 'amber-btn'} sm-btn`}
                  style={{ flex: 1 }}
                  disabled={!fiveReady || state.metaRightSolved || state.metaRightInput.length < 3}
                  onClick={() => dispatch({ type: 'SUBMIT_META_HALF', side: 'right', by: 'p2' })}
                >
                  {!fiveReady
                    ? t('ERST SYSTEME 1–5 LÖSEN', 'SOLVE SYSTEMS 1–5 FIRST')
                    : state.metaRightSolved
                      ? state.metaLeftSolved
                        ? t('CODE 332–812 KOMPLETT ✓', 'CODE 332–812 COMPLETE ✓')
                        : t('RECHTS (812) OK ✓ · WARTE AUF S1', 'RIGHT (812) OK ✓ · WAITING FOR P1')
                      : errMeta
                        ? t('FALSCHER TEIL-CODE!', 'WRONG HALF CODE!')
                        : t('RECHTE 3 STELLEN VERRIEGELN', 'LOCK RIGHT 3 DIGITS')}
                </button>
              </div>
            </div>
          </section>

          {/* Bottom-Right: Synchronized Emergency Brake Lever */}
          <div className="ex-finale-slot" style={{ left: 674, top: 440, width: 552, height: 246 }}>
            <SyncFinaleButton
              role="p2"
              isSolo={isSolo}
              unlocked={state.sys6Solved}
              solvedCount={solvedCount}
              totalSystems={6}
              title={t('NOTBREMSE · SYNCHRON-STOPP', 'EMERGENCY BRAKE · SYNC STOP')}
              btnLine1={t('NOTBREMSE', 'PULL')}
              btnLine2={t('ZIEHEN', 'BRAKE')}
              finalPressedAt={state.finalPressedAt}
              onPress={() => {
                bunkerAudio.playHeavyUnlock();
                dispatch({ type: 'PRESS_EXPRESS_FINALE', role: 'p2', isSolo });
              }}
            />
          </div>
        </>
      )}

      {/* =========================================================
          WALL 2: SYSTEM 3 (CABIN SWAP P2) + CONDUCTOR ARCHIVE
         ========================================================= */}
      {view === 2 && (
        <>
          {/* System 3: Shared-Corridor 5-Passenger Swap (P2 swaps 2↔3, 3↔4) */}
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 1172, height: 340 }}>
            <div className="abyss-title-bar">
              <span>{t('ABTEIL-TAUSCH 1–5 · GEPÄCKWAGEN-FLUR (SYSTEM 3)', 'CABIN SWAP 1–5 · BAGGAGE CORRIDOR (SYSTEM 3)')}</span>
              <span className="abyss-pill">
                {state.sys3Solved
                  ? t('MANIFEST OK ✓ · WAGON = 07', 'MANIFEST OK ✓ · WAGON = 07')
                  : t('DEIN BEREICH: ABTEILE 3–5', 'YOUR ZONE: CABINS 3–5')}
              </span>
            </div>

            <div className={`ex-cabin-wrap ${errCabin ? 'shake-error' : ''}`}>
              <div className="ex-cabin-row">
                {state.passengers.map((pax, idx) => {
                  const info = PASSENGER_LABELS[pax];
                  const canSwapAfter = idx === 2 || idx === 3;
                  const isCorridor = idx === 2;
                  return (
                    <React.Fragment key={`${pax}-${idx}`}>
                      <div
                        className={`ex-cabin-card ${isCorridor ? 'is-corridor' : ''} ${state.sys3Solved ? 'is-solved' : ''}`}
                      >
                        <span className="ex-cabin-num">
                          {t(`ABTEIL ${idx + 1}`, `CABIN ${idx + 1}`)}
                        </span>
                        {isCorridor && (
                          <span className="ex-corridor-tag">{t('ÜBERGABE-GANG', 'SHARED CORRIDOR')}</span>
                        )}
                        <span className="ex-cabin-icon">{info.icon}</span>
                        <span className="ex-cabin-name">{lang === 'en' ? info.en : info.de}</span>
                      </div>

                      {idx < 4 &&
                        (canSwapAfter ? (
                          <button
                            type="button"
                            className="ex-swap-btn"
                            disabled={state.sys3Solved}
                            onClick={() => {
                              bunkerAudio.playPaper();
                              dispatch({ type: 'SWAP_PASSENGERS', pairIndex: idx as 2 | 3, by: 'p2' });
                            }}
                          >
                            <ArrowLeftRight size={15} />
                            <span>
                              {idx + 1}↔{idx + 2}
                            </span>
                          </button>
                        ) : (
                          <div className="ex-swap-locked" title={t('Nur Schlafwagen (S1)', 'Sleeper Car (P1) only')}>
                            <Lock size={14} />
                            <span>{t('S1', 'P1')}</span>
                            <span>
                              {idx + 1}↔{idx + 2}
                            </span>
                          </div>
                        ))}
                    </React.Fragment>
                  );
                })}
              </div>

              <div className="ex-clues-bar">
                <ol className="ex-clues-list" start={4}>
                  <li>
                    {t(
                      'Der Spion sitzt in einem Abteil mit gerader Nummer (2 oder 4).',
                      'The Spy sits in an even-numbered compartment (2 or 4).'
                    )}
                  </li>
                  <li>
                    {t(
                      'Der Bankier belegt das letzte verbleibende Abteil.',
                      'The Banker occupies the last remaining compartment.'
                    )}
                  </li>
                </ol>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 230 }}>
                  {state.sys3Solved ? (
                    <div className="abyss-reward-tag">
                      {t('SIEGEL-FRAGMENT: WAGON = 07 ✓', 'SEAL FRAGMENT: WAGON = 07 ✓')}
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="industrial-btn green-btn"
                        onClick={() => dispatch({ type: 'SUBMIT_PASSENGERS', by: 'p2' })}
                      >
                        {errCabin
                          ? t('REIHENFOLGE FALSCH!', 'WRONG ORDER!')
                          : t('ABTEILE PRÜFEN', 'VERIFY CABINS')}
                      </button>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: '#cbd5e1', textAlign: 'center' }}>
                        {t('Hinweise 1–3 im Schlafwagen (Wand 3)', 'Clues 1–3 in Sleeper Car (Wall 3)')}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Bottom: Conductor Archive & Large Vintage Morse Reference */}
          <section className="abyss-panel" style={{ left: 54, top: 422, width: 1172, height: 264 }}>
            <div className="abyss-title-bar">
              <span>{t('SCHAFFNER-ARCHIV · MORSE-TAFEL & SIEGEL-STATUS', 'CONDUCTOR ARCHIVE · MORSE CHART & SEAL LOG')}</span>
              <span className="abyss-pill">{solvedCount} / 6 {t('SYSTEME', 'SYSTEMS')}</span>
            </div>

            <div style={{ flex: 1, padding: '12px 16px', display: 'grid', gridTemplateColumns: '1fr 310px', gap: 16, alignItems: 'center' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
                {MORSE_ALPHABET.map((m) => (
                  <div
                    key={m.char}
                    className="ex-morse-chip"
                    style={{ padding: '5px 8px', fontSize: 12 }}
                  >
                    <strong>{m.char}</strong>
                    <span>{m.code}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="coords-strip">
                  <div className={`coord-pill ${state.sys1Solved ? 'is-known' : ''}`}>
                    <span>ZUG</span>
                    <strong>{state.sys1Solved ? '19' : '??'}</strong>
                  </div>
                  <div className={`coord-pill ${state.sys3Solved ? 'is-known' : ''}`}>
                    <span>WAGON</span>
                    <strong>{state.sys3Solved ? '07' : '??'}</strong>
                  </div>
                  <div className={`coord-pill ${state.sys4Solved ? 'is-known' : ''}`}>
                    <span>GLEIS</span>
                    <strong>{state.sys4Solved ? '14' : '??'}</strong>
                  </div>
                </div>
                <div className="abyss-engraving" style={{ margin: 0 }}>
                  <strong>{t('ÜBERGABE-TIPP:', 'HANDOFF TIP:')}</strong>{' '}
                  {t(
                    'Schiebt Passagiere über Abteil 3 zwischen Schlafwagen (1–3) und Gepäckwagen (3–5) hin und her!',
                    'Shuttle passengers across Compartment 3 between Sleeper Car (1–3) and Baggage Car (3–5)!'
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
