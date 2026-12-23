import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { DraggableProp } from '../components/DraggableProp';
import {
  BRASS_PLAQUES,
  CLOCK_BELLS,
  MAZE_COLS,
  MAZE_ROWS,
  PLAYING_CARDS,
} from './constants';
import { getActiveBellIndex, getGearAngles } from './engine';
import { ChronosSymbol } from './ChronosSymbols';
import { ChronosAction, ChronosState } from './types';
import { VaultKeyButton } from './VaultKeyButton';

interface Player1WorkshopProps {
  state: ChronosState;
  scale: number;
  isSolo: boolean;
  resetSignal: number;
  dispatch: (action: ChronosAction) => void;
}

export const Player1Workshop: React.FC<Player1WorkshopProps> = ({
  state,
  scale,
  isSolo,
  resetSignal,
  dispatch,
}) => {
  const [isComboError, setIsComboError] = useState(false);
  const [isBellError, setIsBellError] = useState(false);
  const [isTrapFlash, setIsTrapFlash] = useState(false);

  const [zMap, setZMap] = useState<Record<string, number>>({
    postcardLeft: 22,
    mazeNote: 23,
    receiptCover: 28,
  });
  const [topZ, setTopZ] = useState(32);

  const bringToFront = (id: string) => {
    const next = topZ + 1;
    setTopZ(next);
    setZMap((prev) => ({ ...prev, [id]: next }));
  };

  useEffect(() => {
    if (!state.comboErrorAt) {
      setIsComboError(false);
      return;
    }
    setIsComboError(true);
    const id = window.setTimeout(() => setIsComboError(false), 1800);
    return () => window.clearTimeout(id);
  }, [state.comboErrorAt]);

  useEffect(() => {
    if (!state.bellErrorAt) {
      setIsBellError(false);
      return;
    }
    setIsBellError(true);
    const id = window.setTimeout(() => setIsBellError(false), 1800);
    return () => window.clearTimeout(id);
  }, [state.bellErrorAt]);

  useEffect(() => {
    if (!state.mazeTrapAt) {
      setIsTrapFlash(false);
      return;
    }
    setIsTrapFlash(true);
    const id = window.setTimeout(() => setIsTrapFlash(false), 1800);
    return () => window.clearTimeout(id);
  }, [state.mazeTrapAt]);

  const gears = useMemo(() => getGearAngles(state), [state]);
  const activeBellIdx = getActiveBellIndex(state.lockedBells);
  const allBellsLocked = state.lockedBells.every(Boolean);
  const lockedBellCount = state.lockedBells.filter(Boolean).length;

  return (
    <div className="console-stage chronos-stage chronos-p1">
      <div className="wood-vignette" />
      <div className="chronos-desk-badge">WERKBANK A · UHRWERK &amp; MECHANIK</div>

      {/* =========================================================
          PANEL 1 (TOP LEFT): 4-STELLIGES MESSING-ZAHLENSCHLOSS
         ========================================================= */}
      <section className="brass-panel" style={{ left: 28, top: 36, width: 416, height: 274 }}>
        <div className="brass-rivet tl" />
        <div className="brass-rivet tr" />
        <div className="brass-rivet bl" />
        <div className="brass-rivet br" />

        <div className="brass-title-bar">
          <span>MESSING-SCHATULLE · ZAHLENWALZEN</span>
          <span className={`mini-led ${state.comboSolved ? 'led-green' : 'led-amber pulse'}`} />
        </div>

        <div className="combo-body">
          <div className={`combo-wheels-row ${isComboError ? 'shake-error' : ''}`}>
            {state.comboDigits.map((digit, idx) => (
              <div key={idx} className="combo-wheel-unit">
                <button
                  type="button"
                  className="wheel-step-btn"
                  disabled={state.comboSolved}
                  onClick={() => dispatch({ type: 'STEP_COMBO_DIGIT', index: idx, delta: 1, by: 'p1' })}
                  aria-label={`Walze ${idx + 1} erhöhen`}
                >
                  <ChevronUp size={18} />
                </button>
                <div className={`wheel-drum ${state.comboSolved ? 'is-solved' : ''}`}>{digit}</div>
                <button
                  type="button"
                  className="wheel-step-btn"
                  disabled={state.comboSolved}
                  onClick={() => dispatch({ type: 'STEP_COMBO_DIGIT', index: idx, delta: -1, by: 'p1' })}
                  aria-label={`Walze ${idx + 1} verringern`}
                >
                  <ChevronDown size={18} />
                </button>
              </div>
            ))}
          </div>

          <div className="combo-footer">
            <button
              type="button"
              className={`industrial-btn amber-btn ${state.comboSolved ? 'is-done' : ''}`}
              disabled={state.comboSolved}
              onClick={() => dispatch({ type: 'SUBMIT_COMBO', by: 'p1' })}
            >
              {state.comboSolved ? 'SCHATULLE OFFEN ✓' : 'SCHLOSS PRÜFEN'}
            </button>
            <div className={`chronos-status-strip ${isComboError ? 'is-error' : ''}`}>
              {state.comboSolved
                ? allBellsLocked
                  ? 'UHRWERK & LABYRINTH ENTSICHERT ✓'
                  : 'ASTRO-UHR & GETRIEBE FREIGESCHALTET'
                : isComboError
                  ? 'BLOCKIERT! KONTROLL-ANZEIGE AUF B PRÜFEN'
                  : '4 Ziffern aus Postkarte & Spielkarten einstellen'}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          PANEL 2 (TOP CENTER): GEKOPPELTE MESSING-ZAHNRÄDER (LIVE VON S2!)
         ========================================================= */}
      <section className="brass-panel" style={{ left: 468, top: 36, width: 410, height: 274 }}>
        <div className="brass-rivet tl" />
        <div className="brass-rivet tr" />
        <div className="brass-rivet bl" />
        <div className="brass-rivet br" />

        <div className="brass-title-bar">
          <span>ZAHNRAD-GETRIEBE (LIVE-UHR)</span>
          <div className="channel-leds">
            {CLOCK_BELLS.map((b, idx) => (
              <span key={b.label} className={`ch-pill ${state.lockedBells[idx] ? 'is-locked' : ''}`}>
                {['I', 'II', 'III'][idx]}
              </span>
            ))}
          </div>
        </div>

        <div className={`gears-body ${!state.comboSolved ? 'is-dark' : ''}`}>
          <div className="gears-svg-row">
            {/* Left Gear: Hour */}
            <div className="gear-box">
              <div className={`gear-pointer ${state.comboSolved && gears.hourAligned ? 'is-aligned' : ''}`}>▼</div>
              <svg viewBox="0 0 120 120" className="gear-svg">
                <g
                  transform={`translate(60, 60) rotate(${state.comboSolved ? gears.hourAngle : -45})`}
                  className="gear-rotator"
                >
                  {/* 12 Gear Teeth */}
                  {Array.from({ length: 12 }, (_, i) => (
                    <rect
                      key={i}
                      x="-6"
                      y="-54"
                      width="12"
                      height="14"
                      rx="2"
                      fill="#b4813f"
                      stroke="#45280d"
                      strokeWidth="1.5"
                      transform={`rotate(${i * 30})`}
                    />
                  ))}
                  <circle cx="0" cy="0" r="44" fill="#c9964e" stroke="#45280d" strokeWidth="3" />
                  <circle cx="0" cy="0" r="28" fill="#3a2414" stroke="#855a26" strokeWidth="2.5" />
                  {[0, 90, 180, 270].map((d) => (
                    <rect key={d} x="-4" y="-32" width="8" height="64" fill="#b4813f" transform={`rotate(${d})`} />
                  ))}
                  <circle cx="0" cy="0" r="11" fill="#f5d08a" stroke="#45280d" strokeWidth="2.5" />
                  {/* Crimson Alignment Notch at 12 o'clock */}
                  <polygon points="0,-46 -7,-33 7,-33" fill="#dc2626" stroke="#fff" strokeWidth="1.2" />
                </g>
              </svg>
              <span className="gear-caption">STUNDEN-RAD</span>
            </div>

            {/* Right Gear: Minute */}
            <div className="gear-box">
              <div className={`gear-pointer ${state.comboSolved && gears.minAligned ? 'is-aligned' : ''}`}>▼</div>
              <svg viewBox="0 0 120 120" className="gear-svg">
                <g
                  transform={`translate(60, 60) rotate(${state.comboSolved ? gears.minAngle : 90})`}
                  className="gear-rotator"
                >
                  {/* 8 Gear Teeth */}
                  {Array.from({ length: 8 }, (_, i) => (
                    <rect
                      key={i}
                      x="-7"
                      y="-50"
                      width="14"
                      height="14"
                      rx="2"
                      fill="#9e6d34"
                      stroke="#3b210a"
                      strokeWidth="1.5"
                      transform={`rotate(${i * 45})`}
                    />
                  ))}
                  <circle cx="0" cy="0" r="40" fill="#ba8643" stroke="#3b210a" strokeWidth="3" />
                  <circle cx="0" cy="0" r="24" fill="#2e1c10" stroke="#7c5222" strokeWidth="2.5" />
                  {[0, 120, 240].map((d) => (
                    <rect key={d} x="-3.5" y="-26" width="7" height="52" fill="#9e6d34" transform={`rotate(${d})`} />
                  ))}
                  <circle cx="0" cy="0" r="10" fill="#f5d08a" stroke="#3b210a" strokeWidth="2.5" />
                  {/* Crimson Alignment Notch at 12 o'clock */}
                  <polygon points="0,-42 -7,-29 7,-29" fill="#dc2626" stroke="#fff" strokeWidth="1.2" />
                </g>
              </svg>
              <span className="gear-caption">MINUTEN-RAD</span>
            </div>
          </div>

          <div className="gears-footer">
            <button
              type="button"
              className={`industrial-btn green-btn ${
                state.comboSolved && !allBellsLocked && gears.bothAligned ? 'pulse-glow' : ''
              }`}
              disabled={!state.comboSolved || allBellsLocked}
              onClick={() => dispatch({ type: 'LOCK_BELL', by: 'p1' })}
            >
              {allBellsLocked
                ? '3/3 GLOCKEN ✓'
                : `GLOCKE ${['I', 'II', 'III'][activeBellIdx ?? 0]} ARRETIEREN`}
            </button>
            <div className={`chronos-status-strip ${isBellError ? 'is-error' : ''}`}>
              {!state.comboSolved
                ? 'Erst Messing-Schatulle öffnen'
                : allBellsLocked
                  ? 'Alle Glocken erklingen auf B · Labyrinth frei!'
                  : isBellError
                    ? 'Beide roten Kerben müssen exakt oben stehen!'
                    : gears.bothAligned
                      ? 'PERFEKT AUSGERICHTET – JETZT ARRETIEREN!'
                      : 'Rote Kerben über Astro-Uhr (B) nach oben drehen'}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          PANEL 3 (TOP RIGHT): GEHEIMFACH (5 MESSING-PLÄTTCHEN)
         ========================================================= */}
      <section className="brass-panel" style={{ left: 902, top: 36, width: 350, height: 274 }}>
        <div className="brass-rivet tl" />
        <div className="brass-rivet tr" />
        <div className="brass-rivet bl" />
        <div className="brass-rivet br" />

        <div className="brass-title-bar">
          <span>GEHEIMFACH · PLÄTTCHEN</span>
          <span className={`mini-led ${state.mazeSolved ? 'led-green' : 'led-red'}`} />
        </div>

        {!state.mazeSolved ? (
          <div className="chronos-vault-closed">
            <div className="ornate-crest">⚙</div>
            <div className="vault-locked-msg">
              VERSIEGELT
              <small>4×4-UHRWERK-LABYRINTH LÖSEN</small>
            </div>
          </div>
        ) : (
          <div className="chronos-vault-open">
            <div className="vault-rules-plate chronos-rules-box">
              <strong>DECKEL-GRAVUR (REGELN 1–3):</strong>
              <span>• „Die Krone steht ganz am Anfang (1).“</span>
              <span>• „Die Laterne steht ganz am Ende (6).“</span>
              <span>• „Der Kompass sitzt direkt vor der Laterne.“</span>
            </div>
            <div className="plaque-rack">
              {BRASS_PLAQUES.filter((p) => !p.hiddenUnderReceipt).map((plaque) => (
                <div key={plaque.id} className="brass-plaque-card">
                  <ChronosSymbol id={plaque.symbolId} size={22} color="#2c190a" />
                  <div className="plaque-roman">{plaque.roman}</div>
                  <div className="plaque-name">{plaque.name}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* =========================================================
          PANEL 4 (BOTTOM CENTER): 4x4-UHRWERK-LABYRINTH (BLIND A1-D4)
         ========================================================= */}
      <section className="brass-panel" style={{ left: 432, top: 332, width: 446, height: 356 }}>
        <div className="brass-rivet tl" />
        <div className="brass-rivet tr" />
        <div className="brass-rivet bl" />
        <div className="brass-rivet br" />

        <div className="brass-title-bar">
          <span>4×4-UHRWERK-LABYRINTH (A1–D4)</span>
          <span className="seal-counter-pill">
            SIEGEL: {state.collectedSeals}/3
          </span>
        </div>

        {!allBellsLocked ? (
          <div className="shutter-closed brass-shutter">
            <div className="shutter-slats" />
            <div className="shutter-label">
              {!state.comboSolved
                ? 'VERSCHLOSSEN · ERST SCHATULLE & GLOCKEN LÖSEN'
                : `VERSCHLOSSEN · ALLE 3 GLOCKEN ARRETIEREN (${lockedBellCount}/3)`}
            </div>
          </div>
        ) : (
          <div className={`maze-body ${isTrapFlash ? 'shake-error' : ''}`}>
            <div className="maze-grid-4x4">
              {MAZE_ROWS.map((rowLabel, y) =>
                MAZE_COLS.map((colLabel, x) => {
                  const isHere = state.mazePos.x === x && state.mazePos.y === y;
                  const isAdjacent = Math.abs(x - state.mazePos.x) + Math.abs(y - state.mazePos.y) === 1;
                  const isGoal = x === 3 && y === 3;
                  const coord = `${colLabel}${rowLabel}`;
                  return (
                    <button
                      key={coord}
                      type="button"
                      className={`maze-btn ${isHere ? 'is-current' : ''} ${
                        isAdjacent && !state.mazeSolved ? 'is-adjacent' : ''
                      } ${isGoal ? 'is-goal' : ''} ${state.mazeSolved && isGoal ? 'is-won' : ''}`}
                      disabled={!isAdjacent || state.mazeSolved}
                      onClick={() => dispatch({ type: 'MOVE_MAZE', x, y, by: 'p1' })}
                    >
                      <span className="maze-coord">{coord}</span>
                      {isHere && <span className="maze-pawn" />}
                      {isGoal && !isHere && <span className="maze-goal-tag">ZIEL</span>}
                    </button>
                  );
                })
              )}
            </div>

            <div className={`chronos-status-strip ${isTrapFlash ? 'is-error' : ''}`}>
              {state.mazeSolved
                ? 'LABYRINTH GELÖST ✓ · GEHEIMFACH & CODESCHLOSS OFFEN!'
                : isTrapFlash
                  ? 'FALLE AUSGELÖST! ZURÜCK AUF START (A1) & SIEGEL RESET'
                  : state.collectedSeals === 3
                    ? 'ALLE 3 SIEGEL GESAMMELT! JETZT ZUM ZIEL (D4) NAVIGIEREN'
                    : `Position: ${MAZE_COLS[state.mazePos.x]}${MAZE_ROWS[state.mazePos.y]} · Benachbartes Feld klicken`}
            </div>
          </div>
        )}
      </section>

      {/* =========================================================
          PANEL 5 (BOTTOM RIGHT): TRESOR-SCHLÜSSEL (FINALE)
         ========================================================= */}
      <div style={{ position: 'absolute', left: 902, top: 478, width: 350, height: 210 }}>
        <VaultKeyButton
          state={state}
          role="p1"
          isSolo={isSolo}
          onTurn={() => dispatch({ type: 'TURN_FINAL_KEY', role: 'p1', isSolo })}
        />
      </div>

      {/* =========================================================
          4 VINTAGE PLAYING CARDS ON WOODEN DESK (LEFT MIDDLE)
         ========================================================= */}
      <div className="playing-cards-tray" style={{ left: 28, top: 326 }}>
        {PLAYING_CARDS.map((card, i) => (
          <div
            key={card.id}
            className={`vintage-card ${card.suitColor === 'red' ? 'suit-red' : 'suit-black'}`}
            style={{ transform: `rotate(${(i - 1.5) * 2.5}deg)` }}
          >
            <div className="card-corner top">
              <span>{card.rank}</span>
              <span>{card.suit}</span>
            </div>
            <div className="card-center-suit">{card.suit}</div>
            <div className="card-brass-num" title="Eingestanzte Messing-Ziffer">
              {card.brassDigit}
            </div>
            <div className="card-name-tiny">{card.name}</div>
          </div>
        ))}
      </div>

      {/* =========================================================
          HIDDEN 6TH BRASS PLAQUE (CORNER PEEKS OUT UNDER RECEIPT!)
         ========================================================= */}
      <div className="hidden-plaque-spot" style={{ left: 146, top: 540 }}>
        <div className="brass-plaque-card hidden-plaque-reveal">
          <div className="tape-strip" />
          <ChronosSymbol id="crown" size={28} color="#2c190a" />
          <div className="plaque-roman">XVIII</div>
          <div className="plaque-name">KRONE</div>
        </div>
      </div>

      {/* =========================================================
          DRAGGABLE PROPS ON WERKBANK A
         ========================================================= */}

      {/* 1. Torn Postcard Left Half (Phase 1) */}
      <DraggableProp
        initialX={902}
        initialY={324}
        rotation={-1.4}
        scale={scale}
        zIndex={zMap.postcardLeft}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('postcardLeft')}
      >
        <div className="postcard-torn torn-right" style={{ width: 344 }}>
          <div className="postcard-stamp-header">POSTKARTE · MEISTER VALERIUS (1/2)</div>
          <ol className="postcard-lines">
            <li>Zuerst kommt immer das …</li>
            <li>Danach die höchste …</li>
            <li>An dritter Stelle folgt der …</li>
            <li>Zum Schluss nimm den Rest, aber …</li>
          </ol>
        </div>
      </DraggableProp>

      {/* 2. Workshop Labyrinth Hint Note */}
      <DraggableProp
        initialX={258}
        initialY={526}
        rotation={2.1}
        scale={scale}
        zIndex={zMap.mazeNote}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('mazeNote')}
      >
        <div className="paper-cream" style={{ width: 152 }}>
          <div className="note-pin" />
          <div className="note-title">LABYRINTH-NOTIZ</div>
          <p className="mini-hand-note">
            Nur 1 Feld waagerecht oder senkrecht!
            <br />
            Die 3 Siegel in Glocken-Reihenfolge (I → II → III) einsammeln, dann auf <strong>D4</strong>.
          </p>
        </div>
      </DraggableProp>

      {/* 3. Draggable Vintage Receipt covering 6th Brass Plaque (KRONE / XVIII) */}
      <DraggableProp
        initialX={34}
        initialY={518}
        rotation={-2.6}
        scale={scale}
        zIndex={zMap.receiptCover}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('receiptCover')}
        title="Quittung 1894"
      >
        <div className="vintage-receipt" style={{ width: 196, minHeight: 154 }}>
          <div className="sticky-tape" />
          <div className="receipt-head">QUITTUNG · ANNO 1894</div>
          <div className="receipt-body">
            1× Uhrfeder Messing … 12 M
            <br />
            1× Rubinlager ……… 8 M
            <br />
            <br />
            <em>P.S.: Das 6. Plättchen passte nicht mehr ins Geheimfach – liegt hier am Rand…</em>
          </div>
        </div>
      </DraggableProp>
    </div>
  );
};
