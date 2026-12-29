import React, { useEffect, useMemo, useState } from 'react';
import { Delete } from 'lucide-react';
import {
  CIPHER_PLAQUE,
  CODE_KEYS,
  LAMPS,
  RADIO_CHANNELS,
  SECURITY_GRID,
} from '../game/constants';
import { getLampStates, isFirstThreeCablesCorrect } from '../game/engine';
import { GameAction, GameState } from '../game/types';
import { DraggableProp } from './DraggableProp';
import { EmergencyButton } from './EmergencyButton';
import { BunkerSymbol } from './Symbols';
import { useLang } from '../i18n/lang';

const LAMP_COLOR_EN: Record<string, string> = {
  ROT: 'RED',
  BLAU: 'BLUE',
  GRÜN: 'GREEN',
  GELB: 'YELLOW',
  WEISS: 'WHITE',
};

interface Player2ConsoleProps {
  state: GameState;
  scale: number;
  isSolo: boolean;
  resetSignal: number;
  modalOpen: boolean;
  dispatch: (action: GameAction) => void;
}

export const Player2Console: React.FC<Player2ConsoleProps> = ({
  state,
  scale,
  isSolo,
  resetSignal,
  modalOpen,
  dispatch,
}) => {
  const { lang, t } = useLang();
  const [isCodeError, setIsCodeError] = useState(false);
  const [zMap, setZMap] = useState<Record<string, number>>({
    tornRight: 22,
    metalPlate: 26,
    radioNote: 24,
  });
  const [topZ, setTopZ] = useState(30);

  useEffect(() => {
    if (!state.codeErrorAt) {
      setIsCodeError(false);
      return;
    }
    setIsCodeError(true);
    const id = window.setTimeout(() => setIsCodeError(false), 1800);
    return () => window.clearTimeout(id);
  }, [state.codeErrorAt]);

  // Physical keyboard support for the copper typewriter code lock
  useEffect(() => {
    if (!state.patchSolved || state.codeSolved || modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const key = e.key.toUpperCase();
      if ((CODE_KEYS as readonly string[]).includes(key)) {
        e.preventDefault();
        dispatch({ type: 'PRESS_CODE_KEY', char: key, by: 'p2' });
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        dispatch({ type: 'BACKSPACE_CODE', by: 'p2' });
      } else if (e.key === 'Escape') {
        e.preventDefault();
        dispatch({ type: 'CLEAR_CODE', by: 'p2' });
      } else if (e.key === 'Enter' && state.codeInput.length === 5) {
        e.preventDefault();
        dispatch({ type: 'SUBMIT_CODE', by: 'p2' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.patchSolved, state.codeSolved, state.codeInput.length, modalOpen, dispatch]);

  const bringToFront = (id: string) => {
    const next = topZ + 1;
    setTopZ(next);
    setZMap((prev) => ({ ...prev, [id]: next }));
  };

  const lampStates = useMemo(() => getLampStates(state.switches), [state.switches]);
  const gridActive = isFirstThreeCablesCorrect(state.cables);

  // Map 100..150 MHz to dial angle -130deg .. +130deg
  const dialAngle = -130 + ((state.radioFreq - 100) / 50) * 260;

  const adjustFreq = (delta: number) => {
    if (!state.powerRestored) return;
    const next = Math.round(Math.max(100, Math.min(150, state.radioFreq + delta)) * 2) / 2;
    dispatch({ type: 'SET_RADIO_FREQ', freq: next, by: 'p2' });
  };

  return (
    <div className={`console-stage p2-stage ${state.powerRestored ? 'power-on' : 'power-off'}`}>
      <div className="console-bg-rivets" />
      <div className="desk-plate-badge">
        {t('LEITSTAND B · FUNK & DIAGNOSE', 'CONSOLE B · RADIO & DIAGNOSTICS')}
      </div>

      {/* =========================================================
          PANEL 1 (TOP LEFT): 5 FARBIGE GLÜHLAMPEN (LIVE VON S1!)
         ========================================================= */}
      <section className="steel-panel panel-lamps" style={{ left: 28, top: 36, width: 416, height: 224 }}>
        <div className="panel-screw tl" />
        <div className="panel-screw tr" />
        <div className="panel-screw bl" />
        <div className="panel-screw br" />

        <div className="panel-title-bar">
          <span>{t('KONTROLLLAMPEN A–E (LIVE-RELAIS)', 'INDICATOR LAMPS A–E (LIVE RELAYS)')}</span>
          <span className={`mini-led ${state.powerRestored ? 'led-green' : 'led-amber pulse'}`} />
        </div>

        <div className="lamp-bank">
          {LAMPS.map((lamp) => {
            const isLit = lampStates[lamp.id];
            return (
              <div key={lamp.id} className="lamp-unit">
                <div className="lamp-socket">
                  <div
                    className={`glass-bulb ${isLit ? 'is-lit' : ''}`}
                    style={{
                      backgroundColor: isLit ? lamp.hex : '#1f2937',
                      boxShadow: isLit
                        ? `0 0 22px ${lamp.glow}, 0 0 42px ${lamp.glow}, inset 0 -6px 12px rgba(0,0,0,0.28)`
                        : 'inset 0 -8px 14px rgba(0,0,0,0.65)',
                      borderColor: lamp.hex,
                    }}
                  >
                    <div className="bulb-filament" />
                    <div className="bulb-glare" />
                  </div>
                </div>
                <div className="lamp-plate">
                  <strong>{lamp.id}</strong>
                  <span>{lang === 'en' ? (LAMP_COLOR_EN[lamp.colorName] ?? lamp.colorName) : lamp.colorName}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lamp-footer-note">
          {state.powerRestored
            ? t('HILFSSTROM EINGESPEIST ✓ · RELAIS VERBUNDEN', 'AUX POWER ENGAGED ✓ · RELAYS LINKED')
            : t('Reagiert live auf Kippschalter an Leitstand A', 'Responds live to toggle switches on Console A')}
        </div>
      </section>

      {/* =========================================================
          PANEL 2 (MIDDLE LEFT): 3x3-RASTER & CHIFFRE-PLAKETTE
         ========================================================= */}
      <section className="steel-panel panel-grid-cipher" style={{ left: 28, top: 276, width: 416, height: 210 }}>
        <div className="panel-screw tl" />
        <div className="panel-screw tr" />
        <div className="panel-screw bl" />
        <div className="panel-screw br" />

        <div className="panel-title-bar">
          <span>{t('DIAGNOSE-RASTER & CHIFFRE', 'DIAGNOSTIC GRID & CIPHER')}</span>
          <span className={`mini-led ${gridActive ? 'led-green' : 'led-red'}`} />
        </div>

        <div className="grid-cipher-split">
          {/* 3x3 Security Grid */}
          <div className={`security-grid-box ${gridActive ? 'is-active' : ''}`}>
            <div className="sub-label">{t('3x3-LEITUNGSRASTER', '3×3 LINE GRID')}</div>
            {!gridActive ? (
              <div className="grid-offline">
                {t('INAKTIV', 'OFFLINE')}
                <small>{t('3 Hauptkabel an Leitstand A stecken', 'Connect 3 main cables on Console A')}</small>
              </div>
            ) : (
              <div className="grid-3x3">
                {SECURITY_GRID.flat().map((num) => {
                  const isStart = num === 2;
                  return (
                    <div key={num} className={`grid-cell ${isStart ? 'is-start' : ''}`}>
                      <span>{num}</span>
                      {isStart && <small>START</small>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Brass Cipher Plaque */}
          <div className="cipher-plaque-box">
            <div className="sub-label">{t('CHIFFRE-TABELLE', 'CIPHER TABLE')}</div>
            <div className="brass-plaque">
              {CIPHER_PLAQUE.map((entry) => (
                <div key={entry.num} className="cipher-row">
                  <span className="cipher-num">{entry.num}</span>
                  <span className="cipher-arrow">→</span>
                  <span className="cipher-letter">{entry.letter}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          PANEL 3 (BOTTOM LEFT): VERSTECKTE REGEL-GRAVUR (UNTER METALLPLATTE!)
         ========================================================= */}
      <section className="steel-panel panel-hidden-rules" style={{ left: 28, top: 502, width: 416, height: 186 }}>
        <div className="panel-screw tl" />
        <div className="panel-screw tr" />
        <div className="panel-screw bl" />
        <div className="panel-screw br" />

        <div className="panel-title-bar">
          <span>{t('WARTUNGSSCHACHT B-4', 'MAINTENANCE BAY B-4')}</span>
        </div>

        <div className="engraved-rules-cavity">
          <div className="engraved-title">{t('CODEWORT-REIHENFOLGE (TEIL 2):', 'CODEWORD ORDER (PART 2):')}</div>
          <p>{t('• „Das Zahnrad sitzt genau in der Mitte.“', '• "The Gear sits right in the middle."')}</p>
          <p>{t('• „Das Auge folgt direkt auf das Zahnrad.“', '• "The Eye follows directly after the Gear."')}</p>
        </div>
      </section>

      {/* =========================================================
          PANEL 4 (TOP CENTER): KURZWELLEN-FUNKGERÄT (ZENITH-STYLE!)
         ========================================================= */}
      <section className="steel-panel panel-radio" style={{ left: 468, top: 36, width: 420, height: 326 }}>
        <div className="panel-screw tl" />
        <div className="panel-screw tr" />
        <div className="panel-screw bl" />
        <div className="panel-screw br" />

        <div className="panel-title-bar">
          <span>{t('KURZWELLEN-EMPFÄNGER · KW-07', 'SHORTWAVE RECEIVER · SW-07')}</span>
          <div className="channel-leds">
            {RADIO_CHANNELS.map((ch, idx) => (
              <span
                key={ch.label}
                className={`ch-pill ${state.lockedChannels[idx] ? 'is-locked' : ''}`}
              >
                {ch.label}
              </span>
            ))}
          </div>
        </div>

        <div className="radio-body">
          {/* Circular Vintage Dial */}
          <div className={`zenith-dial ${state.powerRestored ? 'is-lit' : 'is-off'}`}>
            <svg viewBox="0 0 210 210" className="zenith-svg">
              <circle cx="105" cy="105" r="98" fill="#18120c" stroke="#92623a" strokeWidth="7" />
              <circle cx="105" cy="105" r="88" fill="#0f0c09" stroke="#d97706" strokeWidth="1.5" opacity="0.65" />

              {/* Tick marks & frequency numbers 100..150 */}
              {Array.from({ length: 26 }, (_, i) => {
                const freq = 100 + i * 2;
                const deg = -130 + (i / 25) * 260;
                const rad = ((deg - 90) * Math.PI) / 180;
                const isMajor = freq % 10 === 0;
                const rOuter = 84;
                const rInner = isMajor ? 72 : 77;
                const rText = 58;
                return (
                  <g key={freq}>
                    <line
                      x1={105 + Math.cos(rad) * rInner}
                      y1={105 + Math.sin(rad) * rInner}
                      x2={105 + Math.cos(rad) * rOuter}
                      y2={105 + Math.sin(rad) * rOuter}
                      stroke={isMajor ? '#fcd34d' : '#9ca3af'}
                      strokeWidth={isMajor ? '2.2' : '1.2'}
                    />
                    {isMajor && (
                      <text
                        x={105 + Math.cos(rad) * rText}
                        y={105 + Math.sin(rad) * rText + 4}
                        textAnchor="middle"
                        className="zenith-num"
                      >
                        {freq}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Brand Stamp */}
              <text x="105" y="92" textAnchor="middle" className="zenith-brand">
                {t('SEKTOR-KW', 'SEKTOR-SW')}
              </text>
              <text x="105" y="138" textAnchor="middle" className="zenith-freq-readout">
                {state.powerRestored ? `${state.radioFreq.toFixed(1)} MHz` : '---.- MHz'}
              </text>

              {/* Rotating Red Pointer */}
              <g transform={`translate(105, 105) rotate(${dialAngle})`} className="zenith-needle">
                <line x1="0" y1="16" x2="0" y2="-82" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
                <circle cx="0" cy="0" r="11" fill="#3f2e1d" stroke="#d97706" strokeWidth="2.5" />
                <circle cx="0" cy="0" r="4" fill="#fbbf24" />
              </g>
            </svg>
          </div>

          {/* Tuning Controls */}
          <div className="radio-controls">
            <input
              type="range"
              min={100}
              max={150}
              step={0.5}
              value={state.radioFreq}
              disabled={!state.powerRestored}
              onChange={(e) =>
                dispatch({ type: 'SET_RADIO_FREQ', freq: parseFloat(e.target.value), by: 'p2' })
              }
              className="radio-slider"
              aria-label={t('Kurzwellen-Frequenz einstellen', 'Tune shortwave frequency')}
            />
            <div className="radio-btn-row">
              <button type="button" className="tune-btn" disabled={!state.powerRestored} onClick={() => adjustFreq(-5)}>
                -5
              </button>
              <button type="button" className="tune-btn" disabled={!state.powerRestored} onClick={() => adjustFreq(-0.5)}>
                -0.5
              </button>
              <span className="freq-badge">
                {state.powerRestored ? `${state.radioFreq.toFixed(1)}` : t('AUS', 'OFF')}
              </span>
              <button type="button" className="tune-btn" disabled={!state.powerRestored} onClick={() => adjustFreq(0.5)}>
                +0.5
              </button>
              <button type="button" className="tune-btn" disabled={!state.powerRestored} onClick={() => adjustFreq(5)}>
                +5
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          PANEL 5 (TOP RIGHT): OSZILLOSKOP CRT-MONITOR
         ========================================================= */}
      <section className="steel-panel panel-crt" style={{ left: 912, top: 36, width: 340, height: 304 }}>
        <div className="panel-screw tl" />
        <div className="panel-screw tr" />
        <div className="panel-screw bl" />
        <div className="panel-screw br" />

        <div className="panel-title-bar">
          <span>{t('OSZILLOSKOP · SIGNAL-DEKODER', 'OSCILLOSCOPE · SIGNAL DECODER')}</span>
          <span className={`mini-led ${state.powerRestored ? 'led-green' : 'led-red'}`} />
        </div>

        <div className={`crt-screen ${state.powerRestored ? 'is-on' : 'is-off'}`}>
          <div className="crt-scanlines" />
          {!state.powerRestored ? (
            <div className="crt-offline-msg">{t('KEINE SPANNUNG', 'NO POWER')}</div>
          ) : !state.lockedChannels.some(Boolean) ? (
            <div className="crt-noise-wrap">
              <svg viewBox="0 0 280 90" className="crt-wave-svg">
                <path
                  d="M0 45 Q 18 12, 35 45 T 70 45 T 105 45 T 140 45 T 175 45 T 210 45 T 245 45 T 280 45"
                  fill="none"
                  stroke="#4ade80"
                  strokeWidth="2"
                  opacity="0.7"
                />
              </svg>
              <div className="crt-wait-txt">
                {t('SUCHE TRÄGERSIGNAL…', 'SCANNING FOR CARRIER…')}
                <small>{t('Frequenz drehen · Leitstand A sperrt bei 100 %', 'Tune frequency · Console A locks at 100%')}</small>
              </div>
            </div>
          ) : (
            <div className="crt-channels-list">
              {RADIO_CHANNELS.map((ch, idx) => {
                const locked = state.lockedChannels[idx];
                return (
                  <div key={ch.label} className={`crt-ch-row ${locked ? 'is-locked' : 'is-empty'}`}>
                    <div className="crt-ch-meta">
                      <strong>{ch.label}</strong>
                      <span>{locked ? `${ch.targetFreq.toFixed(1)} MHz` : '---.-'}</span>
                    </div>
                    {locked ? (
                      <div className="crt-ch-signal">
                        <BunkerSymbol id={ch.symbolId} size={34} color="#4ade80" />
                        <span className="crt-morse">{ch.morse}</span>
                      </div>
                    ) : (
                      <span className="crt-unscanned">{t('NICHT GESPERRT', 'NOT LOCKED')}</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================
          PANEL 6 (BOTTOM CENTER): KUPFER-CODESCHLOSS (SCHREIBMASCHINEN-TASTEN!)
         ========================================================= */}
      <section className="steel-panel panel-codelock" style={{ left: 468, top: 382, width: 420, height: 306 }}>
        <div className="panel-screw tl" />
        <div className="panel-screw tr" />
        <div className="panel-screw bl" />
        <div className="panel-screw br" />

        <div className="panel-title-bar">
          <span>{t('PANZERSCHOTT · CODE-EINGABE', 'BLAST DOOR · CODE ENTRY')}</span>
          <span className={`mini-led ${state.codeSolved ? 'led-green' : state.patchSolved ? 'led-amber pulse' : 'led-red'}`} />
        </div>

        {!state.patchSolved ? (
          <div className="shutter-closed">
            <div className="shutter-slats" />
            <div className="shutter-label">
              {t('PANZERBLENDE GESPERRT · PATCHFELD (A) VERKABELN', 'SHUTTER LOCKED · WIRE PATCHBAY (A)')}
            </div>
          </div>
        ) : (
          <div className={`copper-lock-frame ${isCodeError ? 'shake-error' : ''}`}>
            {/* 5-Letter Display + Backspace & Clear */}
            <div className="code-display-row">
              {[0, 1, 2, 3, 4].map((slot) => (
                <div key={slot} className={`code-slot ${state.codeSolved ? 'is-solved' : ''}`}>
                  {state.codeInput[slot] ?? '_'}
                </div>
              ))}
              <button
                type="button"
                className="code-clear-btn code-bs-btn"
                disabled={state.codeSolved || state.codeInput.length === 0}
                onClick={() => dispatch({ type: 'BACKSPACE_CODE', by: 'p2' })}
                title={t('Letztes Zeichen löschen (Backspace)', 'Delete last character (Backspace)')}
                aria-label={t('Letztes Zeichen löschen', 'Delete last character')}
              >
                <Delete size={15} />
              </button>
              <button
                type="button"
                className="code-clear-btn"
                disabled={state.codeSolved || state.codeInput.length === 0}
                onClick={() => dispatch({ type: 'CLEAR_CODE', by: 'p2' })}
                title={t('Eingabe komplett löschen (Esc)', 'Clear all input (Esc)')}
              >
                CLR
              </button>
            </div>

            {/* Hammered Copper Faceplate + 10 Typewriter Keys (incl. decoys) + Right Lever */}
            <div className="copper-plate-body">
              <div className="typewriter-keys-area keys-10">
                <div className="tw-row compact-tw-row">
                  {CODE_KEYS.slice(0, 5).map((char) => (
                    <button
                      key={char}
                      type="button"
                      className="tw-key tw-key-sm"
                      disabled={state.codeSolved || state.codeInput.length >= 5}
                      onClick={() => dispatch({ type: 'PRESS_CODE_KEY', char, by: 'p2' })}
                    >
                      <span>{char}</span>
                    </button>
                  ))}
                </div>
                <div className="tw-row compact-tw-row">
                  {CODE_KEYS.slice(5, 10).map((char) => (
                    <button
                      key={char}
                      type="button"
                      className="tw-key tw-key-sm"
                      disabled={state.codeSolved || state.codeInput.length >= 5}
                      onClick={() => dispatch({ type: 'PRESS_CODE_KEY', char, by: 'p2' })}
                    >
                      <span>{char}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Pull Lever (homage to Enchambered copper box lever) */}
              <div className="copper-lever-slot">
                <button
                  type="button"
                  className={`copper-lever-btn ${state.codeSolved ? 'is-pulled' : ''}`}
                  disabled={state.codeSolved || state.codeInput.length < 5}
                  onClick={() => dispatch({ type: 'SUBMIT_CODE', by: 'p2' })}
                  title={t('Code bestätigen', 'Submit code')}
                >
                  <span className="lever-knob" />
                </button>
                <small>{state.codeSolved ? 'OK ✓' : t('PRÜFEN', 'CHECK')}</small>
              </div>
            </div>

            <div className={`code-status-line ${isCodeError ? 'is-error' : ''}`}>
              {state.codeSolved
                ? t(
                    'CODE AKZEPTIERT ✓ · NOT-ENTRIEGELUNG FREIGESCHALTET!',
                    'CODE ACCEPTED ✓ · EMERGENCY RELEASE UNLOCKED!'
                  )
                : isCodeError
                  ? t('FALSCHES CODEWORT – EINGABE ZURÜCKGESETZT', 'WRONG CODEWORD – INPUT RESET')
                  : t(
                      '5-stelliges Codewort eingeben · Hebel oder Enter zum Prüfen',
                      'Enter 5-letter codeword · pull lever or press Enter to check'
                    )}
            </div>
          </div>
        )}
      </section>

      {/* =========================================================
          PANEL 7 (BOTTOM RIGHT): NOT-ENTRIEGELUNG (FINALE)
         ========================================================= */}
      <div style={{ position: 'absolute', left: 912, top: 482, width: 340, height: 206 }}>
        <EmergencyButton
          state={state}
          role="p2"
          isSolo={isSolo}
          onPress={() => dispatch({ type: 'PRESS_FINAL_BUTTON', role: 'p2', isSolo })}
        />
      </div>

      {/* =========================================================
          DRAGGABLE TACTILE PROPS ON LEITSTAND B
         ========================================================= */}

      {/* 1. Right Torn Half of Power Instructions */}
      <DraggableProp
        initialX={914}
        initialY={346}
        rotation={1.6}
        scale={scale}
        zIndex={zMap.tornRight}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('tornRight')}
      >
        <div className="paper-torn torn-left" style={{ width: 328 }}>
          <div className="paper-stamp">{t('DIENSTANWEISUNG (2/2)', 'OPERATING MANUAL (2/2)')}</div>
          <ol className="torn-list">
            <li>{t('… warmen Farben EIN, kalte AUS.', '… warm colors ON, cool colors OFF.')}</li>
            <li>{t('… Blitz-Symbols wird umgekehrt.', '… Bolt symbol is inverted.')}</li>
            <li>{t('… wenn Schalter I auf EIN steht.', '… if Switch I is ON.')}</li>
          </ol>
        </div>
      </DraggableProp>

      {/* 2. Draggable Steel Inspection Plate covering the 2 engraved rules bottom-left! */}
      <DraggableProp
        initialX={42}
        initialY={538}
        rotation={1.3}
        scale={scale}
        zIndex={zMap.metalPlate}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('metalPlate')}
        title={t('Wartungsklappe B-4', 'Maintenance Hatch B-4')}
      >
        <div className="inspection-plate-cover" style={{ width: 388, height: 138 }}>
          <div className="loose-screw ls-tl" />
          <div className="loose-screw ls-br" />
          <div className="plate-grip-lines" />
          <div className="plate-cover-text">
            <strong>{t('WARTUNGSKLAPPE B-4', 'MAINTENANCE HATCH B-4')}</strong>
            <span>{t('SCHRAUBEN LOCKERN SICH · VORSICHT', 'LOOSE SCREWS · HANDLE WITH CARE')}</span>
          </div>
          <div className="plate-grip-lines" />
        </div>
      </DraggableProp>
    </div>
  );
};
