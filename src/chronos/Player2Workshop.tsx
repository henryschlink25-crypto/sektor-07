import React, { useEffect, useState } from 'react';
import { Delete } from 'lucide-react';
import { DraggableProp } from '../components/DraggableProp';
import {
  CHRONOS_CODE_KEYS,
  CLOCK_BELLS,
  MAZE_COLS,
  MAZE_LAYOUT,
  MAZE_ROWS,
  MINUTE_VALUES,
  ROMAN_CIPHER,
} from './constants';
import { ChronosSymbol } from './ChronosSymbols';
import { ChronosAction, ChronosState } from './types';
import { VaultKeyButton } from './VaultKeyButton';
import { useLang } from '../i18n/lang';

const BELL_EN: Record<number, { label: string; sealName: string; orderText: string }> = {
  0: { label: 'BELL I', sealName: 'SUN', orderText: '1. First' },
  1: { label: 'BELL II', sealName: 'MOON', orderText: '2. Second' },
  2: { label: 'BELL III', sealName: 'STAR', orderText: '3. Last' },
};

interface Player2WorkshopProps {
  state: ChronosState;
  scale: number;
  isSolo: boolean;
  resetSignal: number;
  modalOpen: boolean;
  dispatch: (action: ChronosAction) => void;
}

const ROMAN_CLOCK_NUMS = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

export const Player2Workshop: React.FC<Player2WorkshopProps> = ({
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
    postcardRight: 22,
    signaturePlate: 26,
  });
  const [topZ, setTopZ] = useState(32);

  const bringToFront = (id: string) => {
    const next = topZ + 1;
    setTopZ(next);
    setZMap((prev) => ({ ...prev, [id]: next }));
  };

  useEffect(() => {
    if (!state.codeErrorAt) {
      setIsCodeError(false);
      return;
    }
    setIsCodeError(true);
    const id = window.setTimeout(() => setIsCodeError(false), 1800);
    return () => window.clearTimeout(id);
  }, [state.codeErrorAt]);

  // Physical keyboard support for the 6-key brass code lock
  useEffect(() => {
    if (!state.mazeSolved || state.codeSolved || modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const key = e.key.toUpperCase();
      if ((CHRONOS_CODE_KEYS as readonly string[]).includes(key)) {
        e.preventDefault();
        dispatch({ type: 'PRESS_CODE_KEY', char: key, by: 'p2' });
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        dispatch({ type: 'BACKSPACE_CODE', by: 'p2' });
      } else if (e.key === 'Escape') {
        e.preventDefault();
        dispatch({ type: 'CLEAR_CODE', by: 'p2' });
      } else if (e.key === 'Enter' && state.codeInput.length === 6) {
        e.preventDefault();
        dispatch({ type: 'SUBMIT_CODE', by: 'p2' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.mazeSolved, state.codeSolved, state.codeInput.length, modalOpen, dispatch]);

  const allBellsLocked = state.lockedBells.every(Boolean);
  const hourAngle = (state.clockHour % 12) * 30 + state.clockMinIdx * 7.5;
  const minAngle = state.clockMinIdx * 90;
  const formattedTime = `${String(state.clockHour).padStart(2, '0')}:${MINUTE_VALUES[state.clockMinIdx]}`;

  return (
    <div className="console-stage chronos-stage chronos-p2">
      <div className="wood-vignette" />
      <div className="chronos-desk-badge">
        {t('WERKBANK B · ASTRO-UHR & ARCHIV', 'WORKBENCH B · ASTRO CLOCK & ARCHIVE')}
      </div>

      {/* =========================================================
          PANEL 1 (TOP LEFT): FEDERSPANNUNG (LIVE-FEEDBACK ZU PHASE 1)
         ========================================================= */}
      <section className="brass-panel" style={{ left: 28, top: 36, width: 416, height: 186 }}>
        <div className="brass-rivet tl" />
        <div className="brass-rivet tr" />
        <div className="brass-rivet bl" />
        <div className="brass-rivet br" />

        <div className="brass-title-bar">
          <span>{t('FEDERSPANNUNG · SCHLOSS-PRÜFER', 'SPRING TENSION · LOCK TESTER')}</span>
          <span className={`mini-led ${state.comboSolved ? 'led-green' : 'led-amber pulse'}`} />
        </div>

        <div className="spring-bulbs-row">
          {[0, 1, 2, 3].map((i) => {
            const lit = state.lastCheckedCorrectCount !== null && i < state.lastCheckedCorrectCount;
            const solved = state.comboSolved;
            return (
              <div key={i} className="spring-bulb-unit">
                <div className={`edison-bulb ${lit ? (solved ? 'is-green' : 'is-amber') : ''}`}>
                  <div className="bulb-glare" />
                </div>
                <span className="bulb-roman">{['I', 'II', 'III', 'IV'][i]}</span>
              </div>
            );
          })}
        </div>

        <div className="lamp-footer-note chronos-footer-strip">
          {state.comboSolved
            ? t('4/4 ZIFFERN KORREKT ✓ · ASTRO-UHR AKTIV!', '4/4 DIGITS CORRECT ✓ · ASTRO CLOCK ACTIVE!')
            : state.lastCheckedCorrectCount === null
              ? t(
                  'Zeigt nach „SCHLOSS PRÜFEN“ (A), wie viele Ziffern exakt stimmen',
                  'Shows how many digits are in the exact right spot after "TEST LOCK" (A)'
                )
              : t(
                  `LETZTE PRÜFUNG: ${state.lastCheckedCorrectCount} VON 4 ZIFFERN AN RICHTIGER STELLE`,
                  `LAST CHECK: ${state.lastCheckedCorrectCount} OF 4 DIGITS IN THE RIGHT SPOT`
                )}
        </div>
      </section>

      {/* =========================================================
          PANEL 2 (MIDDLE LEFT): 4x4-BLAUPAUSE & RÖMISCHE CHIFFRE
         ========================================================= */}
      <section className="brass-panel" style={{ left: 28, top: 236, width: 416, height: 250 }}>
        <div className="brass-rivet tl" />
        <div className="brass-rivet tr" />
        <div className="brass-rivet bl" />
        <div className="brass-rivet br" />

        <div className="brass-title-bar">
          <span>{t('LABYRINTH-BLAUPAUSE & CHIFFRE', 'LABYRINTH BLUEPRINT & CIPHER')}</span>
          <span className={`mini-led ${allBellsLocked ? 'led-green' : 'led-red'}`} />
        </div>

        <div className="blueprint-cipher-split">
          {/* 4x4 Blueprint */}
          <div className={`blueprint-box ${allBellsLocked ? 'is-active' : ''}`}>
            <div className="sub-label">{t('4×4-LAGEPLAN (A1–D4)', '4×4 FLOOR PLAN (A1–D4)')}</div>
            {!allBellsLocked ? (
              <div className="grid-offline">
                {t('VERSCHLEIERT', 'CONCEALED')}
                <small>{t('Alle 3 Glocken arretieren', 'Engage all 3 bells')}</small>
              </div>
            ) : (
              <div className="blueprint-grid-wrap">
                <div className="bp-col-headers">
                  <span />
                  {MAZE_COLS.map((c) => (
                    <span key={c}>{c}</span>
                  ))}
                </div>
                {MAZE_ROWS.map((r, y) => (
                  <div key={r} className="bp-row">
                    <span className="bp-row-label">{r}</span>
                    {MAZE_LAYOUT[y].map((cell, x) => (
                      <div key={`${x}-${y}`} className={`bp-cell bp-${cell}`}>
                        {cell === 'start' && <span>ST</span>}
                        {cell === 'trap' && <span>✖</span>}
                        {cell === 'goal' && <span>{t('ZIEL', 'GOAL')}</span>}
                        {cell === 'sun' && <ChronosSymbol id="sun" size={16} color="#fde047" />}
                        {cell === 'moon' && <ChronosSymbol id="moon" size={16} color="#bae6fd" />}
                        {cell === 'star' && <ChronosSymbol id="star" size={16} color="#fcd34d" />}
                        {cell === 'empty' && <span className="bp-dot">·</span>}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Roman Numeral Cipher Plaque */}
          <div className="cipher-plaque-box">
            <div className="sub-label">{t('RÖMISCHE CHIFFRE', 'ROMAN CIPHER')}</div>
            <div className="brass-plaque chronos-cipher">
              {ROMAN_CIPHER.map((row) => (
                <div key={row.roman} className="cipher-row">
                  <span className="cipher-num">{row.roman}</span>
                  <span className="cipher-arrow">→</span>
                  <span className="cipher-letter">{row.letter}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          PANEL 3 (BOTTOM LEFT): VERSTECKTE REGELN 4–5 (UNTER SIGNATUR-PLAKETTE)
         ========================================================= */}
      <section className="brass-panel" style={{ left: 28, top: 502, width: 416, height: 186 }}>
        <div className="brass-rivet tl" />
        <div className="brass-rivet tr" />
        <div className="brass-rivet bl" />
        <div className="brass-rivet br" />

        <div className="brass-title-bar">
          <span>{t('GRAVUR-NISCHE · MEISTER-ARCHIV', 'ENGRAVED NICHE · MASTER ARCHIVE')}</span>
        </div>

        <div className="engraved-rules-cavity chronos-cavity">
          <div className="engraved-title">{t('CODEWORT-REIHENFOLGE (REGELN 4–5):', 'CODEWORD ORDER (RULES 4–5):')}</div>
          <p>{t('• „Die Sanduhr steht genau auf Position 3.“', '• "The Hourglass stands at exact position 3."')}</p>
          <p>{t('• „Die Feder kommt vor dem Hammer.“', '• "The Feather comes before the Hammer."')}</p>
        </div>
      </section>

      {/* =========================================================
          PANEL 4 (TOP CENTER): GROSSE ASTRO-UHR (INTERAKTIV)
         ========================================================= */}
      <section className="brass-panel" style={{ left: 468, top: 36, width: 418, height: 326 }}>
        <div className="brass-rivet tl" />
        <div className="brass-rivet tr" />
        <div className="brass-rivet bl" />
        <div className="brass-rivet br" />

        <div className="brass-title-bar">
          <span>{t('ASTRONOMISCHE STANDUHR', 'ASTRONOMICAL CLOCK')}</span>
          <span className={`mini-led ${state.comboSolved ? 'led-green' : 'led-red'}`} />
        </div>

        <div className="astro-clock-body">
          <div className={`astro-dial ${state.comboSolved ? 'is-lit' : 'is-off'}`}>
            <svg viewBox="0 0 210 210" className="astro-svg">
              <circle cx="105" cy="105" r="98" fill="#1e150d" stroke="#b4813f" strokeWidth="7" />
              <circle cx="105" cy="105" r="88" fill="#f5ead2" stroke="#7c5222" strokeWidth="2" />
              <circle cx="105" cy="105" r="64" fill="none" stroke="#c9964e" strokeWidth="1" strokeDasharray="3 3" />

              {ROMAN_CLOCK_NUMS.map((num, idx) => {
                const rad = ((idx * 30 - 90) * Math.PI) / 180;
                const x = 105 + Math.cos(rad) * 74;
                const y = 105 + Math.sin(rad) * 74 + 4;
                return (
                  <text key={num} x={x} y={y} textAnchor="middle" className="astro-roman">
                    {num}
                  </text>
                );
              })}

              {/* Hour Hand */}
              <g transform={`translate(105, 105) rotate(${hourAngle})`} className="clock-hand">
                <line x1="0" y1="10" x2="0" y2="-48" stroke="#1c1208" strokeWidth="5.5" strokeLinecap="round" />
              </g>

              {/* Minute Hand */}
              <g transform={`translate(105, 105) rotate(${minAngle})`} className="clock-hand">
                <line x1="0" y1="14" x2="0" y2="-68" stroke="#991b1b" strokeWidth="3.2" strokeLinecap="round" />
              </g>

              <circle cx="105" cy="105" r="7" fill="#b4813f" stroke="#1c1208" strokeWidth="2" />
            </svg>
          </div>

          <div className="clock-controls">
            <div className="clock-ctrl-group">
              <span className="ctrl-tag">{t('STUNDE', 'HOUR')}</span>
              <div className="ctrl-pair">
                <button
                  type="button"
                  className="tune-btn brass-tune"
                  disabled={!state.comboSolved || allBellsLocked}
                  onClick={() => dispatch({ type: 'ADJUST_CLOCK_HOUR', delta: -1, by: 'p2' })}
                >
                  -1h
                </button>
                <button
                  type="button"
                  className="tune-btn brass-tune"
                  disabled={!state.comboSolved || allBellsLocked}
                  onClick={() => dispatch({ type: 'ADJUST_CLOCK_HOUR', delta: 1, by: 'p2' })}
                >
                  +1h
                </button>
              </div>
            </div>

            <div className="clock-readout-pill">
              {state.comboSolved ? formattedTime : '--:--'}
            </div>

            <div className="clock-ctrl-group">
              <span className="ctrl-tag">{t('MINUTE', 'MINUTE')}</span>
              <div className="ctrl-pair">
                <button
                  type="button"
                  className="tune-btn brass-tune"
                  disabled={!state.comboSolved || allBellsLocked}
                  onClick={() => dispatch({ type: 'ADJUST_CLOCK_MIN', delta: -1, by: 'p2' })}
                >
                  -15m
                </button>
                <button
                  type="button"
                  className="tune-btn brass-tune"
                  disabled={!state.comboSolved || allBellsLocked}
                  onClick={() => dispatch({ type: 'ADJUST_CLOCK_MIN', delta: 1, by: 'p2' })}
                >
                  +15m
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          PANEL 5 (TOP RIGHT): GLOCKENSPIEL-FENSTER (3 SIEGEL-REIHENFOLGE)
         ========================================================= */}
      <section className="brass-panel" style={{ left: 908, top: 36, width: 344, height: 274 }}>
        <div className="brass-rivet tl" />
        <div className="brass-rivet tr" />
        <div className="brass-rivet bl" />
        <div className="brass-rivet br" />

        <div className="brass-title-bar">
          <span>{t('GLOCKENSPIEL · SIEGEL-FOLGE', 'CARILLON · SEAL SEQUENCE')}</span>
          <span className={`mini-led ${allBellsLocked ? 'led-green' : 'led-amber'}`} />
        </div>

        <div className="bells-window-body">
          {CLOCK_BELLS.map((bell, idx) => {
            const unlocked = state.lockedBells[idx];
            const enBell = BELL_EN[bell.id];
            return (
              <div key={bell.label} className={`bell-slot ${unlocked ? 'is-unlocked' : ''}`}>
                <div className="bell-slot-left">
                  <strong>{lang === 'en' ? (enBell?.label ?? bell.label) : bell.label}</strong>
                  <span>
                    {unlocked
                      ? `${String(bell.targetHour).padStart(2, '0')}:${MINUTE_VALUES[bell.targetMinIdx]}${lang === 'en' ? '' : ' Uhr'}`
                      : t('STILL', 'SILENT')}
                  </span>
                </div>
                {unlocked ? (
                  <div className="bell-slot-seal">
                    <ChronosSymbol id={bell.sealId} size={26} color="#fde047" />
                    <div>
                      <small>{lang === 'en' ? (enBell?.orderText ?? bell.orderText) : bell.orderText}</small>
                      <strong>{lang === 'en' ? (enBell?.sealName ?? bell.sealName) : bell.sealName}</strong>
                    </div>
                  </div>
                ) : (
                  <span className="bell-locked-txt">{t('Auf A arretieren', 'Engage on A')}</span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================
          PANEL 6 (BOTTOM CENTER): 6-BUCHSTABEN-MESSING-CODESCHLOSS (GLOCKE)
         ========================================================= */}
      <section className="brass-panel" style={{ left: 468, top: 378, width: 418, height: 310 }}>
        <div className="brass-rivet tl" />
        <div className="brass-rivet tr" />
        <div className="brass-rivet bl" />
        <div className="brass-rivet br" />

        <div className="brass-title-bar">
          <span>{t('CHRONOS-TRESOR · CODEWORT', 'CHRONOS VAULT · CODEWORD')}</span>
          <span
            className={`mini-led ${
              state.codeSolved ? 'led-green' : state.mazeSolved ? 'led-amber pulse' : 'led-red'
            }`}
          />
        </div>

        {!state.mazeSolved ? (
          <div className="shutter-closed brass-shutter">
            <div className="shutter-slats" />
            <div className="shutter-label">
              {t('VERRIEGELT · 4×4-LABYRINTH (A) LÖSEN', 'LOCKED · SOLVE 4×4 LABYRINTH (A)')}
            </div>
          </div>
        ) : (
          <div className={`copper-lock-frame ${isCodeError ? 'shake-error' : ''}`}>
            {/* 6-Letter Display + Backspace + Clear */}
            <div className="code-display-row chronos-code-row">
              {[0, 1, 2, 3, 4, 5].map((slot) => (
                <div key={slot} className={`code-slot chronos-slot ${state.codeSolved ? 'is-solved' : ''}`}>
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
                <Delete size={14} />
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

            {/* Hammered Brass Faceplate + 10 Typewriter Keys (incl. decoys) + Lever */}
            <div className="copper-plate-body brass-code-plate">
              <div className="typewriter-keys-area keys-10">
                <div className="tw-row compact-tw-row">
                  {CHRONOS_CODE_KEYS.slice(0, 5).map((char) => (
                    <button
                      key={char}
                      type="button"
                      className="tw-key tw-key-sm"
                      disabled={state.codeSolved || state.codeInput.length >= 6}
                      onClick={() => dispatch({ type: 'PRESS_CODE_KEY', char, by: 'p2' })}
                    >
                      <span>{char}</span>
                    </button>
                  ))}
                </div>
                <div className="tw-row compact-tw-row">
                  {CHRONOS_CODE_KEYS.slice(5, 10).map((char) => (
                    <button
                      key={char}
                      type="button"
                      className="tw-key tw-key-sm"
                      disabled={state.codeSolved || state.codeInput.length >= 6}
                      onClick={() => dispatch({ type: 'PRESS_CODE_KEY', char, by: 'p2' })}
                    >
                      <span>{char}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="copper-lever-slot">
                <button
                  type="button"
                  className={`copper-lever-btn ${state.codeSolved ? 'is-pulled' : ''}`}
                  disabled={state.codeSolved || state.codeInput.length < 6}
                  onClick={() => dispatch({ type: 'SUBMIT_CODE', by: 'p2' })}
                  title={t('Codewort prüfen (Enter)', 'Check codeword (Enter)')}
                >
                  <span className="lever-knob" />
                </button>
                <small>{state.codeSolved ? 'OK ✓' : t('PRÜFEN', 'CHECK')}</small>
              </div>
            </div>

            <div className={`code-status-line ${isCodeError ? 'is-error' : ''}`}>
              {state.codeSolved
                ? t(
                    'CODEWORT AKZEPTIERT ✓ · TRESOR-SCHLÜSSEL FREIGESCHALTET!',
                    'CODEWORD ACCEPTED ✓ · VAULT KEY UNLOCKED!'
                  )
                : isCodeError
                  ? t('FALSCHES CODEWORT – EINGABE ZURÜCKGESETZT', 'WRONG CODEWORD – INPUT RESET')
                  : t(
                      '6-stelliges Codewort eingeben · Hebel oder Enter zum Prüfen',
                      'Enter 6-letter codeword · pull lever or press Enter to check'
                    )}
            </div>
          </div>
        )}
      </section>

      {/* =========================================================
          PANEL 7 (BOTTOM RIGHT): TRESOR-SCHLÜSSEL (FINALE)
         ========================================================= */}
      <div style={{ position: 'absolute', left: 908, top: 478, width: 344, height: 210 }}>
        <VaultKeyButton
          state={state}
          role="p2"
          isSolo={isSolo}
          onTurn={() => dispatch({ type: 'TURN_FINAL_KEY', role: 'p2', isSolo })}
        />
      </div>

      {/* =========================================================
          DRAGGABLE PROPS ON WERKBANK B
         ========================================================= */}

      {/* 1. Torn Postcard Right Half (Phase 1) */}
      <DraggableProp
        initialX={906}
        initialY={324}
        rotation={1.5}
        scale={scale}
        zIndex={zMap.postcardRight}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('postcardRight')}
      >
        <div className="postcard-torn torn-left" style={{ width: 344 }}>
          <div className="postcard-stamp-header">
            {t('POSTKARTE · MEISTER VALERIUS (2/2)', 'POSTCARD · MASTER VALERIUS (2/2)')}
          </div>
          <ol className="postcard-lines">
            <li>{t('… Herz, das niemals lügt.', '… Heart, which never lies.')}</li>
            <li>{t('… schwarze Karte am Tisch.', '… black card on the table.')}</li>
            <li>{t('… Adel mit rotem Stein.', '… royal with the red diamond.')}</li>
            <li>{t('… addiere 3 zu seiner Ziffer!', '… add 3 to its brass digit!')}</li>
          </ol>
        </div>
      </DraggableProp>

      {/* 2. Draggable Loose Brass Signature Plaque covering Rules 4-5! */}
      <DraggableProp
        initialX={42}
        initialY={538}
        rotation={1.4}
        scale={scale}
        zIndex={zMap.signaturePlate}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('signaturePlate')}
        title={t('Meister-Signatur', 'Master Signature')}
      >
        <div className="signature-plate-cover" style={{ width: 388, height: 138 }}>
          <div className="loose-screw ls-tl" />
          <div className="loose-screw ls-br" />
          <div className="sig-ornament">✦ ATELIER VALERIUS · ANNO 1894 ✦</div>
          <strong>{t('MEISTER-SIGNATUR', 'MASTER SIGNATURE')}</strong>
          <span>
            {t('PLAKETTE LOCKERT SICH · SCHRAUBEN LÖSEN SICH', 'LOOSE PLAQUE · SCREWS COMING UNDONE')}
          </span>
        </div>
      </DraggableProp>
    </div>
  );
};
