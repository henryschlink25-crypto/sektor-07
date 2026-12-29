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
import { useLang } from '../i18n/lang';

const CARD_EN: Record<string, { rank: string; name: string }> = {
  'heart-ace': { rank: 'A', name: 'Ace of Hearts' },
  'diamond-king': { rank: 'K', name: 'King of Diamonds' },
  'spade-queen': { rank: 'Q', name: 'Queen of Spades' },
  'club-jack': { rank: 'J', name: 'Jack of Clubs' },
};

const PLAQUE_NAME_EN: Record<string, string> = {
  hammer: 'HAMMER',
  feather: 'FEATHER',
  hourglass: 'HOURGLASS',
  compass: 'COMPASS',
  lantern: 'LANTERN',
  crown: 'CROWN',
};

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
  const { lang, t } = useLang();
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
      <div className="chronos-desk-badge">
        {t('WERKBANK A · UHRWERK & MECHANIK', 'WORKBENCH A · CLOCKWORK & MECHANICS')}
      </div>

      {/* =========================================================
          PANEL 1 (TOP LEFT): 4-STELLIGES MESSING-ZAHLENSCHLOSS
         ========================================================= */}
      <section className="brass-panel" style={{ left: 28, top: 36, width: 416, height: 274 }}>
        <div className="brass-rivet tl" />
        <div className="brass-rivet tr" />
        <div className="brass-rivet bl" />
        <div className="brass-rivet br" />

        <div className="brass-title-bar">
          <span>{t('MESSING-SCHATULLE · ZAHLENWALZEN', 'BRASS CASKET · NUMBER WHEELS')}</span>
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
                  aria-label={t(`Walze ${idx + 1} erhöhen`, `Increase wheel ${idx + 1}`)}
                >
                  <ChevronUp size={18} />
                </button>
                <div className={`wheel-drum ${state.comboSolved ? 'is-solved' : ''}`}>{digit}</div>
                <button
                  type="button"
                  className="wheel-step-btn"
                  disabled={state.comboSolved}
                  onClick={() => dispatch({ type: 'STEP_COMBO_DIGIT', index: idx, delta: -1, by: 'p1' })}
                  aria-label={t(`Walze ${idx + 1} verringern`, `Decrease wheel ${idx + 1}`)}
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
              {state.comboSolved ? t('SCHATULLE OFFEN ✓', 'CASKET OPEN ✓') : t('SCHLOSS PRÜFEN', 'TEST LOCK')}
            </button>
            <div className={`chronos-status-strip ${isComboError ? 'is-error' : ''}`}>
              {state.comboSolved
                ? allBellsLocked
                  ? t('UHRWERK & LABYRINTH ENTSICHERT ✓', 'CLOCKWORK & LABYRINTH UNLOCKED ✓')
                  : t('ASTRO-UHR & GETRIEBE FREIGESCHALTET', 'ASTRO CLOCK & GEARS UNLOCKED')
                : isComboError
                  ? t('BLOCKIERT! KONTROLL-ANZEIGE AUF B PRÜFEN', 'JAMMED! CHECK INDICATOR BULBS ON B')
                  : t(
                      '4 Ziffern aus Postkarte & Spielkarten einstellen',
                      'Set 4 digits from postcard & playing cards'
                    )}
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
          <span>{t('ZAHNRAD-GETRIEBE (LIVE-UHR)', 'GEAR TRAIN (LIVE CLOCK)')}</span>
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
              <span className="gear-caption">{t('STUNDEN-RAD', 'HOUR GEAR')}</span>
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
              <span className="gear-caption">{t('MINUTEN-RAD', 'MINUTE GEAR')}</span>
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
                ? t('3/3 GLOCKEN ✓', '3/3 BELLS ✓')
                : t(
                    `GLOCKE ${['I', 'II', 'III'][activeBellIdx ?? 0]} ARRETIEREN`,
                    `ENGAGE BELL ${['I', 'II', 'III'][activeBellIdx ?? 0]}`
                  )}
            </button>
            <div className={`chronos-status-strip ${isBellError ? 'is-error' : ''}`}>
              {!state.comboSolved
                ? t('Erst Messing-Schatulle öffnen', 'Open the brass casket first')
                : allBellsLocked
                  ? t('Alle Glocken erklingen auf B · Labyrinth frei!', 'All bells chiming on B · Labyrinth unlocked!')
                  : isBellError
                    ? t('Beide roten Kerben müssen exakt oben stehen!', 'Both red notches must align at the top!')
                    : gears.bothAligned
                      ? t('PERFEKT AUSGERICHTET – JETZT ARRETIEREN!', 'PERFECTLY ALIGNED – ENGAGE NOW!')
                      : t('Rote Kerben über Astro-Uhr (B) nach oben drehen', 'Align red notches to top via Astro Clock (B)')}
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
          <span>{t('GEHEIMFACH · PLÄTTCHEN', 'SECRET DRAWER · PLAQUES')}</span>
          <span className={`mini-led ${state.mazeSolved ? 'led-green' : 'led-red'}`} />
        </div>

        {!state.mazeSolved ? (
          <div className="chronos-vault-closed">
            <div className="ornate-crest">⚙</div>
            <div className="vault-locked-msg">
              {t('VERSIEGELT', 'SEALED')}
              <small>{t('4×4-UHRWERK-LABYRINTH LÖSEN', 'SOLVE THE 4×4 CLOCKWORK LABYRINTH')}</small>
            </div>
          </div>
        ) : (
          <div className="chronos-vault-open">
            <div className="vault-rules-plate chronos-rules-box">
              <strong>{t('DECKEL-GRAVUR (REGELN 1–3):', 'LID ENGRAVING (RULES 1–3):')}</strong>
              <span>{t('• „Die Krone steht ganz am Anfang (1).“', '• "The Crown stands at the very start (1)."')}</span>
              <span>{t('• „Die Laterne steht ganz am Ende (6).“', '• "The Lantern stands at the very end (6)."')}</span>
              <span>
                {t(
                  '• „Der Kompass sitzt direkt vor der Laterne.“',
                  '• "The Compass sits directly before the Lantern."'
                )}
              </span>
            </div>
            <div className="plaque-rack">
              {BRASS_PLAQUES.filter((p) => !p.hiddenUnderReceipt).map((plaque) => (
                <div key={plaque.id} className="brass-plaque-card">
                  <ChronosSymbol id={plaque.symbolId} size={22} color="#2c190a" />
                  <div className="plaque-roman">{plaque.roman}</div>
                  <div className="plaque-name">
                    {lang === 'en' ? (PLAQUE_NAME_EN[plaque.symbolId] ?? plaque.name) : plaque.name}
                  </div>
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
          <span>{t('4×4-UHRWERK-LABYRINTH (A1–D4)', '4×4 CLOCKWORK LABYRINTH (A1–D4)')}</span>
          <span className="seal-counter-pill">
            {t('SIEGEL', 'SEALS')}: {state.collectedSeals}/3
          </span>
        </div>

        {!allBellsLocked ? (
          <div className="shutter-closed brass-shutter">
            <div className="shutter-slats" />
            <div className="shutter-label">
              {!state.comboSolved
                ? t(
                    'VERSCHLOSSEN · ERST SCHATULLE & GLOCKEN LÖSEN',
                    'SEALED · SOLVE CASKET & BELLS FIRST'
                  )
                : t(
                    `VERSCHLOSSEN · ALLE 3 GLOCKEN ARRETIEREN (${lockedBellCount}/3)`,
                    `SEALED · ENGAGE ALL 3 BELLS (${lockedBellCount}/3)`
                  )}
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
                      {isGoal && !isHere && <span className="maze-goal-tag">{t('ZIEL', 'GOAL')}</span>}
                    </button>
                  );
                })
              )}
            </div>

            <div className={`chronos-status-strip ${isTrapFlash ? 'is-error' : ''}`}>
              {state.mazeSolved
                ? t(
                    'LABYRINTH GELÖST ✓ · GEHEIMFACH & CODESCHLOSS OFFEN!',
                    'LABYRINTH SOLVED ✓ · DRAWER & CODE LOCK OPEN!'
                  )
                : isTrapFlash
                  ? t(
                      'FALLE AUSGELÖST! ZURÜCK AUF START (A1) & SIEGEL RESET',
                      'TRAP TRIGGERED! RESET TO START (A1) & SEALS CLEARED'
                    )
                  : state.collectedSeals === 3
                    ? t(
                        'ALLE 3 SIEGEL GESAMMELT! JETZT ZUM ZIEL (D4) NAVIGIEREN',
                        'ALL 3 SEALS COLLECTED! NOW NAVIGATE TO GOAL (D4)'
                      )
                    : t(
                        `Position: ${MAZE_COLS[state.mazePos.x]}${MAZE_ROWS[state.mazePos.y]} · Benachbartes Feld klicken`,
                        `Position: ${MAZE_COLS[state.mazePos.x]}${MAZE_ROWS[state.mazePos.y]} · Click an adjacent tile`
                      )}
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
              <span>{lang === 'en' ? (CARD_EN[card.id]?.rank ?? card.rank) : card.rank}</span>
              <span>{card.suit}</span>
            </div>
            <div className="card-center-suit">{card.suit}</div>
            <div className="card-brass-num" title={t('Eingestanzte Messing-Ziffer', 'Stamped brass digit')}>
              {card.brassDigit}
            </div>
            <div className="card-name-tiny">
              {lang === 'en' ? (CARD_EN[card.id]?.name ?? card.name) : card.name}
            </div>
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
          <div className="plaque-name">{t('KRONE', 'CROWN')}</div>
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
          <div className="postcard-stamp-header">
            {t('POSTKARTE · MEISTER VALERIUS (1/2)', 'POSTCARD · MASTER VALERIUS (1/2)')}
          </div>
          <ol className="postcard-lines">
            <li>{t('Zuerst kommt immer das …', 'First always comes the …')}</li>
            <li>{t('Danach die höchste …', 'Next, the highest …')}</li>
            <li>{t('An dritter Stelle folgt der …', 'In third place comes the …')}</li>
            <li>{t('Zum Schluss nimm den Rest, aber …', 'Finally take the remaining card, but …')}</li>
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
          <div className="note-title">{t('LABYRINTH-NOTIZ', 'LABYRINTH NOTE')}</div>
          <p className="mini-hand-note">
            {lang === 'en' ? (
              <>
                Move only 1 tile horizontally or vertically!
                <br />
                Collect the 3 seals in Bell order (I → II → III), then step onto <strong>D4</strong>.
              </>
            ) : (
              <>
                Nur 1 Feld waagerecht oder senkrecht!
                <br />
                Die 3 Siegel in Glocken-Reihenfolge (I → II → III) einsammeln, dann auf <strong>D4</strong>.
              </>
            )}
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
        title={t('Quittung 1894', 'Receipt 1894')}
      >
        <div className="vintage-receipt" style={{ width: 196, minHeight: 154 }}>
          <div className="sticky-tape" />
          <div className="receipt-head">{t('QUITTUNG · ANNO 1894', 'RECEIPT · ANNO 1894')}</div>
          <div className="receipt-body">
            {lang === 'en' ? (
              <>
                1× Brass Mainspring … 12 M
                <br />
                1× Ruby Bearing ……… 8 M
                <br />
                <br />
                <em>P.S.: The 6th plaque wouldn’t fit in the secret drawer – tucked near the edge here…</em>
              </>
            ) : (
              <>
                1× Uhrfeder Messing … 12 M
                <br />
                1× Rubinlager ……… 8 M
                <br />
                <br />
                <em>P.S.: Das 6. Plättchen passte nicht mehr ins Geheimfach – liegt hier am Rand…</em>
              </>
            )}
          </div>
        </div>
      </DraggableProp>
    </div>
  );
};
