import React, { useEffect, useState } from 'react';
import { Delete, Sparkles, Thermometer } from 'lucide-react';
import { DraggableProp } from '../components/DraggableProp';
import { bunkerAudio } from '../game/audio';
import { useLang } from '../i18n/lang';
import { AirlockPanel } from './AirlockPanel';
import { LAB_CODE_KEYS, LAB_SEQ_SYMBOLS, LAB_TARGET_SEQUENCE } from './constants';
import { DeconButton } from './DeconButton';
import { ItemInspectorModal } from './ItemInspectorModal';
import { Lab13Symbol } from './Lab13Symbols';
import { Lab13Action, Lab13State, LabItemId, SeqSymbolId } from './types';

const SEQ_SYMBOL_LABELS_EN: Record<SeqSymbolId, string> = {
  dna: 'DNA',
  biohazard: 'BIOHAZARD',
  molecule: 'MOLECULE',
  shield: 'SHIELD',
  atom: 'ATOM',
  pipette: 'PIPETTE',
};

interface Player2LabProps {
  state: Lab13State;
  scale: number;
  isSolo: boolean;
  resetSignal: number;
  modalOpen: boolean;
  dispatch: (action: Lab13Action) => void;
}

export const Player2Lab: React.FC<Player2LabProps> = ({
  state,
  scale,
  isSolo,
  resetSignal,
  modalOpen,
  dispatch,
}) => {
  const { lang, t } = useLang();
  const [uvOn, setUvOn] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem('lab13-uv-on') === '1';
    } catch {
      return false;
    }
  });
  const [stageCursor, setStageCursor] = useState({ x: 226, y: 326 });
  const [inspectingItem, setInspectingItem] = useState<LabItemId | null>(null);
  const [isCodeError, setIsCodeError] = useState(false);

  const [zMap, setZMap] = useState<Record<string, number>>({
    checklistCover: 26,
  });
  const [topZ, setTopZ] = useState(32);

  const bringToFront = (id: string) => {
    const next = topZ + 1;
    setTopZ(next);
    setZMap((prev) => ({ ...prev, [id]: next }));
  };

  const toggleUv = () => {
    setUvOn((prev) => {
      const next = !prev;
      bunkerAudio.playUvToggle(next);
      try {
        window.sessionStorage.setItem('lab13-uv-on', next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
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

  // Close inspector if item gets transferred away
  useEffect(() => {
    if (inspectingItem && state.items[inspectingItem] !== 'p2') {
      setInspectingItem(null);
    }
  }, [inspectingItem, state.items]);

  // Keyboard support for Phase 4 Codeword (SERUM)
  useEffect(() => {
    if (!state.sequenceSolved || state.codeSolved || modalOpen || inspectingItem !== null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const key = e.key.toUpperCase();
      if ((LAB_CODE_KEYS as readonly string[]).includes(key)) {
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
  }, [state.sequenceSolved, state.codeSolved, state.codeInput.length, modalOpen, inspectingItem, dispatch]);

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setStageCursor({
      x: (e.clientX - rect.left) / scale,
      y: (e.clientY - rect.top) / scale,
    });
  };

  // Local coordinates inside the 2 UV-reactive wall panels (left: 28, top: 204 & left: 28, top: 462)
  const uvWallX = stageCursor.x - 28;
  const uvWallY = stageCursor.y - 204;
  const uvRulesX = stageCursor.x - 28;
  const uvRulesY = stageCursor.y - 462;

  return (
    <div
      className={`console-stage lab-stage lab-p2 ${uvOn ? 'uv-room-active' : ''}`}
      onPointerMove={handleStagePointerMove}
    >
      <div className="lab-grid-bg" />
      <div className="lab-desk-badge">{t('KAMMER B · UV-ANALYSE & DEKONTAMINATION', 'CHAMBER B · UV ANALYSIS & DECONTAMINATION')}</div>

      {/* Live UV Cursor Halo across the entire Kammer B Desk! */}
      {uvOn && (
        <div
          className="desk-uv-spotlight"
          style={{
            left: `${stageCursor.x}px`,
            top: `${stageCursor.y}px`,
          }}
        />
      )}

      {/* =========================================================
          PANEL 1 (TOP LEFT): UV-LAMPE & TEMPERATUR-REGLER (PHASE 2)
         ========================================================= */}
      <section className="lab-panel" style={{ left: 28, top: 36, width: 396, height: 152 }}>
        <div className="lab-title-bar">
          <span>{t('UV-LAMPE & THERMOSTAT', 'UV LAMP & THERMOSTAT')}</span>
          <span className={`mini-led ${uvOn ? 'led-uv pulse' : 'led-amber'}`} />
        </div>

        <div className="uv-thermo-split">
          <div className="uv-ctrl-box">
            <button
              type="button"
              className={`industrial-btn uv-toggle-btn full-w ${uvOn ? 'is-on' : ''}`}
              onClick={toggleUv}
            >
              <Sparkles size={16} />
              <span>{t('UV-LAMPE', 'UV LAMP')}: {uvOn ? t('AN', 'ON') : t('AUS', 'OFF')}</span>
            </button>
            <small>
              {uvOn
                ? t('Maus über Wände & Objekte bewegen!', 'Move mouse over walls & objects!')
                : t('Aktivieren für unsichtbare UV-Tinte', 'Enable to reveal invisible UV ink')}
            </small>
          </div>

          <div className="thermo-ctrl-box">
            <div className="thermo-head">
              <Thermometer size={14} color="#38bdf8" />
              <span>TEMP (LIVE → A)</span>
            </div>
            <div className="thermo-row">
              <button
                type="button"
                className="mini-step-btn"
                disabled={!state.pinSolved || state.antidoteSolved || state.temperature <= 10}
                onClick={() => dispatch({ type: 'ADJUST_TEMP', delta: -10, by: 'p2' })}
              >
                -10°
              </button>
              <span className="thermo-readout">{state.temperature} °C</span>
              <button
                type="button"
                className="mini-step-btn"
                disabled={!state.pinSolved || state.antidoteSolved || state.temperature >= 90}
                onClick={() => dispatch({ type: 'ADJUST_TEMP', delta: 10, by: 'p2' })}
              >
                +10°
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          PANEL 2 (MIDDLE LEFT): UV-WANDTAFEL (4 PATHOGEN-SYMBOLE!)
         ========================================================= */}
      <section className="lab-panel" style={{ left: 28, top: 204, width: 396, height: 242 }}>
        <div className="lab-title-bar">
          <span>{t('UV-WANDTAFEL · PATHOGEN-SEQUENZ', 'UV WALL BOARD · PATHOGEN SEQUENCE')}</span>
          <span className={`mini-led ${uvOn ? 'led-uv' : 'led-red'}`} />
        </div>

        <div className="uv-wall-surface">
          <div className="uv-wall-blank-msg">
            {t('MATTE GLASFLÄCHE', 'FROSTED GLASS PANEL')}
            <small>
              {t(
                'Unter normalem Licht nichts sichtbar… (UV-Lampe an & drüberfahren!)',
                'Nothing visible under normal light… (Turn on UV lamp & scan!)'
              )}
            </small>
          </div>

          {/* Real Cursor-Masked UV Ink Layer! */}
          {uvOn && (
            <div
              className="uv-wall-reveal"
              style={{
                clipPath: `circle(115px at ${uvWallX}px ${uvWallY - 34}px)`,
              }}
            >
              <div className="uv-wall-title">
                {t('UV-SEQUENZ FÜR FILTER-TERMINAL (A):', 'UV SEQUENCE FOR FILTER TERMINAL (A):')}
              </div>
              <div className="uv-seq-cards">
                {LAB_TARGET_SEQUENCE.map((symId, idx) => {
                  const deLabel = LAB_SEQ_SYMBOLS.find((s) => s.id === symId)?.label ?? symId;
                  const label = lang === 'en' ? SEQ_SYMBOL_LABELS_EN[symId] : deLabel;
                  return (
                    <div key={symId} className="uv-seq-item">
                      <span className="uv-seq-num">{idx + 1}.</span>
                      <Lab13Symbol id={symId} size={32} color="#a3e635" />
                      <strong>{label}</strong>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =========================================================
          PANEL 3 (BOTTOM LEFT): VERSTECKTE UV-REGELN 4–5 (UNTER CHECKLISTE!)
         ========================================================= */}
      <section className="lab-panel" style={{ left: 28, top: 462, width: 396, height: 226 }}>
        <div className="lab-title-bar">
          <span>{t('UV-GLASPLATTE · HELIX-NOTIZEN', 'UV GLASS PLATE · HELIX NOTES')}</span>
        </div>

        <div className="uv-wall-surface uv-rules-surface">
          <div className="uv-wall-blank-msg">
            {t('GLASPLATTE B-13', 'GLASS PLATE B-13')}
            <small>{t('Mit UV-Lampe ableuchten!', 'Scan with UV lamp!')}</small>
          </div>

          {uvOn && (
            <div
              className="uv-wall-reveal uv-rules-reveal"
              style={{
                clipPath: `circle(125px at ${uvRulesX}px ${uvRulesY - 34}px)`,
              }}
            >
              <div className="uv-wall-title">
                {t('HELIX-REIHENFOLGE (REGELN 4–5):', 'HELIX SEQUENCE (RULES 4–5):')}
              </div>
              {lang === 'en' ? (
                <>
                  <p>• Rule 4: The <strong>Crystal</strong> immediately follows the <strong>Flame</strong> (Pos. 4).</p>
                  <p>• Rule 5: The <strong>Leaf</strong> sits between <strong>Drop</strong> and <strong>Flame</strong> (Pos. 2).</p>
                </>
              ) : (
                <>
                  <p>• Regel 4: Der <strong>Kristall</strong> folgt direkt auf die <strong>Flamme</strong> (Pos. 4).</p>
                  <p>• Regel 5: Das <strong>Blatt</strong> steht zwischen <strong>Tropfen</strong> und <strong>Flamme</strong> (Pos. 2).</p>
                </>
              )}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================
          PANEL 4 (TOP CENTER): MATERIAL-DURCHREICHE-SCHLEUSE
         ========================================================= */}
      <section className="lab-panel" style={{ left: 446, top: 36, width: 416, height: 300 }}>
        <div className="lab-title-bar">
          <span>{t('MATERIAL-SCHLEUSE (A ↔ B)', 'MATERIAL AIRLOCK (A ↔ B)')}</span>
          <span className="mini-led led-green" />
        </div>
        <AirlockPanel
          state={state}
          role="p2"
          onInspectItem={(item) => setInspectingItem(item)}
          onSendItem={(item) => dispatch({ type: 'SEND_ITEM', item, from: 'p2' })}
        />
      </section>

      {/* =========================================================
          PANEL 5 (BOTTOM CENTER): QUARANTÄNE-CODE-TERMINAL (SERUM)
         ========================================================= */}
      <section className="lab-panel" style={{ left: 446, top: 356, width: 416, height: 332 }}>
        <div className="lab-title-bar">
          <span>{t('QUARANTÄNE-TRESOR · CODEWORT', 'QUARANTINE VAULT · CODEWORD')}</span>
          <span
            className={`mini-led ${
              state.codeSolved ? 'led-green' : state.sequenceSolved ? 'led-amber pulse' : 'led-red'
            }`}
          />
        </div>

        {!state.sequenceSolved ? (
          <div className="shutter-closed lab-shutter">
            <div className="shutter-slats" />
            <div className="shutter-label">
              {t('GESPERRT · PATHOGEN-FILTER (KAMMER A) AKTIVIEREN', 'LOCKED · ACTIVATE PATHOGEN FILTER (CHAMBER A)')}
            </div>
          </div>
        ) : (
          <div className={`copper-lock-frame lab-code-wrap ${isCodeError ? 'shake-error' : ''}`}>
            <div className="code-display-row">
              {[0, 1, 2, 3, 4].map((slot) => (
                <div key={slot} className={`code-slot lab-code-slot ${state.codeSolved ? 'is-solved' : ''}`}>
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
              >
                CLR
              </button>
            </div>

            <div className="lab-keypad-plate">
              <div className="typewriter-keys-area keys-10">
                <div className="tw-row compact-tw-row">
                  {LAB_CODE_KEYS.slice(0, 5).map((char) => (
                    <button
                      key={char}
                      type="button"
                      className="lab-letter-key lab-key-sm"
                      disabled={state.codeSolved || state.codeInput.length >= 5}
                      onClick={() => dispatch({ type: 'PRESS_CODE_KEY', char, by: 'p2' })}
                    >
                      {char}
                    </button>
                  ))}
                </div>
                <div className="tw-row compact-tw-row">
                  {LAB_CODE_KEYS.slice(5, 10).map((char) => (
                    <button
                      key={char}
                      type="button"
                      className="lab-letter-key lab-key-sm"
                      disabled={state.codeSolved || state.codeInput.length >= 5}
                      onClick={() => dispatch({ type: 'PRESS_CODE_KEY', char, by: 'p2' })}
                    >
                      {char}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className={`industrial-btn cyan-btn lab-submit-vert ${state.codeSolved ? 'is-done' : ''}`}
                disabled={state.codeSolved || state.codeInput.length < 5}
                onClick={() => dispatch({ type: 'SUBMIT_CODE', by: 'p2' })}
              >
                {state.codeSolved ? 'OK ✓' : t('PRÜFEN', 'CHECK')}
              </button>
            </div>

            <div className={`lab-status-strip ${isCodeError ? 'is-error' : ''}`}>
              {state.codeSolved
                ? t('CODEWORT AKZEPTIERT ✓ · SCHLEUSE ÖFFNEN AKTIV!', 'CODEWORD ACCEPTED ✓ · OPEN AIRLOCK ACTIVE!')
                : isCodeError
                  ? t('FALSCHES CODEWORT – EINGABE ZURÜCKGESETZT', 'WRONG CODEWORD – INPUT RESET')
                  : t('5-stelliges Codewort eingeben · Enter zum Prüfen', 'Enter 5-letter codeword · Press Enter to check')}
            </div>
          </div>
        )}
      </section>

      {/* =========================================================
          PANEL 6 (TOP RIGHT): FORENSIK-LEGENDE (KAMMER B)
         ========================================================= */}
      <section className="lab-panel" style={{ left: 884, top: 36, width: 368, height: 410 }}>
        <div className="lab-title-bar">
          <span>{t('UV-ANALYSE · KURZANLEITUNG', 'UV ANALYSIS · QUICK GUIDE')}</span>
        </div>
        <div className="lab-ref-body">
          <div className="lab-ref-card">
            <strong>{t('1. Objekte mit UV untersuchen', '1. Inspect objects with UV')}</strong>
            {lang === 'en' ? (
              <p>
                Click <strong>"Inspect"</strong> on a received item in the <strong>Material Airlock</strong>. Turn the
                UV lamp ON and move your mouse across both the <strong>front &amp; back</strong>!
              </p>
            ) : (
              <p>
                Klicke in der <strong>Material-Schleuse</strong> bei einem empfangenen Objekt auf{' '}
                <strong>„Prüfen“</strong>. Schalte die UV-Lampe AN und bewege die Maus über{' '}
                <strong>Vorder- &amp; Rückseite</strong>!
              </p>
            )}
          </div>
          <div className="lab-ref-card">
            <strong>{t('2. Wände & Glasplatten ableuchten', '2. Scan walls & glass plates')}</strong>
            {lang === 'en' ? (
              <p>
                There is also <strong>invisible UV ink</strong> right on your lab desk (e.g., the frosted UV wall board
                on the left!).
              </p>
            ) : (
              <p>
                Auch direkt auf deinem Labortisch gibt es <strong>unsichtbare UV-Tinte</strong> (z. B. die matte
                UV-Wandtafel links!).
              </p>
            )}
          </div>
          <div className="lab-ref-card">
            <strong>{t('3. Pathogen-Symbole (Referenz)', '3. Pathogen Symbols (Reference)')}</strong>
            <div className="ref-sym-grid">
              {LAB_SEQ_SYMBOLS.map((s) => (
                <div key={s.id} className="ref-sym-chip">
                  <Lab13Symbol id={s.id} size={18} color="#38bdf8" />
                  <span>{lang === 'en' ? SEQ_SYMBOL_LABELS_EN[s.id] : s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          PANEL 7 (BOTTOM RIGHT): DEKONTAMINATION (FINALE)
         ========================================================= */}
      <div style={{ position: 'absolute', left: 884, top: 472, width: 368, height: 216 }}>
        <DeconButton
          state={state}
          role="p2"
          isSolo={isSolo}
          onPress={() => dispatch({ type: 'PRESS_FINAL_DECON', role: 'p2', isSolo })}
        />
      </div>

      {/* =========================================================
          DRAGGABLE LABOR CHECKLIST COVERING UV GLASS PLATE B-13!
         ========================================================= */}
      <DraggableProp
        initialX={42}
        initialY={498}
        rotation={1.2}
        scale={scale}
        zIndex={zMap.checklistCover}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('checklistCover')}
        title={t('Labor-Checkliste B-13', 'Lab Checklist B-13')}
      >
        <div className="lab-checklist-cover" style={{ width: 368, height: 174 }}>
          <div className="checklist-clip" />
          <div className="checklist-head">{t('LABOR-CHECKLISTE · SCHICHT B-13', 'LAB CHECKLIST · SHIFT B-13')}</div>
          <ul>
            <li>{t('☑ UV-Spektrallampe kalibriert (365 nm)', '☑ UV spectral lamp calibrated (365 nm)')}</li>
            <li>{t('☑ Pneumatik-Schleuse druckgeprüft', '☑ Pneumatic airlock pressure-tested')}</li>
            <li>
              {t(
                '☐ Glasplatte B-13 abwischen (klebt lose auf der Ablage!)',
                '☐ Wipe Glass Plate B-13 (sitting loose on the tray!)'
              )}
            </li>
          </ul>
          <small>{t('Dr. M. Voss · Bio-Archiv', 'Dr. M. Voss · Bio-Archive')}</small>
        </div>
      </DraggableProp>

      {/* Object 3D-Flip + Moving UV Beam Inspector Modal! */}
      {inspectingItem && (
        <ItemInspectorModal
          itemId={inspectingItem}
          role="p2"
          hasUvLamp={true}
          uvOn={uvOn}
          onToggleUv={toggleUv}
          onSendThroughAirlock={() => dispatch({ type: 'SEND_ITEM', item: inspectingItem, from: 'p2' })}
          onClose={() => setInspectingItem(null)}
        />
      )}
    </div>
  );
};
