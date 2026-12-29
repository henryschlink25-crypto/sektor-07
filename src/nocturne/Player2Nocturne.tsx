import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Delete } from 'lucide-react';
import { DraggableProp } from '../components/DraggableProp';
import { useLang } from '../i18n/lang';
import { GLYPH_ORDER, NOCTURNE_CIPHERTEXT, OVERLAY_EAST } from './constants';
import { DoorBoltButton } from './DoorBoltButton';
import { NocturneGlyph } from './NocturneGlyphs';
import { GlyphId, NocturneAction, NocturneState } from './types';

interface Player2NocturneProps {
  state: NocturneState;
  scale: number;
  isSolo: boolean;
  resetSignal: number;
  modalOpen: boolean;
  dispatch: (action: NocturneAction) => void;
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

const GLYPH_LABELS_EN: Record<GlyphId, string> = {
  sun: 'Sun',
  moon: 'Moon',
  eye: 'Eye',
  snake: 'Snake',
  chalice: 'Chalice',
  dagger: 'Dagger',
  scales: 'Scales',
  raven: 'Raven',
};

export const Player2Nocturne: React.FC<Player2NocturneProps> = ({
  state,
  scale,
  isSolo,
  resetSignal,
  modalOpen,
  dispatch,
}) => {
  const { lang, t } = useLang();
  const [isGlyphError, setIsGlyphError] = useState(false);
  const [isWordError, setIsWordError] = useState(false);
  const [zMap, setZMap] = useState<Record<string, number>>({
    owlPage1: 22,
    diaryCover: 28,
  });
  const [topZ, setTopZ] = useState(32);

  const bringToFront = (id: string) => {
    const next = topZ + 1;
    setTopZ(next);
    setZMap((prev) => ({ ...prev, [id]: next }));
  };

  useEffect(() => {
    if (!state.glyphErrorAt) {
      setIsGlyphError(false);
      return;
    }
    setIsGlyphError(true);
    const id = window.setTimeout(() => setIsGlyphError(false), 1600);
    return () => window.clearTimeout(id);
  }, [state.glyphErrorAt]);

  useEffect(() => {
    if (!state.wordErrorAt) {
      setIsWordError(false);
      return;
    }
    setIsWordError(true);
    const id = window.setTimeout(() => setIsWordError(false), 1600);
    return () => window.clearTimeout(id);
  }, [state.wordErrorAt]);

  // Full A-Z Physical Keyboard support for Seal 4!
  useEffect(() => {
    if (state.seal4Solved || modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const key = e.key.toUpperCase();
      if (/^[A-Z]$/.test(key)) {
        e.preventDefault();
        dispatch({ type: 'PRESS_WORD_CHAR', char: key, by: 'p2' });
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        dispatch({ type: 'BACKSPACE_WORD', by: 'p2' });
      } else if (e.key === 'Escape') {
        e.preventDefault();
        dispatch({ type: 'CLEAR_WORD', by: 'p2' });
      } else if (e.key === 'Enter' && state.wordInput.length === 6) {
        e.preventDefault();
        dispatch({ type: 'SUBMIT_WORD', by: 'p2' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.seal4Solved, state.wordInput.length, modalOpen, dispatch]);

  const keyboardRows = lang === 'en' ? QWERTY_ROWS : QWERTZ_ROWS;

  return (
    <div className="console-stage nocturne-stage nocturne-east">
      <div className="wood-vignette" />
      <div className="nocturne-desk-badge">{t('VILLA NOCTURNE · ARBEITSZIMMER OST', 'VILLA NOCTURNE · STUDY EAST')}</div>

      {/* =========================================================
          SEAL 2 (TOP LEFT): 4-GLYPHEN-SCHLOSS 🦉 (8 SYMBOLE PRO RING!)
         ========================================================= */}
      <section className="nocturne-panel" style={{ left: 28, top: 36, width: 416, height: 286 }}>
        <div className="nocturne-title-bar">
          <span>{t('🦉 GLYPHEN-RINGE (1–4)', '🦉 GLYPH RINGS (1–4)')}</span>
          <span className={`mini-led ${state.seal2Solved ? 'led-green' : 'led-red'}`} />
        </div>

        <div className={`glyph-lock-body ${isGlyphError ? 'shake-error' : ''}`}>
          <div className="glyph-rings-row">
            {state.glyphSlots.map((glyphId, slotIdx) => {
              const deLabel = GLYPH_ORDER.find((g) => g.id === glyphId)?.label ?? glyphId;
              const label = lang === 'en' ? GLYPH_LABELS_EN[glyphId] : deLabel;
              return (
                <div key={slotIdx} className="glyph-ring-col">
                  <span className="glyph-pos-num">{slotIdx + 1}</span>
                  <button
                    type="button"
                    className="wheel-step-btn"
                    disabled={state.seal2Solved}
                    onClick={() =>
                      dispatch({ type: 'CYCLE_GLYPH', slot: slotIdx as 0 | 1 | 2 | 3, delta: -1, by: 'p2' })
                    }
                    aria-label={t(`Ring ${slotIdx + 1} zurück`, `Ring ${slotIdx + 1} previous`)}
                  >
                    <ChevronUp size={16} />
                  </button>
                  <div className={`glyph-window ${state.seal2Solved ? 'is-solved' : ''}`}>
                    <NocturneGlyph
                      id={glyphId}
                      size={36}
                      color={state.seal2Solved ? '#4ade80' : '#fde68a'}
                    />
                    <small>{label}</small>
                  </div>
                  <button
                    type="button"
                    className="wheel-step-btn"
                    disabled={state.seal2Solved}
                    onClick={() =>
                      dispatch({ type: 'CYCLE_GLYPH', slot: slotIdx as 0 | 1 | 2 | 3, delta: 1, by: 'p2' })
                    }
                    aria-label={t(`Ring ${slotIdx + 1} weiter`, `Ring ${slotIdx + 1} next`)}
                  >
                    <ChevronDown size={16} />
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className={`industrial-btn amber-btn full-w sm-btn ${state.seal2Solved ? 'is-done' : ''}`}
            disabled={state.seal2Solved}
            onClick={() => dispatch({ type: 'SUBMIT_GLYPHS', by: 'p2' })}
          >
            {state.seal2Solved ? t('SIEGEL 🦉 OFFEN ✓', 'SEAL 🦉 OPEN ✓') : t('RINGE PRÜFEN', 'CHECK RINGS')}
          </button>
        </div>
      </section>

      {/* =========================================================
          TELEGRAM RECEIPT 📯 (TOP CENTER)
         ========================================================= */}
      <section className="nocturne-panel" style={{ left: 466, top: 36, width: 392, height: 286 }}>
        <div className="nocturne-title-bar">
          <span>{t('📯 TELEGRAMM-QUITTUNG', '📯 TELEGRAM RECEIPT')}</span>
        </div>

        <div className="telegram-body">
          <div className="telegram-paper">
            <div className="telegram-stamp">
              {t('POSTAMT NOCTURNE · CODE-SCHLÜSSEL 📯', 'NOCTURNE POST OFFICE · CODE KEY 📯')}
            </div>
            {lang === 'en' ? (
              <ol className="telegram-rules">
                <li>Read Eleanor&apos;s numbers <strong>backwards</strong> (from bottom to top).</li>
                <li>Increase every <strong>even position</strong> (2nd &amp; 4th digit) by <strong>+1</strong>.</li>
                <li>
                  The <strong>5th digit</strong> is the <strong>last digit of the sum</strong> of the first four.
                </li>
              </ol>
            ) : (
              <ol className="telegram-rules">
                <li>Lies Eleanors Zahlen <strong>rückwärts</strong> (von unten nach oben).</li>
                <li>Erhöhe jede <strong>gerade Stelle</strong> (2. &amp; 4. Ziffer) um <strong>+1</strong>.</li>
                <li>
                  Die <strong>5. Ziffer</strong> ist die <strong>letzte Ziffer der Summe</strong> der ersten vier.
                </li>
              </ol>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================
          SEAL 4 (TOP RIGHT): VOLLE A-Z-SCHREIBMASCHINE ✒
         ========================================================= */}
      <section className="nocturne-panel" style={{ left: 880, top: 36, width: 372, height: 416 }}>
        <div className="nocturne-title-bar">
          <span>{t('✒ SCHREIBMASCHINE (A–Z)', '✒ TYPEWRITER (A–Z)')}</span>
          <span className={`mini-led ${state.seal4Solved ? 'led-green' : 'led-red'}`} />
        </div>

        <div className={`full-tw-body ${isWordError ? 'shake-error' : ''}`}>
          <div className="full-tw-slots">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className={`tw-slot-6 ${state.seal4Solved ? 'is-solved' : ''}`}>
                {state.seal4Solved ? ['S', 'C', 'H', 'W', 'U', 'R'][i] : state.wordInput[i] ?? '_'}
              </div>
            ))}
          </div>

          <div className="qwertz-board">
            {keyboardRows.map((row, rIdx) => (
              <div key={rIdx} className="qwertz-row">
                {row.map((char) => (
                  <button
                    key={char}
                    type="button"
                    className="qwertz-key"
                    disabled={state.seal4Solved || state.wordInput.length >= 6}
                    onClick={() => dispatch({ type: 'PRESS_WORD_CHAR', char, by: 'p2' })}
                  >
                    {char}
                  </button>
                ))}
              </div>
            ))}
          </div>

          <div className="full-tw-actions">
            <button
              type="button"
              className="code-clear-btn"
              disabled={state.seal4Solved || state.wordInput.length === 0}
              onClick={() => dispatch({ type: 'BACKSPACE_WORD', by: 'p2' })}
              aria-label={t('Letzten Buchstaben löschen', 'Delete last letter')}
            >
              <Delete size={14} />
            </button>
            <button
              type="button"
              className="code-clear-btn"
              disabled={state.seal4Solved || state.wordInput.length === 0}
              onClick={() => dispatch({ type: 'CLEAR_WORD', by: 'p2' })}
            >
              CLR
            </button>
            <button
              type="button"
              className={`industrial-btn amber-btn flex-1 ${state.seal4Solved ? 'is-done' : ''}`}
              disabled={state.seal4Solved || state.wordInput.length < 6}
              onClick={() => dispatch({ type: 'SUBMIT_WORD', by: 'p2' })}
            >
              {state.seal4Solved ? t('SIEGEL ✒ OFFEN ✓', 'SEAL ✒ OPEN ✓') : t('BESTÄTIGEN', 'CONFIRM')}
            </button>
          </div>
        </div>
      </section>

      {/* =========================================================
          OVERLAY CARD EAST & XNOR BRASS RULE ❖ (BOTTOM CENTER)
         ========================================================= */}
      <section className="nocturne-panel" style={{ left: 466, top: 342, width: 392, height: 346 }}>
        <div className="nocturne-title-bar">
          <span>{t('❖ STERNENKARTE OST & REGEL', '❖ STAR MAP EAST & RULE')}</span>
        </div>

        <div className="east-overlay-body">
          <div className="dot-card-wrap large-dot-card">
            <div className="dot-card-head">{t('❖ KARTE OST', '❖ MAP EAST')}</div>
            <div className="dot-card-3x3">
              {OVERLAY_EAST.map((hasDot, idx) => (
                <div key={idx} className="dot-card-cell">
                  {hasDot ? <span className="card-dot-filled" /> : <span className="card-dot-empty" />}
                </div>
              ))}
            </div>
          </div>

          <div className="xnor-brass-rule">
            <strong>{t('❖ GRAVUR-REGEL:', '❖ ENGRAVED RULE:')}</strong>
            {lang === 'en' ? (
              <p>
                "Only where <strong>BOTH</strong> maps bear a dot – or where <strong>NEITHER</strong> map bears a dot
                – may the light burn."
              </p>
            ) : (
              <p>
                „Nur dort, wo <strong>BEIDE</strong> Karten einen Punkt tragen – oder wo <strong>KEINE</strong> der
                beiden Karten einen Punkt trägt – darf das Licht brennen.“
              </p>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================
          FINAL DOOR BOLT (BOTTOM RIGHT)
         ========================================================= */}
      <div style={{ position: 'absolute', left: 880, top: 472, width: 372, height: 216 }}>
        <DoorBoltButton
          state={state}
          role="p2"
          isSolo={isSolo}
          onPress={() => dispatch({ type: 'PRESS_FINAL_DOOR', role: 'p2', isSolo })}
        />
      </div>

      {/* =========================================================
          HIDDEN CIPHER SLIP ✒ (UNDER DRAGGABLE LEATHER DIARY!)
         ========================================================= */}
      <div className="hidden-cipher-spot" style={{ left: 96, top: 536 }}>
        <div className="cipher-slip-reveal" style={{ width: 320 }}>
          <div className="cipher-slip-head">{t('✒ CHIFFRIERTER EINTRAG', '✒ ENCIPHERED ENTRY')}</div>
          <div className="cipher-big-word">{NOCTURNE_CIPHERTEXT.split('').join(' ')}</div>
          <small>
            {t('Entschlüsseln mit der Scheibe auf Tisch West', 'Decode with the wheel on Desk West')}
          </small>
        </div>
      </div>

      {/* =========================================================
          DRAGGABLE PROPS ON DESK EAST
         ========================================================= */}

      {/* 1. Owl Book Page 1/2 (Seal 2 Deduction) */}
      <DraggableProp
        initialX={28}
        initialY={338}
        rotation={-1.4}
        scale={scale}
        zIndex={zMap.owlPage1}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('owlPage1')}
      >
        <div className="parchment-owl-page" style={{ width: 410 }}>
          <div className="owl-head">{t('🦉 BUCHSEITE (TEIL 1/2)', '🦉 BOOK PAGE (PART 1/2)')}</div>
          {lang === 'en' ? (
            <ul>
              <li><strong>Dagger</strong>, <strong>Snake</strong>, and <strong>Chalice</strong> are false trails.</li>
              <li>
                Exactly one celestial body (Sun/Moon) belongs in the code: the one on <strong>Crest West</strong>.
              </li>
              <li>The <strong>Raven</strong> is neither far left (1) nor far right (4).</li>
            </ul>
          ) : (
            <ul>
              <li><strong>Dolch</strong>, <strong>Schlange</strong> und <strong>Kelch</strong> sind falsche Fährten.</li>
              <li>
                Genau ein Himmelskörper (Sonne/Mond) gehört in den Code: jener auf dem <strong>Wappen West</strong>.
              </li>
              <li>Der <strong>Rabe</strong> steht weder ganz links (1) noch ganz rechts (4).</li>
            </ul>
          )}
        </div>
      </DraggableProp>

      {/* 2. Draggable Leather Diary covering Cipher Slip ✒ (slight edge peeks out right!) */}
      <DraggableProp
        initialX={30}
        initialY={518}
        rotation={1.8}
        scale={scale}
        zIndex={zMap.diaryCover}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('diaryCover')}
        title={t('Tagebuch Dr. Morrow', "Dr. Morrow's Diary")}
      >
        <div className="leather-diary-cover" style={{ width: 356, height: 158 }}>
          <div className="diary-spine" />
          <div className="diary-emboss">
            <span>ANNO 1912</span>
            <strong>{t('TAGEBUCH', 'DIARY')}</strong>
            <small>DR. ARTHUR MORROW</small>
          </div>
        </div>
      </DraggableProp>
    </div>
  );
};
