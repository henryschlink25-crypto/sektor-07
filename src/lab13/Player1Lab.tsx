import React, { useEffect, useState } from 'react';
import { Cpu, Delete, FlaskConical } from 'lucide-react';
import { DraggableProp } from '../components/DraggableProp';
import { AirlockPanel } from './AirlockPanel';
import { LAB_REAGENT_META, LAB_SEQ_SYMBOLS } from './constants';
import { DeconButton } from './DeconButton';
import { ItemInspectorModal } from './ItemInspectorModal';
import { Lab13Symbol } from './Lab13Symbols';
import { Lab13Action, Lab13State, LabItemId } from './types';

interface Player1LabProps {
  state: Lab13State;
  scale: number;
  isSolo: boolean;
  resetSignal: number;
  modalOpen: boolean;
  dispatch: (action: Lab13Action) => void;
}

export const Player1Lab: React.FC<Player1LabProps> = ({
  state,
  scale,
  isSolo,
  resetSignal,
  modalOpen,
  dispatch,
}) => {
  const [inspectingItem, setInspectingItem] = useState<LabItemId | null>(null);
  const [isPinError, setIsPinError] = useState(false);
  const [isAntidoteError, setIsAntidoteError] = useState(false);
  const [isSeqError, setIsSeqError] = useState(false);

  const [zMap, setZMap] = useState<Record<string, number>>({
    labNote1: 22,
    labNote2: 24,
  });
  const [topZ, setTopZ] = useState(30);

  const bringToFront = (id: string) => {
    const next = topZ + 1;
    setTopZ(next);
    setZMap((prev) => ({ ...prev, [id]: next }));
  };

  useEffect(() => {
    if (!state.pinErrorAt) {
      setIsPinError(false);
      return;
    }
    setIsPinError(true);
    const id = window.setTimeout(() => setIsPinError(false), 1800);
    return () => window.clearTimeout(id);
  }, [state.pinErrorAt]);

  useEffect(() => {
    if (!state.antidoteErrorAt) {
      setIsAntidoteError(false);
      return;
    }
    setIsAntidoteError(true);
    const id = window.setTimeout(() => setIsAntidoteError(false), 1800);
    return () => window.clearTimeout(id);
  }, [state.antidoteErrorAt]);

  useEffect(() => {
    if (!state.sequenceErrorAt) {
      setIsSeqError(false);
      return;
    }
    setIsSeqError(true);
    const id = window.setTimeout(() => setIsSeqError(false), 1800);
    return () => window.clearTimeout(id);
  }, [state.sequenceErrorAt]);

  // Close inspector if item gets transferred away
  useEffect(() => {
    if (inspectingItem && state.items[inspectingItem] !== 'p1') {
      setInspectingItem(null);
    }
  }, [inspectingItem, state.items]);

  // Keyboard support for Phase 1 PIN pad
  useEffect(() => {
    if (state.pinSolved || modalOpen || inspectingItem !== null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        dispatch({ type: 'PRESS_PIN_DIGIT', digit: e.key, by: 'p1' });
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        dispatch({ type: 'BACKSPACE_PIN', by: 'p1' });
      } else if (e.key === 'Escape') {
        e.preventDefault();
        dispatch({ type: 'CLEAR_PIN', by: 'p1' });
      } else if (e.key === 'Enter' && state.pinInput.length === 4) {
        e.preventDefault();
        dispatch({ type: 'SUBMIT_PIN', by: 'p1' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.pinSolved, state.pinInput.length, modalOpen, inspectingItem, dispatch]);

  const chipInserted = state.items.keycard === 'inserted';
  const hasKeycardInHand = state.items.keycard === 'p1';

  return (
    <div className="console-stage lab-stage lab-p1">
      <div className="lab-grid-bg" />
      <div className="lab-desk-badge">KAMMER A · PROBEN &amp; SYNTHESE</div>

      {/* =========================================================
          PANEL 1 (TOP LEFT): BIOMETRIE-PIN-TERMINAL (PHASE 1)
         ========================================================= */}
      <section className="lab-panel" style={{ left: 28, top: 36, width: 396, height: 300 }}>
        <div className="lab-title-bar">
          <span>BIOMETRIE-PIN · PROBEN-SCHRANK</span>
          <span className={`mini-led ${state.pinSolved ? 'led-green' : 'led-amber pulse'}`} />
        </div>

        <div className={`pin-terminal-body ${isPinError ? 'shake-error' : ''}`}>
          <div className="pin-display-row">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={`pin-slot ${state.pinSolved ? 'is-solved' : ''}`}>
                {state.pinSolved ? ['7', '3', '9', '4'][i] : state.pinInput[i] ?? '•'}
              </div>
            ))}
            <button
              type="button"
              className="industrial-btn cyan-btn sm-btn"
              disabled={state.pinSolved || state.pinInput.length < 4}
              onClick={() => dispatch({ type: 'SUBMIT_PIN', by: 'p1' })}
            >
              {state.pinSolved ? 'OK ✓' : 'PRÜFEN'}
            </button>
          </div>

          <div className="pin-keypad-grid">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                className="pin-key"
                disabled={state.pinSolved || state.pinInput.length >= 4}
                onClick={() => dispatch({ type: 'PRESS_PIN_DIGIT', digit: d, by: 'p1' })}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              className="pin-key pin-fn"
              disabled={state.pinSolved || state.pinInput.length === 0}
              onClick={() => dispatch({ type: 'CLEAR_PIN', by: 'p1' })}
            >
              CLR
            </button>
            <button
              type="button"
              className="pin-key"
              disabled={state.pinSolved || state.pinInput.length >= 4}
              onClick={() => dispatch({ type: 'PRESS_PIN_DIGIT', digit: '0', by: 'p1' })}
            >
              0
            </button>
            <button
              type="button"
              className="pin-key pin-fn"
              disabled={state.pinSolved || state.pinInput.length === 0}
              onClick={() => dispatch({ type: 'BACKSPACE_PIN', by: 'p1' })}
              aria-label="Letzte Ziffer löschen"
            >
              <Delete size={15} />
            </button>
          </div>

          <div className={`lab-status-strip ${isPinError ? 'is-error' : ''}`}>
            {state.pinSolved
              ? 'SCHRANK OFFEN ✓ · TATORT-POLAROID IN SCHLEUSE!'
              : isPinError
                ? 'FALSCHER PIN! AUSWEIS UNTER UV (KAMMER B) PRÜFEN'
                : '4-stelligen PIN eingeben (oder über Tastatur tippen)'}
          </div>
        </div>
      </section>

      {/* =========================================================
          PANEL 2 (TOP CENTER): ANTIDOT-SYNTHESE (PHASE 2)
         ========================================================= */}
      <section className="lab-panel" style={{ left: 446, top: 36, width: 416, height: 300 }}>
        <div className="lab-title-bar">
          <span>ANTIDOT-SYNTHESE · DOSIERER</span>
          <span className="temp-live-pill">TEMP (B): {state.temperature} °C</span>
        </div>

        {!state.pinSolved ? (
          <div className="shutter-closed lab-shutter">
            <div className="shutter-slats" />
            <div className="shutter-label">GESPERRT · ERST BIOMETRIE-PIN (PHASE 1) LÖSEN</div>
          </div>
        ) : (
          <div className={`synth-body ${isAntidoteError ? 'shake-error' : ''}`}>
            <div className="reagent-tubes-row">
              {LAB_REAGENT_META.map((r, idx) => {
                const val = state.reagents[idx];
                return (
                  <div key={r.label} className="reagent-col">
                    <span className="reagent-label">{r.label}</span>
                    <div className="reagent-tube-shell">
                      <div
                        className="reagent-liquid"
                        style={{ height: `${val}%`, backgroundColor: r.hex }}
                      />
                      <span className="reagent-val-tag">{val} ml</span>
                    </div>
                    <div className="reagent-step-row">
                      <button
                        type="button"
                        className="mini-step-btn"
                        disabled={state.antidoteSolved || val <= 10}
                        onClick={() =>
                          dispatch({ type: 'ADJUST_REAGENT', index: idx as 0 | 1 | 2, delta: -10, by: 'p1' })
                        }
                      >
                        -10
                      </button>
                      <button
                        type="button"
                        className="mini-step-btn"
                        disabled={state.antidoteSolved || val >= 90}
                        onClick={() =>
                          dispatch({ type: 'ADJUST_REAGENT', index: idx as 0 | 1 | 2, delta: 10, by: 'p1' })
                        }
                      >
                        +10
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="synth-footer">
              <button
                type="button"
                className={`industrial-btn green-btn ${state.antidoteSolved ? 'is-done' : ''}`}
                disabled={state.antidoteSolved}
                onClick={() => dispatch({ type: 'SUBMIT_ANTIDOTE', by: 'p1' })}
              >
                <FlaskConical size={15} />
                <span>{state.antidoteSolved ? 'ANTIDOT BEREIT ✓' : 'SYNTHETISIEREN'}</span>
              </button>
              <div className={`lab-status-strip ${isAntidoteError ? 'is-error' : ''}`}>
                {state.antidoteSolved
                  ? 'DEKON-CHIPKARTE AUF KAMMER B FREIGEGEBEN!'
                  : isAntidoteError
                    ? 'FEHLREAKTION! ml-WERTE & TEMPERATUR (B) PRÜFEN'
                    : 'ml-Werte & Temperatur (B) laut Polaroid-UV einstellen'}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* =========================================================
          PANEL 3 (TOP RIGHT): MATERIAL-DURCHREICHE-SCHLEUSE
         ========================================================= */}
      <section className="lab-panel" style={{ left: 884, top: 36, width: 368, height: 300 }}>
        <div className="lab-title-bar">
          <span>MATERIAL-SCHLEUSE (A ↔ B)</span>
          <span className="mini-led led-green" />
        </div>
        <AirlockPanel
          state={state}
          role="p1"
          onInspectItem={(item) => setInspectingItem(item)}
          onSendItem={(item) => dispatch({ type: 'SEND_ITEM', item, from: 'p1' })}
          onInsertKeycard={() => dispatch({ type: 'INSERT_KEYCARD', by: 'p1' })}
        />
      </section>

      {/* =========================================================
          PANEL 4 (BOTTOM LEFT): KAMMER-A PROTOKOLL-ABLAGE
         ========================================================= */}
      <section className="lab-panel" style={{ left: 28, top: 356, width: 396, height: 332 }}>
        <div className="lab-title-bar">
          <span>LABOR-PROTOKOLL · KAMMER A</span>
        </div>
        <div className="protocol-status-body">
          <div className={`proto-step ${state.pinSolved ? 'is-done' : 'is-active'}`}>
            <strong>1. Biometrie-Zugang</strong>
            <span>Labor-Ausweis prüfen, umdrehen &amp; durch Schleuse senden</span>
          </div>
          <div className={`proto-step ${state.antidoteSolved ? 'is-done' : state.pinSolved ? 'is-active' : ''}`}>
            <strong>2. Antidot-Synthese</strong>
            <span>Tatort-Polaroid an Kammer B senden · ml + °C abstimmen</span>
          </div>
          <div className={`proto-step ${state.sequenceSolved ? 'is-done' : state.antidoteSolved ? 'is-active' : ''}`}>
            <strong>3. Pathogen-Filter</strong>
            <span>Dekon-Chipkarte von B empfangen, einstecken &amp; UV-Symbole tippen</span>
          </div>
          <div className={`proto-step ${state.codeSolved ? 'is-done' : state.sequenceSolved ? 'is-active' : ''}`}>
            <strong>4. Projekt Helix &amp; Dekon</strong>
            <span>Akte umdrehen &amp; an B senden · gemeinsam Schleuse öffnen</span>
          </div>
        </div>
      </section>

      {/* =========================================================
          PANEL 5 (BOTTOM CENTER): FILTER-SEQUENZ & CHIP-LESER (PHASE 3)
         ========================================================= */}
      <section className="lab-panel" style={{ left: 446, top: 356, width: 416, height: 332 }}>
        <div className="lab-title-bar">
          <span>PATHOGEN-FILTER · SEQUENZ</span>
          <span className={`mini-led ${state.sequenceSolved ? 'led-green' : chipInserted ? 'led-amber pulse' : 'led-red'}`} />
        </div>

        {!state.antidoteSolved ? (
          <div className="shutter-closed lab-shutter">
            <div className="shutter-slats" />
            <div className="shutter-label">GESPERRT · ERST ANTIDOT (PHASE 2) SYNTHETISIEREN</div>
          </div>
        ) : !chipInserted ? (
          <div className="chip-reader-wait">
            <Cpu size={42} color={hasKeycardInHand ? '#22d3ee' : '#64748b'} />
            <strong>KARTENLESER BEREIT</strong>
            <p>
              {hasKeycardInHand
                ? 'Dekon-Chipkarte liegt in deiner Schleuse – jetzt einstecken!'
                : 'Warte auf Dekon-Chipkarte aus Kammer B (per Material-Schleuse senden)!'}
            </p>
            {hasKeycardInHand && (
              <button
                type="button"
                className="industrial-btn cyan-btn"
                onClick={() => dispatch({ type: 'INSERT_KEYCARD', by: 'p1' })}
              >
                <Cpu size={15} /> CHIPKARTE EINSTECKEN
              </button>
            )}
          </div>
        ) : (
          <div className={`seq-body ${isSeqError ? 'shake-error' : ''}`}>
            <div className="seq-slots-row">
              {[0, 1, 2, 3].map((i) => {
                const sym = state.seqInput[i];
                return (
                  <div key={i} className={`seq-slot ${state.sequenceSolved ? 'is-solved' : ''}`}>
                    {sym ? (
                      <Lab13Symbol id={sym} size={28} color={state.sequenceSolved ? '#4ade80' : '#22d3ee'} />
                    ) : (
                      <span>{i + 1}</span>
                    )}
                  </div>
                );
              })}
              <button
                type="button"
                className="code-clear-btn"
                disabled={state.sequenceSolved || state.seqInput.length === 0}
                onClick={() => dispatch({ type: 'CLEAR_SEQ', by: 'p1' })}
              >
                CLR
              </button>
            </div>

            <div className="seq-keys-grid">
              {LAB_SEQ_SYMBOLS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="seq-key-btn"
                  disabled={state.sequenceSolved || state.seqInput.length >= 4}
                  onClick={() => dispatch({ type: 'PRESS_SEQ_SYMBOL', symbol: item.id, by: 'p1' })}
                >
                  <Lab13Symbol id={item.id} size={24} color="#e2e8f0" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            <div className="seq-footer">
              <button
                type="button"
                className={`industrial-btn green-btn ${state.sequenceSolved ? 'is-done' : ''}`}
                disabled={state.sequenceSolved || state.seqInput.length < 4}
                onClick={() => dispatch({ type: 'SUBMIT_SEQ', by: 'p1' })}
              >
                {state.sequenceSolved ? 'FILTER AKTIV ✓' : 'FILTER AKTIVIEREN'}
              </button>
              <div className={`lab-status-strip ${isSeqError ? 'is-error' : ''}`}>
                {state.sequenceSolved
                  ? 'AKTE „PROJEKT HELIX“ IN SCHLEUSE · TRESOR (B) OFFEN!'
                  : isSeqError
                    ? 'FALSCHE SEQUENZ! UV-WANDTAFEL AUF B PRÜFEN'
                    : '4 Symbole laut UV-Wandtafel (B) eingeben'}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* =========================================================
          PANEL 6 (BOTTOM RIGHT): DEKONTAMINATION (FINALE)
         ========================================================= */}
      <div style={{ position: 'absolute', left: 884, top: 472, width: 368, height: 216 }}>
        <DeconButton
          state={state}
          role="p1"
          isSolo={isSolo}
          onPress={() => dispatch({ type: 'PRESS_FINAL_DECON', role: 'p1', isSolo })}
        />
      </div>

      {/* Draggable Sticky Reminder between Airlock & Decon Button */}
      <DraggableProp
        initialX={890}
        initialY={350}
        rotation={-1.2}
        scale={scale}
        zIndex={zMap.labNote1}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('labNote1')}
      >
        <div className="lab-memo-card" style={{ width: 354 }}>
          <div className="lab-memo-head">SCHLEUSEN-HINWEIS · KAMMER A</div>
          <p>
            Klicke in der <strong>Material-Schleuse</strong> auf <strong>„Prüfen“</strong>, um Objekte groß anzusehen &amp;{' '}
            <strong>umzudrehen</strong> – oder sende sie mit <strong>„→ B“</strong> rüber zur UV-Lampe!
          </p>
        </div>
      </DraggableProp>

      {/* Object 3D-Flip Inspector Modal (Kammer A has NO UV lamp!) */}
      {inspectingItem && (
        <ItemInspectorModal
          itemId={inspectingItem}
          role="p1"
          hasUvLamp={false}
          uvOn={false}
          onSendThroughAirlock={() => dispatch({ type: 'SEND_ITEM', item: inspectingItem, from: 'p1' })}
          onClose={() => setInspectingItem(null)}
        />
      )}
    </div>
  );
};
