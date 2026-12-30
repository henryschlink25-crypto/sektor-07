import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, ChevronLeft, ChevronRight, Delete, Lock, Radio, Volume2 } from 'lucide-react';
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
  PASSENGER_LABELS,
} from './engine';
import { ExpressAction, ExpressState, ExpressView } from './types';

interface Player1ExpressProps {
  state: ExpressState;
  isSolo: boolean;
  dispatch: (action: ExpressAction) => void;
}

const STATION_LETTERS: Array<{ char: string; code: string }> = [
  { char: 'B', code: '-...' },
  { char: 'E', code: '.' },
  { char: 'R', code: '.-.' },
  { char: 'N', code: '-.' },
];

export const Player1Express: React.FC<Player1ExpressProps> = ({ state, isSolo, dispatch }) => {
  const { lang, t } = useLang();
  const [view, setView] = useState<ExpressView>(1);
  const [errBoiler, setErrBoiler] = useState(false);
  const [errCabin, setErrCabin] = useState(false);
  const [errClock, setErrClock] = useState(false);
  const [errMeta, setErrMeta] = useState(false);
  const [lampLit, setLampLit] = useState(false);

  const timersRef = useRef<number[]>([]);
  const prevSolvedRef = useRef<number>(countExpressSolved(state));

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  useEffect(() => {
    const cur = countExpressSolved(state);
    if (cur > prevSolvedRef.current) {
      bunkerAudio.playChannelLock();
    }
    prevSolvedRef.current = cur;
  }, [state.sys1Solved, state.sys2Solved, state.sys3Solved, state.sys4Solved, state.sys5Solved, state.sys6Solved]);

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
    if (!state.metaLeftErrorAt) { setErrMeta(false); return; }
    bunkerAudio.playError();
    setErrMeta(true);
    const id = window.setTimeout(() => setErrMeta(false), 1500);
    return () => window.clearTimeout(id);
  }, [state.metaLeftErrorAt]);

  const boiler = getBoilerReadings(state);
  const fiveReady = allFiveExpressSolved(state);
  const solvedCount = countExpressSolved(state);

  const flashLamp = (ms: number) => {
    setLampLit(true);
    const id = window.setTimeout(() => setLampLit(false), ms);
    timersRef.current.push(id);
  };

  const sendMorseSymbol = (sym: '.' | '-' | '/') => {
    if (state.sys5Solved) return;
    if (sym === '.') {
      bunkerAudio.playMorseTone(0.11);
      flashLamp(130);
    } else if (sym === '-') {
      bunkerAudio.playMorseTone(0.32);
      flashLamp(340);
    } else {
      bunkerAudio.playDialTick();
    }
    dispatch({
      type: 'APPEND_TELEGRAPH',
      symbol: sym === '/' ? ' / ' : sym,
      by: 'p1',
    });
  };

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
  const wall1Done = state.sys4Solved && state.sys6Solved;
  const wall2Done = state.sys3Solved && state.sys5Solved;

  const views = [
    {
      id: 0 as ExpressView,
      label: t('1. RANGIER & KESSEL', '1. SHUNTING & BOILER'),
      badge: wall0Done ? '✓' : `${Number(state.sys1Solved) + Number(state.sys2Solved)}/2`,
    },
    {
      id: 1 as ExpressView,
      label: t('2. FAHRPLAN & NOTBREMSE', '2. TIMETABLE & BRAKE'),
      badge: wall1Done ? '✓' : `${Number(state.sys4Solved) + Number(state.sys6Solved)}/2`,
    },
    {
      id: 2 as ExpressView,
      label: t('3. ABTEILE & TELEGRAPH', '3. CABINS & TELEGRAPH'),
      badge: wall2Done ? '✓' : `${Number(state.sys3Solved) + Number(state.sys5Solved)}/2`,
    },
  ];

  const leftDigits = state.metaLeftSolved ? '332' : state.metaLeftInput;
  const rightDigits = state.metaRightSolved ? '812' : state.metaRightInput;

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
          WALL 0: SYSTEM 1 (SHUNTING TRACK) + SYSTEM 2 (STEAM BOILER)
         ========================================================= */}
      {view === 0 && (
        <>
          {/* System 1: Split Waggon Shunting */}
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 1172, height: 292 }}>
            <div className="abyss-title-bar">
              <span>{t('RANGIER-WEICHE · SCHLAFWAGEN-KUPPLUNGEN (SYSTEM 1)', 'SHUNTING TRACK · SLEEPER COUPLERS (SYSTEM 1)')}</span>
              <span className="abyss-pill">
                {state.sys1Solved
                  ? t('GEKOPPELT ✓ · ZUG = 19', 'COUPLED ✓ · ZUG = 19')
                  : t('DEINE WEICHEN: (1↔2) & (3↔4)', 'YOUR SWITCHES: (1↔2) & (3↔4)')}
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

              <div className="ex-rail-line">
                {state.cars.map((carId, idx) => {
                  const meta = CAR_META[carId];
                  const canSwapAfter = idx === 0 || idx === 2;
                  return (
                    <React.Fragment key={`${carId}-${idx}`}>
                      <div className={`ex-car-card ${state.sys1Solved ? 'is-match' : ''}`}>
                        <span className="ex-car-slot">#{idx + 1}</span>
                        <span className="ex-car-icon">{meta.icon}</span>
                        <span className="ex-car-code">{lang === 'en' ? meta.shortEn : meta.shortDe}</span>
                        <span className="ex-car-sub">
                          {lang === 'en' ? meta.en : meta.de} · {meta.weight}
                        </span>
                      </div>

                      {idx < 4 &&
                        (canSwapAfter ? (
                          <button
                            type="button"
                            className="ex-swap-btn"
                            disabled={state.sys1Solved}
                            onClick={() => {
                              bunkerAudio.playSwitch(true);
                              dispatch({ type: 'SWAP_CARS', pairIndex: idx as 0 | 2, by: 'p1' });
                            }}
                          >
                            <ArrowLeftRight size={16} />
                            <span>
                              {idx + 1}↔{idx + 2}
                            </span>
                          </button>
                        ) : (
                          <div className="ex-swap-locked" title={t('Nur Gepäckwagen (S2)', 'Baggage Car (P2) only')}>
                            <Lock size={14} />
                            <span>{t('S2', 'P2')}</span>
                            <span>
                              {idx + 1}↔{idx + 2}
                            </span>
                          </div>
                        ))}
                    </React.Fragment>
                  );
                })}
              </div>

              {state.sys1Solved ? (
                <div className="abyss-reward-tag">
                  {t(
                    'ZUG-REIHENFOLGE KORREKT GEKOPPELT ✓ — SIEGEL-FRAGMENT ENTHÜLLT: ZUG = 19',
                    'TRAIN CONSIST CORRECTLY COUPLED ✓ — SEAL FRAGMENT REVEALED: ZUG = 19'
                  )}
                </div>
              ) : (
                <div className="ex-manifest-bar">
                  <span>
                    {t(
                      'GLEIS-REGEL: Ziel-Manifest liegt im Gepäckwagen (Wand 1). Tauscht abwechselnd über eure Weichen!',
                      'TRACK RULE: Target manifest is in Baggage Car (Wall 1). Alternate shunting switches together!'
                    )}
                  </span>
                  <span style={{ color: '#cbd5e1' }}>
                    {t('Schwerste Einheit: LOK (92 t)', 'Heaviest unit: ENGINE (92 t)')}
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* System 2: Dual-Valve Live Steam Boiler */}
          <section className="abyss-panel" style={{ left: 54, top: 374, width: 1172, height: 312 }}>
            <div className="abyss-title-bar">
              <span>{t('DOPPEL-KESSEL · FEUERUNG & VENTIL (SYSTEM 2)', 'TWIN STEAM BOILER · COAL & VENT (SYSTEM 2)')}</span>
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
              {/* Live Coupled Gauges */}
              <div className="ex-gauges-col">
                <div className="ex-gauges-row">
                  <div className={`ex-gauge-card ${boiler.pressure === BOILER_TARGETS.pressure ? 'is-ok' : ''}`}>
                    <span className="ex-gauge-lbl">{t('DRUCK', 'PRESSURE')}</span>
                    <div className="ex-gauge-dial">
                      <strong>{boiler.pressure}</strong>
                      <small>bar</small>
                    </div>
                    <div className="ex-gauge-target">
                      {t('ZIEL:', 'TARGET:')} <strong>{BOILER_TARGETS.pressure} bar</strong>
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

                  <div className={`ex-gauge-card ${state.sys2Solved ? 'is-ok' : ''}`}>
                    <span className="ex-gauge-lbl">{t('WASSER', 'WATER')}</span>
                    <div className="ex-gauge-dial">
                      <strong>{boiler.water}</strong>
                      <small>%</small>
                    </div>
                    <div className="ex-gauge-target">
                      {t('ZIEL: Im Gepäckwagen (S2)', 'TARGET: In Baggage Car (P2)')}
                    </div>
                  </div>
                </div>

                <div className={`abyss-strip ${errBoiler ? 'is-error' : ''}`}>
                  {state.sys2Solved
                    ? t('KESSELDRUCK STABILISIERT ✓ — VOLLE DAMPFKRAFT BEREIT!', 'BOILER EQUILIBRIUM LOCKED ✓ — FULL STEAM READY!')
                    : errBoiler
                      ? t('KESSEL-WERTE STIMMEN NOCH NICHT! ALLE 3 ANZEIGEN ABGLEICHEN.', 'BOILER READINGS OUT OF TARGET! ALIGN ALL 3 GAUGES.')
                      : t(
                          'Live gekoppelt: Kohle & Ventil beeinflussen Druck, Wasser & Temp gemeinsam mit S2.',
                          'Live coupled: Coal & Vent interact with P2 Water Pump & Steam Valve across all 3 gauges.'
                        )}
                </div>
              </div>

              {/* P1 Boiler Controls */}
              <div className="ex-controls-col">
                <div className="ex-ctrl-pair">
                  <div className="ex-valve-box">
                    <strong>{t('KOHLE-ZUFUHR', 'COAL FEED')}</strong>
                    <div className="ex-step-row">
                      <button
                        type="button"
                        className="ex-step-btn"
                        disabled={state.sys2Solved || state.coal <= 1}
                        onClick={() => {
                          bunkerAudio.playDialTick();
                          dispatch({ type: 'STEP_BOILER', control: 'coal', delta: -1, by: 'p1' });
                        }}
                      >
                        −
                      </button>
                      <span className="ex-step-val">{state.coal}</span>
                      <button
                        type="button"
                        className="ex-step-btn"
                        disabled={state.sys2Solved || state.coal >= 6}
                        onClick={() => {
                          bunkerAudio.playDialTick();
                          dispatch({ type: 'STEP_BOILER', control: 'coal', delta: 1, by: 'p1' });
                        }}
                      >
                        +
                      </button>
                    </div>
                    <small>{t('Stufe 1 – 6 (+Druck, +Temp, −Wasser)', 'Level 1 – 6 (+Press, +Temp, −Water)')}</small>
                  </div>

                  <div className="ex-valve-box">
                    <strong>{t('ABLASS-VENTIL', 'EXHAUST VENT')}</strong>
                    <div className="ex-step-row">
                      <button
                        type="button"
                        className="ex-step-btn"
                        disabled={state.sys2Solved || state.vent <= 0}
                        onClick={() => {
                          bunkerAudio.playDialTick();
                          dispatch({ type: 'STEP_BOILER', control: 'vent', delta: -1, by: 'p1' });
                        }}
                      >
                        −
                      </button>
                      <span className="ex-step-val">{state.vent}</span>
                      <button
                        type="button"
                        className="ex-step-btn"
                        disabled={state.sys2Solved || state.vent >= 4}
                        onClick={() => {
                          bunkerAudio.playDialTick();
                          dispatch({ type: 'STEP_BOILER', control: 'vent', delta: 1, by: 'p1' });
                        }}
                      >
                        +
                      </button>
                    </div>
                    <small>{t('Stufe 0 – 4 (−Druck, −Temp)', 'Level 0 – 4 (−Press, −Temp)')}</small>
                  </div>
                </div>

                <div className="ex-partner-readout">
                  <span>{t('GEPÄCKWAGEN (S2) LIVE:', 'BAGGAGE CAR (P2) LIVE:')}</span>
                  <span>
                    {t('Pumpe', 'Pump')} <b>{state.waterPump}</b> · {t('Dampfventil', 'Steam')} <b>{state.steamValve}</b>
                  </span>
                </div>

                <button
                  type="button"
                  className={`industrial-btn green-btn full-w ${state.sys2Solved ? 'is-done' : ''}`}
                  disabled={state.sys2Solved}
                  onClick={() => dispatch({ type: 'SUBMIT_BOILER', by: 'p1' })}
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
          WALL 1 (CENTER): SYSTEM 4 (TIMETABLE CLOCK) + SYSTEM 6 (BRAKE & FINALE)
         ========================================================= */}
      {view === 1 && (
        <>
          {/* Left: System 4 — Paris–Belgrade Timetable & Hour Wheel */}
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 576, height: 620 }}>
            <div className="abyss-title-bar">
              <span>{t('FAHRPLAN & STEMPELUHR · STUNDENRAD (SYSTEM 4)', 'TIMETABLE & STAMP CLOCK · HOUR WHEEL (SYSTEM 4)')}</span>
              <span className={`mini-led ${state.sys4Solved ? 'led-green' : 'led-amber'}`} />
            </div>

            <div className={`abyss-plate-body ${errClock ? 'shake-error' : ''}`}>
              <div className="timetable-list">
                <div className="tt-row-card">
                  <strong>{t('Paris → Wien', 'Paris → Vienna')}</strong>
                  <span>{t('Abfahrt 20:15 · Fahrt 14h 20m · +35 Min. Verspätung', 'Dep 20:15 · Travel 14h 20m · +35m delay')}</span>
                </div>
                <div className="tt-row-card">
                  <strong>{t('Wien → Budapest', 'Vienna → Budapest')}</strong>
                  <span>{t('Abfahrt 11:45 · Fahrt 3h 40m · −15 Min. aufgeholt', 'Dep 11:45 · Travel 3h 40m · −15m gained')}</span>
                </div>
                <div className="tt-row-card" style={{ borderColor: '#f59e0b' }}>
                  <strong>{t('Budapest → Belgrad', 'Budapest → Belgrade')}</strong>
                  <span>{t('Abfahrt 15:30 · Fahrt 5h 55m · +20 Min. Zollhalt', 'Dep 15:30 · Travel 5h 55m · +20m customs')}</span>
                </div>
              </div>

              <div className="abyss-engraving">
                <strong>{t('GETEILTE MESSING-UHR:', 'SPLIT BRASS CLOCK:')}</strong>{' '}
                {t(
                  'Du stellst das STUNDENRAD (00–23). Der Gepäckwagen (Wand 2) kennt das Schaffner-Telegramm und dreht die MINUTEN!',
                  'You dial the HOUR wheel (00–23). Baggage Car (Wall 2) holds the Conductor Telegram and dials the MINUTES!'
                )}
              </div>

              {/* Synced Art-Deco Clock Face */}
              <div className="ex-clock-face">
                <div className="ex-clock-wheel">
                  <span className="ex-cabin-num">{t('STUNDE (DU)', 'HOUR (YOU)')}</span>
                  <button
                    type="button"
                    className="ex-clock-btn"
                    disabled={state.sys4Solved}
                    onClick={() => {
                      bunkerAudio.playDialTick();
                      dispatch({ type: 'STEP_CLOCK_HOUR', delta: 1, by: 'p1' });
                    }}
                  >
                    ▲ +1h
                  </button>
                  <div className={`ex-clock-digits ${state.sys4Solved ? 'is-solved' : ''}`}>
                    {String(state.clockHour).padStart(2, '0')}
                  </div>
                  <button
                    type="button"
                    className="ex-clock-btn"
                    disabled={state.sys4Solved}
                    onClick={() => {
                      bunkerAudio.playDialTick();
                      dispatch({ type: 'STEP_CLOCK_HOUR', delta: -1, by: 'p1' });
                    }}
                  >
                    ▼ −1h
                  </button>
                </div>

                <span className="ex-clock-colon">:</span>

                <div className="ex-clock-wheel">
                  <span className="ex-cabin-num">{t('MINUTE (S2)', 'MINUTE (P2)')}</span>
                  <div style={{ height: 24, display: 'flex', alignItems: 'center', color: '#94a3b8', fontSize: 11, fontFamily: 'var(--font-mono)' }}>
                    <Lock size={12} style={{ marginRight: 4 }} /> {t('S2', 'P2')}
                  </div>
                  <div className={`ex-clock-digits is-partner ${state.sys4Solved ? 'is-solved' : ''}`}>
                    {String(state.clockMinute).padStart(2, '0')}
                  </div>
                  <div style={{ height: 24, display: 'flex', alignItems: 'center', color: '#94a3b8', fontSize: 10, fontFamily: 'var(--font-mono)' }}>
                    {t('5-Min.-Takt', '5-min step')}
                  </div>
                </div>
              </div>

              {state.sys4Solved ? (
                <div className="abyss-reward-tag">
                  {t('FAHRKARTE GESTEMPELT (21:35) ✓ — SIEGEL-FRAGMENT: GLEIS = 14', 'TICKET STAMPED (21:35) ✓ — SEAL FRAGMENT: GLEIS = 14')}
                </div>
              ) : (
                <button
                  type="button"
                  className="industrial-btn amber-btn full-w"
                  onClick={() => dispatch({ type: 'SUBMIT_CLOCK', by: 'p1' })}
                >
                  {errClock
                    ? t('FALSCHE STEMPELZEIT — ERNEUT PRÜFEN', 'WRONG STAMP TIME — RECHECK')
                    : t('FAHRKARTE STEMPELN', 'STAMP TICKET')}
                </button>
              )}
            </div>
          </section>

          {/* Top-Right: System 6 — Split Emergency Brake Lock (Left Half: 332) */}
          <section className="abyss-panel" style={{ left: 646, top: 66, width: 580, height: 360 }}>
            <div className="abyss-title-bar">
              <span>{t('NOTBREMSEN-SCHLOSS · LINKE HÄLFTE (SYSTEM 6)', 'EMERGENCY BRAKE LOCK · LEFT HALF (SYSTEM 6)')}</span>
              <span className="abyss-pill">
                {state.sys6Solved
                  ? t('BEIDE HÄLFTEN FREI ✓', 'BOTH HALVES LOCKED ✓')
                  : state.metaLeftSolved
                    ? t('LINKS OK · WARTE S2', 'LEFT OK · WAIT P2')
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

              {/* Left Formula Card */}
              <div className="ex-manifest-bar" style={{ padding: '6px 10px', fontSize: 11 }}>
                <span>
                  {t('DEINE FORMEL (STELLEN 1–3):', 'YOUR FORMULA (DIGITS 1–3):')}
                </span>
                <strong style={{ color: '#4ade80' }}>
                  {t('(ZUG + GLEIS) & 1. Ziffer (WAGON × 4)', '(ZUG + GLEIS) & 1st digit (WAGON × 4)')}
                </strong>
              </div>

              {/* 6-Digit Split Display */}
              <div className="ex-split-code-row">
                {[0, 1, 2].map((i) => (
                  <div key={`L${i}`} className={`ex-code-digit ${state.metaLeftSolved ? 'is-locked' : ''}`}>
                    {leftDigits[i] ?? '·'}
                  </div>
                ))}
                <span className="ex-code-sep">—</span>
                {[0, 1, 2].map((i) => (
                  <div
                    key={`R${i}`}
                    className={`ex-code-digit is-partner ${state.metaRightSolved ? 'is-locked' : ''}`}
                    title={t('Rechte 3 Ziffern: Gepäckwagen (S2)', 'Right 3 digits: Baggage Car (P2)')}
                  >
                    {state.metaRightSolved ? rightDigits[i] : rightDigits[i] ? '•' : '·'}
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
                    disabled={!fiveReady || state.metaLeftSolved}
                    onClick={() => {
                      bunkerAudio.playTypewriterKey();
                      dispatch({ type: 'PRESS_META_DIGIT', side: 'left', digit: d, by: 'p1' });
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
                  disabled={!fiveReady || state.metaLeftSolved || state.metaLeftInput.length === 0}
                  onClick={() => {
                    bunkerAudio.playTypewriterKey();
                    dispatch({ type: 'BACKSPACE_META', side: 'left', by: 'p1' });
                  }}
                >
                  <Delete size={14} /> {t('ZURÜCK', 'DEL')}
                </button>
                <button
                  type="button"
                  className={`industrial-btn ${state.metaLeftSolved ? 'green-btn is-done' : 'amber-btn'} sm-btn`}
                  style={{ flex: 1 }}
                  disabled={!fiveReady || state.metaLeftSolved || state.metaLeftInput.length < 3}
                  onClick={() => dispatch({ type: 'SUBMIT_META_HALF', side: 'left', by: 'p1' })}
                >
                  {!fiveReady
                    ? t('ERST SYSTEME 1–5 LÖSEN', 'SOLVE SYSTEMS 1–5 FIRST')
                    : state.metaLeftSolved
                      ? state.metaRightSolved
                        ? t('CODE 332–812 KOMPLETT ✓', 'CODE 332–812 COMPLETE ✓')
                        : t('LINKS (332) OK ✓ · WARTE AUF S2', 'LEFT (332) OK ✓ · WAITING FOR P2')
                      : errMeta
                        ? t('FALSCHER TEIL-CODE!', 'WRONG HALF CODE!')
                        : t('LINKE 3 STELLEN VERRIEGELN', 'LOCK LEFT 3 DIGITS')}
                </button>
              </div>
            </div>
          </section>

          {/* Bottom-Right: Synchronized Emergency Brake Lever */}
          <div className="ex-finale-slot" style={{ left: 646, top: 440, width: 580, height: 246 }}>
            <SyncFinaleButton
              role="p1"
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
                dispatch({ type: 'PRESS_EXPRESS_FINALE', role: 'p1', isSolo });
              }}
            />
          </div>
        </>
      )}

      {/* =========================================================
          WALL 2: SYSTEM 3 (CABIN SWAP) + SYSTEM 5 (TELEGRAPH SENDER)
         ========================================================= */}
      {view === 2 && (
        <>
          {/* System 3: Shared-Corridor 5-Passenger Swap (P1 swaps 0↔1, 1↔2) */}
          <section className="abyss-panel" style={{ left: 54, top: 66, width: 1172, height: 310 }}>
            <div className="abyss-title-bar">
              <span>{t('ABTEIL-TAUSCH 1–5 · SCHLAFWAGEN-FLUR (SYSTEM 3)', 'CABIN SWAP 1–5 · SLEEPER CORRIDOR (SYSTEM 3)')}</span>
              <span className="abyss-pill">
                {state.sys3Solved
                  ? t('MANIFEST OK ✓ · WAGON = 07', 'MANIFEST OK ✓ · WAGON = 07')
                  : t('DEIN BEREICH: ABTEILE 1–3', 'YOUR ZONE: CABINS 1–3')}
              </span>
            </div>

            <div className={`ex-cabin-wrap ${errCabin ? 'shake-error' : ''}`}>
              <div className="ex-cabin-row">
                {state.passengers.map((pax, idx) => {
                  const info = PASSENGER_LABELS[pax];
                  const canSwapAfter = idx === 0 || idx === 1;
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
                              dispatch({ type: 'SWAP_PASSENGERS', pairIndex: idx as 0 | 1, by: 'p1' });
                            }}
                          >
                            <ArrowLeftRight size={15} />
                            <span>
                              {idx + 1}↔{idx + 2}
                            </span>
                          </button>
                        ) : (
                          <div className="ex-swap-locked" title={t('Nur Gepäckwagen (S2)', 'Baggage Car (P2) only')}>
                            <Lock size={14} />
                            <span>{t('S2', 'P2')}</span>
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
                <ol className="ex-clues-list">
                  <li>{t('Der Diplomat sitzt in Abteil 1.', 'The Diplomat sits in Compartment 1.')}</li>
                  <li>{t('Der Arzt sitzt genau in der Mitte (Abteil 3).', 'The Doctor sits right in the middle (Compartment 3).')}</li>
                  <li>
                    {t(
                      'Die Gräfin sitzt direkt neben dem Arzt, aber nicht neben dem Diplomat.',
                      'The Countess sits directly next to the Doctor, but not next to the Diplomat.'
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
                        onClick={() => dispatch({ type: 'SUBMIT_PASSENGERS', by: 'p1' })}
                      >
                        {errCabin
                          ? t('REIHENFOLGE FALSCH!', 'WRONG ORDER!')
                          : t('ABTEILE PRÜFEN', 'VERIFY CABINS')}
                      </button>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: '#cbd5e1', textAlign: 'center' }}>
                        {t('Hinweise 4–5 im Gepäckwagen (Wand 3)', 'Clues 4–5 in Baggage Car (Wall 3)')}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* System 5: Live Telegraph Sender */}
          <section className="abyss-panel" style={{ left: 54, top: 392, width: 1172, height: 294 }}>
            <div className="abyss-title-bar">
              <span>{t('TELEGRAPHEN-PINGPONG · MESSING-MORSE-SENDER (SYSTEM 5)', 'TELEGRAPH PING-PONG · BRASS MORSE SENDER (SYSTEM 5)')}</span>
              <span className="abyss-pill">
                {state.sys5Solved
                  ? t('STATION BESTÄTIGT: BERN ✓', 'STATION CONFIRMED: BERN ✓')
                  : t('LIVE → GEPÄCKWAGEN WAND 2', 'LIVE → BAGGAGE CAR WALL 2')}
              </span>
            </div>

            {!state.sys5Solved && (
              <div style={{ padding: '6px 16px 0' }}>
                <TaskTimerBar
                  startedAt={state.sys5TimerStartedAt}
                  durationSec={60}
                  isSolo={isSolo}
                  solved={state.sys5Solved}
                  timedOutAt={state.sys5TimedOutAt}
                  onTimeout={handleTimeoutSys5}
                />
              </div>
            )}

            <div style={{ flex: 1, padding: '6px 16px 10px', display: 'grid', gridTemplateColumns: '320px 1fr', gap: 16, alignItems: 'stretch' }}>
              {/* Secret Destination Card & Read-Only Morse Reference */}
              <div
                style={{
                  background: 'linear-gradient(180deg, #1b0e14, #10070b)',
                  border: '1.5px solid #b47b34',
                  borderRadius: 8,
                  padding: '8px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 12, color: '#fde68a', letterSpacing: '0.08em' }}>
                    {t('GEHEIMER ZIELBAHNHOF · REFERENZ', 'SECRET STATION · MORSE GUIDE')}
                  </span>
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      background: lampLit ? '#fde047' : '#3a2210',
                      boxShadow: lampLit ? '0 0 16px #fbbf24' : 'none',
                      border: '1.5px solid #b47b34',
                    }}
                  />
                </div>

                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 30,
                    fontWeight: 700,
                    letterSpacing: '0.28em',
                    color: '#fde047',
                    textAlign: 'center',
                    padding: '4px 0',
                    background: 'rgba(0,0,0,0.4)',
                    borderRadius: 6,
                    border: '1px solid #855a26',
                  }}
                >
                  BERN
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5 }}>
                  {STATION_LETTERS.map((item) => (
                    <div
                      key={item.char}
                      style={{
                        background: 'rgba(26, 12, 18, 0.85)',
                        border: '1px dashed #855a26',
                        borderRadius: 5,
                        padding: '4px 4px',
                        color: '#fef3c7',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 1,
                        userSelect: 'none',
                      }}
                    >
                      <strong style={{ fontFamily: 'var(--font-display)', fontSize: 13, color: '#fde047' }}>{item.char}</strong>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#fcd34d' }}>{item.code}</span>
                    </div>
                  ))}
                </div>

                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#cbd5e1', textAlign: 'center' }}>
                  {t('Tippe Punkt (•), Strich (—) & Trenner (/) rechts manuell!', 'Tap Dot (•), Dash (—) & Next (/) manually on the right!')}
                </span>
              </div>

              {/* Brass Manual Keyer + Live Tape Preview */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 6 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 0.9fr 0.7fr', gap: 10 }}>
                  <button
                    type="button"
                    className="industrial-btn amber-btn"
                    style={{ height: 54, flexDirection: 'column', gap: 2 }}
                    disabled={state.sys5Solved}
                    onClick={() => sendMorseSymbol('.')}
                  >
                    <span style={{ fontSize: 20, lineHeight: 1 }}>•</span>
                    <span>{t('PUNKT (DOT)', 'DOT (•)')}</span>
                  </button>

                  <button
                    type="button"
                    className="industrial-btn amber-btn"
                    style={{ height: 54, flexDirection: 'column', gap: 2 }}
                    disabled={state.sys5Solved}
                    onClick={() => sendMorseSymbol('-')}
                  >
                    <span style={{ fontSize: 20, lineHeight: 1 }}>—</span>
                    <span>{t('STRICH (DASH)', 'DASH (—)')}</span>
                  </button>

                  <button
                    type="button"
                    className="industrial-btn slate-btn"
                    style={{ height: 54, flexDirection: 'column', gap: 2 }}
                    disabled={state.sys5Solved}
                    onClick={() => sendMorseSymbol('/')}
                  >
                    <Radio size={16} />
                    <span>{t('TRENNER (/)', 'NEXT (/)')}</span>
                  </button>

                  <button
                    type="button"
                    className="industrial-btn slate-btn"
                    style={{ height: 54, flexDirection: 'column', gap: 2 }}
                    disabled={state.sys5Solved || state.telegraphTape.length === 0}
                    onClick={() => {
                      bunkerAudio.playPaper();
                      dispatch({ type: 'CLEAR_TELEGRAPH_TAPE', by: 'p1' });
                    }}
                  >
                    <Delete size={16} />
                    <span>{t('LEEREN', 'CLEAR')}</span>
                  </button>
                </div>

                {/* Live Paper Ticker Tape Mirror */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3, fontFamily: 'var(--font-mono)', fontSize: 10.5, color: '#fde68a' }}>
                    <span>{t('LIVE-LOCHSTREIFEN (SICHTBAR IM GEPÄCKWAGEN WAND 2):', 'LIVE TICKER TAPE (VISIBLE IN BAGGAGE CAR WALL 2):')}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Volume2 size={12} /> 680 Hz
                    </span>
                  </div>
                  <div className="ex-ticker-strip" style={{ minHeight: 36, padding: '5px 10px' }}>
                    <span className="ex-ticker-text">
                      {state.telegraphTape || t('… warte auf Morse-Impulse …', '… awaiting Morse pulses …')}
                    </span>
                  </div>
                </div>

                <div className="abyss-strip">
                  {state.sys5Solved
                    ? t('GEPÄCKWAGEN HAT „BERN“ ERFOLGREICH DEKODIERT ✓', 'BAGGAGE CAR SUCCESSFULLY DECODED "BERN" ✓')
                    : t(
                        'Jeder Impuls druckt live auf das Papierband im Gepäckwagen. Dein Partner dekodiert & gibt das Wort ein!',
                        'Every pulse prints live onto the Baggage Car ticker tape. Your partner decodes & enters the word!'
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
