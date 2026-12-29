import React, { useEffect, useState } from 'react';
import { Delete, RotateCcw, RotateCw } from 'lucide-react';
import { DraggableProp } from '../components/DraggableProp';
import { ALPHABET, OVERLAY_WEST } from './constants';
import { DoorBoltButton } from './DoorBoltButton';
import { NocturneGlyph } from './NocturneGlyphs';
import { NocturneAction, NocturneState } from './types';

interface Player1NocturneProps {
  state: NocturneState;
  scale: number;
  isSolo: boolean;
  resetSignal: number;
  dispatch: (action: NocturneAction) => void;
}

export const Player1Nocturne: React.FC<Player1NocturneProps> = ({
  state,
  scale,
  isSolo,
  resetSignal,
  dispatch,
}) => {
  const [isSafeError, setIsSafeError] = useState(false);
  const [isMatrixError, setIsMatrixError] = useState(false);
  const [zMap, setZMap] = useState<Record<string, number>>({
    letter: 22,
    photoCover: 28,
    morrowNote: 24,
  });
  const [topZ, setTopZ] = useState(32);

  const bringToFront = (id: string) => {
    const next = topZ + 1;
    setTopZ(next);
    setZMap((prev) => ({ ...prev, [id]: next }));
  };

  useEffect(() => {
    if (!state.safeErrorAt) {
      setIsSafeError(false);
      return;
    }
    setIsSafeError(true);
    const id = window.setTimeout(() => setIsSafeError(false), 1600);
    return () => window.clearTimeout(id);
  }, [state.safeErrorAt]);

  useEffect(() => {
    if (!state.matrixErrorAt) {
      setIsMatrixError(false);
      return;
    }
    setIsMatrixError(true);
    const id = window.setTimeout(() => setIsMatrixError(false), 1600);
    return () => window.clearTimeout(id);
  }, [state.matrixErrorAt]);

  // Physical keyboard input (0-9, Backspace, Escape, Enter) for the 5-digit Wall Safe
  useEffect(() => {
    if (state.seal1Solved) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        dispatch({ type: 'PRESS_SAFE_DIGIT', digit: e.key, by: 'p1' });
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        dispatch({ type: 'BACKSPACE_SAFE', by: 'p1' });
      } else if (e.key === 'Escape') {
        e.preventDefault();
        dispatch({ type: 'CLEAR_SAFE', by: 'p1' });
      } else if (e.key === 'Enter' && state.safeInput.length === 5) {
        e.preventDefault();
        dispatch({ type: 'SUBMIT_SAFE', by: 'p1' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.seal1Solved, state.safeInput.length, dispatch]);

  // Helper: decode a ciphertext letter using current backward wheel shift
  const shift = state.cipherWheelShift;

  return (
    <div className="console-stage nocturne-stage nocturne-west">
      <div className="wood-vignette" />
      <div className="nocturne-desk-badge">VILLA NOCTURNE · ARBEITSZIMMER WEST</div>

      {/* =========================================================
          SEAL 1 (TOP LEFT): 5-STELLIGER SAFE 📯
         ========================================================= */}
      <section className="nocturne-panel" style={{ left: 28, top: 36, width: 392, height: 294 }}>
        <div className="nocturne-title-bar">
          <span>📯 WANDSAFE</span>
          <span className={`mini-led ${state.seal1Solved ? 'led-green' : 'led-red'}`} />
        </div>

        <div className={`nocturne-safe-body ${isSafeError ? 'shake-error' : ''}`}>
          <div className="safe-slots-row">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className={`safe-digit-slot ${state.seal1Solved ? 'is-solved' : ''}`}>
                {state.seal1Solved ? ['9', '8', '1', '4', '2'][i] : state.safeInput[i] ?? '·'}
              </div>
            ))}
          </div>

          <div className="safe-keypad">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                className="nocturne-num-key"
                disabled={state.seal1Solved || state.safeInput.length >= 5}
                onClick={() => dispatch({ type: 'PRESS_SAFE_DIGIT', digit: d, by: 'p1' })}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              className="nocturne-num-key fn"
              disabled={state.seal1Solved || state.safeInput.length === 0}
              onClick={() => dispatch({ type: 'CLEAR_SAFE', by: 'p1' })}
            >
              CLR
            </button>
            <button
              type="button"
              className="nocturne-num-key"
              disabled={state.seal1Solved || state.safeInput.length >= 5}
              onClick={() => dispatch({ type: 'PRESS_SAFE_DIGIT', digit: '0', by: 'p1' })}
            >
              0
            </button>
            <button
              type="button"
              className="nocturne-num-key fn"
              disabled={state.seal1Solved || state.safeInput.length === 0}
              onClick={() => dispatch({ type: 'BACKSPACE_SAFE', by: 'p1' })}
              aria-label="Löschen"
            >
              <Delete size={14} />
            </button>
          </div>

          <button
            type="button"
            className={`industrial-btn amber-btn full-w sm-btn ${state.seal1Solved ? 'is-done' : ''}`}
            disabled={state.seal1Solved || state.safeInput.length < 5}
            onClick={() => dispatch({ type: 'SUBMIT_SAFE', by: 'p1' })}
          >
            {state.seal1Solved ? 'SIEGEL 📯 OFFEN ✓' : 'ENTRIEGELN'}
          </button>
        </div>
      </section>

      {/* =========================================================
          CAESAR CIPHER WHEEL & MIRROR CLUE ✒ (TOP CENTER)
         ========================================================= */}
      <section className="nocturne-panel" style={{ left: 442, top: 36, width: 416, height: 294 }}>
        <div className="nocturne-title-bar">
          <span>✒ CHIFFRE-SCHEIBE &amp; SPIEGEL</span>
          <span className="caesar-shift-pill">RÜCKWÄRTS: −{shift}</span>
        </div>

        <div className="caesar-panel-body">
          {/* Interactive Shift Controls */}
          <div className="caesar-controls">
            <button
              type="button"
              className="tune-btn brass-tune"
              onClick={() => dispatch({ type: 'STEP_CAESAR_WHEEL', delta: -1, by: 'p1' })}
            >
              <RotateCcw size={13} /> −1
            </button>
            <span className="caesar-readout">VERSCHIEBUNG: −{shift}</span>
            <button
              type="button"
              className="tune-btn brass-tune"
              onClick={() => dispatch({ type: 'STEP_CAESAR_WHEEL', delta: 1, by: 'p1' })}
            >
              +1 <RotateCw size={13} />
            </button>
          </div>

          {/* 2-Row Full 26-Letter Cipher Mapping Strip (Cipher -> Plain) */}
          <div className="caesar-strip-grid">
            {ALPHABET.map((cipherChar, idx) => {
              const plainChar = ALPHABET[(idx - shift + 26) % 26];
              return (
                <div key={cipherChar} className="caesar-cell">
                  <span className="cc-top">{cipherChar}</span>
                  <span className="cc-bot">{plainChar}</span>
                </div>
              );
            })}
          </div>

          {/* Engraved Silver Hand Mirror */}
          <div className="mirror-engraving-box">
            <strong>✒ TASCHENSPIEGEL-GRAVUR:</strong>
            <p>
              „Drehe so weit zurück, wie <em>Krähen in Eleanors Brief</em> minus{' '}
              <em>falsche Fährten auf der Eulen-Seite</em>.“
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          VILLA CREST (MOON!) & OVERLAY CARD WEST ❖ (TOP RIGHT)
         ========================================================= */}
      <section className="nocturne-panel" style={{ left: 880, top: 36, width: 372, height: 294 }}>
        <div className="nocturne-title-bar">
          <span>WAPPEN &amp; STERNENKARTE ❖</span>
        </div>

        <div className="crest-overlay-split">
          {/* Ornamental Villa Crest (Subtle Moon clue for Seal 2!) */}
          <div className="villa-crest-box">
            <div className="crest-shield">
              <NocturneGlyph id="moon" size={50} color="#fde68a" />
            </div>
            <span className="crest-caption">WAPPEN WEST</span>
            <small>VILLA NOCTURNE</small>
          </div>

          {/* 3x3 Dot Card West (for Seal 3 XNOR) */}
          <div className="dot-card-wrap">
            <div className="dot-card-head">❖ KARTE WEST</div>
            <div className="dot-card-3x3">
              {OVERLAY_WEST.map((hasDot, idx) => (
                <div key={idx} className="dot-card-cell">
                  {hasDot ? <span className="card-dot-filled" /> : <span className="card-dot-empty" />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          SEAL 3 (BOTTOM CENTER): 3x3-LICHT-MATRIX ❖
         ========================================================= */}
      <section className="nocturne-panel" style={{ left: 442, top: 350, width: 416, height: 338 }}>
        <div className="nocturne-title-bar">
          <span>❖ LICHT-MATRIX</span>
          <span className={`mini-led ${state.seal3Solved ? 'led-green' : 'led-red'}`} />
        </div>

        <div className={`matrix-body ${isMatrixError ? 'shake-error' : ''}`}>
          <div className="matrix-grid-3x3">
            {state.matrixCells.map((isOn, idx) => (
              <button
                key={idx}
                type="button"
                className={`matrix-tile ${isOn ? 'is-lit' : ''} ${state.seal3Solved ? 'is-solved' : ''}`}
                disabled={state.seal3Solved}
                onClick={() => dispatch({ type: 'TOGGLE_MATRIX_CELL', index: idx, by: 'p1' })}
                aria-label={`Feld ${idx + 1} ${isOn ? 'AN' : 'AUS'}`}
              >
                <span className="tile-idx">{idx + 1}</span>
                <span className="tile-gem" />
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`industrial-btn amber-btn full-w ${state.seal3Solved ? 'is-done' : ''}`}
            disabled={state.seal3Solved}
            onClick={() => dispatch({ type: 'SUBMIT_MATRIX', by: 'p1' })}
          >
            {state.seal3Solved ? 'SIEGEL ❖ OFFEN ✓' : 'MUSTER PRÜFEN'}
          </button>
        </div>
      </section>

      {/* =========================================================
          FINAL DOOR BOLT (BOTTOM RIGHT)
         ========================================================= */}
      <div style={{ position: 'absolute', left: 880, top: 472, width: 372, height: 216 }}>
        <DoorBoltButton
          state={state}
          role="p1"
          isSolo={isSolo}
          onPress={() => dispatch({ type: 'PRESS_FINAL_DOOR', role: 'p1', isSolo })}
        />
      </div>

      {/* =========================================================
          HIDDEN OWL PAGE 2/2 (UNDER DRAGGABLE PHOTO BOTTOM LEFT!)
         ========================================================= */}
      <div className="hidden-owl-spot" style={{ left: 46, top: 514 }}>
        <div className="parchment-owl-page" style={{ width: 356 }}>
          <div className="owl-head">🦉 BUCHSEITE (TEIL 2/2)</div>
          <ul>
            <li>Das <strong>Auge</strong> steht unmittelbar <strong>links</strong> neben dem <strong>Raben</strong>.</li>
            <li>Der <strong>Mond</strong> steht <strong>nicht</strong> auf Position 1, aber <strong>links</strong> von der <strong>Waage</strong>.</li>
          </ul>
        </div>
      </div>

      {/* =========================================================
          DRAGGABLE PROPS ON DESK WEST
         ========================================================= */}

      {/* 1. Eleanor's Coded Letter 📯 (NO artificially bolded number spoilers!) */}
      <DraggableProp
        initialX={28}
        initialY={344}
        rotation={-1.5}
        scale={scale}
        zIndex={zMap.letter}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('letter')}
      >
        <div className="eleanor-letter" style={{ width: 386 }}>
          <div className="eleanor-stamp">📯 BRIEF VON ELEANOR</div>
          <p>
            Mein lieber Arthur,
            <br />
            seit dem dritten Regen im Herbst warte ich. Im Garten blüht nur noch eine weiße Rose. Am Bahnhof sah ich
            sieben Krähen auf dem Dach. Mein Zug fuhr ab, bevor die Uhr neun schlug. Vergiss niemals unser Versprechen!
            <br />
            <em>— In Eile, E.</em>
          </p>
        </div>
      </DraggableProp>

      {/* 2. Draggable Vintage Photo covering Owl Page 2/2 (slight parchment corner peeks out!) */}
      <DraggableProp
        initialX={32}
        initialY={504}
        rotation={2.1}
        scale={scale}
        zIndex={zMap.photoCover}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('photoCover')}
        title="Fotografie 1912"
      >
        <div className="vintage-photo-cover" style={{ width: 344, height: 170 }}>
          <div className="photo-sepia-inner">
            <div className="photo-silhouette">🏚️</div>
            <strong>VILLA NOCTURNE · ANNO 1912</strong>
            <span>„Unter alten Erinnerungen liegt oft die Wahrheit.“</span>
          </div>
        </div>
      </DraggableProp>

      {/* 3. Dr. Morrow's Wax-Sealed Note (Right mid strip) */}
      <DraggableProp
        initialX={886}
        initialY={346}
        rotation={-1.2}
        scale={scale}
        zIndex={zMap.morrowNote}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('morrowNote')}
      >
        <div className="morrow-card" style={{ width: 360 }}>
          <div className="wax-seal">M</div>
          <p>
            „Vier Siegel halten mein Arbeitszimmer verschlossen: <strong>📯 · 🦉 · ❖ · ✒</strong>. Kein Weg ist
            vorgeschrieben – verbindet, was zusammengehört.“
          </p>
        </div>
      </DraggableProp>
    </div>
  );
};
