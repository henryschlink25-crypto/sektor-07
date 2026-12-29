import React, { useEffect, useMemo, useState } from 'react';
import {
  CABLE_META,
  GRID_ARROWS,
  HANDBOOK_ENTRIES,
  INPUT_JACKS,
  KEYCARDS,
  OUTPUT_JACKS,
  RADIO_CHANNELS,
  SWITCH_LABELS,
  SWITCH_SYMBOLS,
} from '../game/constants';
import { getSignalStrength, isFirstThreeCablesCorrect } from '../game/engine';
import { CableColor, GameAction, GameState } from '../game/types';
import { DraggableProp } from './DraggableProp';
import { EmergencyButton } from './EmergencyButton';
import { BunkerSymbol } from './Symbols';
import { ZoomIn } from 'lucide-react';
import { useLang } from '../i18n/lang';

const CABLE_LABEL_EN: Record<CableColor, string> = {
  red: 'RED',
  blue: 'BLUE',
  yellow: 'YELLOW',
  green: 'GREEN',
};

const HANDBOOK_CABLE_EN: Record<string, string> = {
  ROT: 'RED',
  BLAU: 'BLUE',
  GELB: 'YELLOW',
  GRÜN: 'GREEN',
};

const SWITCH_SYMBOL_NAME_EN: Record<string, string> = {
  wave: 'Wave',
  triangle: 'Triangle',
  bolt: 'Bolt',
  circle: 'Circle',
  diamond: 'Diamond',
};

const KEYCARD_NAME_EN: Record<string, string> = {
  key: 'KEY',
  antenna: 'ANTENNA',
  gear: 'GEAR',
  eye: 'EYE',
  bolt: 'BOLT',
};

interface Player1ConsoleProps {
  state: GameState;
  scale: number;
  isSolo: boolean;
  resetSignal: number;
  dispatch: (action: GameAction) => void;
  onInspect: (title: string, content: React.ReactNode) => void;
}

// Jack coordinates inside the 380x195 SVG patchbay overlay
const INPUT_POS: Record<string, { x: number; y: number }> = {
  A1: { x: 58, y: 40 },
  A2: { x: 146, y: 40 },
  A3: { x: 234, y: 40 },
  A4: { x: 322, y: 40 },
};

const OUTPUT_POS: Record<string, { x: number; y: number }> = {
  B1: { x: 42, y: 158 },
  B2: { x: 116, y: 158 },
  B3: { x: 190, y: 158 },
  B4: { x: 264, y: 158 },
  B5: { x: 338, y: 158 },
};

export const Player1Console: React.FC<Player1ConsoleProps> = ({
  state,
  scale,
  isSolo,
  resetSignal,
  dispatch,
  onInspect,
}) => {
  const { lang, t } = useLang();
  const [selectedCable, setSelectedCable] = useState<CableColor>(() => {
    const order: CableColor[] = ['red', 'blue', 'yellow', 'green'];
    return order.find((c) => state.cables[c] === null) ?? 'red';
  });
  const [pendingFrom, setPendingFrom] = useState<string | null>(null);
  const [isPowerError, setIsPowerError] = useState(false);
  const [isLockError, setIsLockError] = useState(false);
  const [zMap, setZMap] = useState<Record<string, number>>({
    tornLeft: 21,
    symbolNote: 22,
    handbook: 23,
    arrowNote: 24,
    stickyCover: 28,
  });
  const [topZ, setTopZ] = useState(30);

  useEffect(() => {
    if (!state.powerErrorAt) {
      setIsPowerError(false);
      return;
    }
    setIsPowerError(true);
    const id = window.setTimeout(() => setIsPowerError(false), 1800);
    return () => window.clearTimeout(id);
  }, [state.powerErrorAt]);

  useEffect(() => {
    if (!state.lockErrorAt) {
      setIsLockError(false);
      return;
    }
    setIsLockError(true);
    const id = window.setTimeout(() => setIsLockError(false), 1800);
    return () => window.clearTimeout(id);
  }, [state.lockErrorAt]);

  const bringToFront = (id: string) => {
    const next = topZ + 1;
    setTopZ(next);
    setZMap((prev) => ({ ...prev, [id]: next }));
  };

  const signalInfo = useMemo(
    () => getSignalStrength(state.radioFreq, state.lockedChannels),
    [state.radioFreq, state.lockedChannels]
  );

  // Needle angle from -62deg (0%) to +62deg (100%)
  const needleAngle = state.powerRestored
    ? -62 + (signalInfo.strength / 100) * 124
    : -66;

  const allChannelsLocked = state.lockedChannels.every(Boolean);
  const lockedChannelCount = state.lockedChannels.filter(Boolean).length;
  const patchUnlocked = state.powerRestored && allChannelsLocked;
  const firstThreeOk = isFirstThreeCablesCorrect(state.cables);

  const handleInputJackClick = (jackId: string) => {
    if (!patchUnlocked || state.patchSolved) return;
    const existing = (Object.keys(state.cables) as CableColor[]).find(
      (c) => state.cables[c]?.from === jackId
    );
    if (existing && pendingFrom === null && existing === selectedCable) {
      dispatch({ type: 'DISCONNECT_CABLE', color: existing, by: 'p1' });
      return;
    }
    setPendingFrom(jackId);
  };

  const handleOutputJackClick = (jackId: string) => {
    if (!patchUnlocked || state.patchSolved) return;
    if (pendingFrom) {
      const pluggedColor = selectedCable;
      dispatch({
        type: 'CONNECT_CABLE',
        color: pluggedColor,
        from: pendingFrom,
        to: jackId,
        by: 'p1',
      });
      setPendingFrom(null);

      // Auto-advance to the next unconnected cable color for smooth UX
      const order: CableColor[] = ['red', 'blue', 'yellow', 'green'];
      const nextFree = order.find((c) => c !== pluggedColor && state.cables[c] === null);
      if (nextFree) {
        setSelectedCable(nextFree);
      }
      return;
    }
    const existing = (Object.keys(state.cables) as CableColor[]).find(
      (c) => state.cables[c]?.to === jackId
    );
    if (existing) {
      dispatch({ type: 'DISCONNECT_CABLE', color: existing, by: 'p1' });
      setSelectedCable(existing);
    }
  };

  const openHandbookModal = () => {
    onInspect(
      t('KABEL-HANDBUCH – SEKTOR 07', 'CABLE MANUAL – SEKTOR 07'),
      <div className="handbook-modal-grid">
        <p className="modal-sub">
          {t(
            'Abgleich der empfangenen Oszilloskop-Signale (Leitstand B) mit den Patchfeld-Buchsen:',
            'Match the oscilloscope signals received on Console B with the patchbay jacks:'
          )}
        </p>
        <table className="handbook-table">
          <thead>
            <tr>
              <th>{t('Symbol', 'Symbol')}</th>
              <th>{t('Puls-Code', 'Pulse Code')}</th>
              <th>{t('Kabel', 'Cable')}</th>
              <th>{t('Verbindung', 'Connection')}</th>
            </tr>
          </thead>
          <tbody>
            {HANDBOOK_ENTRIES.map((row) => (
              <tr key={row.symbolId}>
                <td>
                  <BunkerSymbol id={row.symbolId} size={30} color="#1e293b" />
                </td>
                <td className="mono">{row.morse}</td>
                <td>
                  <span className="cable-pill" style={{ background: row.cableColor }}>
                    {lang === 'en' ? (HANDBOOK_CABLE_EN[row.cableLabel] ?? row.cableLabel) : row.cableLabel}
                  </span>
                </td>
                <td className="mono bold">{row.connection}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className={`console-stage p1-stage ${state.powerRestored ? 'power-on' : 'power-off'}`}>
      <div className="console-bg-rivets" />
      <div className="desk-plate-badge">
        {t('LEITSTAND A · ENERGIE & MECHANIK', 'CONSOLE A · POWER & MECHANICS')}
      </div>

      {/* =========================================================
          PANEL 1 (TOP LEFT): NOTSTROM-SCHALTTAFEL
         ========================================================= */}
      <section className="steel-panel panel-power" style={{ left: 28, top: 36, width: 416, height: 280 }}>
        <div className="panel-screw tl" />
        <div className="panel-screw tr" />
        <div className="panel-screw bl" />
        <div className="panel-screw br" />

        <div className="panel-title-bar">
          <span>{t('HILFSGENERATOR · RELAIS I–V', 'AUX GENERATOR · RELAYS I–V')}</span>
          <span className={`mini-led ${state.powerRestored ? 'led-green' : 'led-red pulse'}`} />
        </div>

        <div className="switch-bank">
          {SWITCH_LABELS.map((label, idx) => {
            const isOn = state.switches[idx];
            return (
              <div key={label} className="switch-unit">
                <span className={`switch-led ${isOn ? 'is-on' : ''}`} />
                <button
                  type="button"
                  className={`toggle-switch ${isOn ? 'is-up' : 'is-down'}`}
                  disabled={state.powerRestored}
                  onClick={() => dispatch({ type: 'TOGGLE_SWITCH', index: idx, by: 'p1' })}
                  aria-label={`${t('Schalter', 'Switch')} ${label} ${isOn ? t('EIN', 'ON') : t('AUS', 'OFF')}`}
                >
                  <div className="toggle-housing">
                    <div className="toggle-bat" />
                  </div>
                </button>
                <span className="switch-label">{label}</span>
                <span className="switch-state-txt">{isOn ? t('EIN', 'ON') : t('AUS', 'OFF')}</span>
              </div>
            );
          })}
        </div>

        <div className="power-footer">
          <button
            type="button"
            className={`industrial-btn green-btn ${state.powerRestored ? 'is-done' : ''}`}
            disabled={state.powerRestored}
            onClick={() => dispatch({ type: 'SUBMIT_POWER', by: 'p1' })}
          >
            {state.powerRestored ? t('STROM AKTIV ✓', 'POWER ACTIVE ✓') : t('EINSPEISEN', 'ENGAGE POWER')}
          </button>
          <div className={`status-strip ${isPowerError ? 'is-error' : ''}`}>
            {state.powerRestored
              ? allChannelsLocked
                ? t('240V STABIL · FUNK & PATCHFELD FREI', '240V STABLE · RADIO & PATCHBAY UNLOCKED')
                : t('240V STABIL · FUNK-PEILUNG FREI', '240V STABLE · RADIO TUNING UNLOCKED')
              : isPowerError
                ? t('FEHLSPANNUNG! KOMBINATION PRÜFEN', 'VOLTAGE FAULT! CHECK COMBINATION')
                : t('NOTSTROM-MODUS · RELAIS EINSTELLEN', 'EMERGENCY MODE · SET RELAYS')}
          </div>
        </div>
      </section>

      {/* =========================================================
          PANEL 2 (TOP CENTER): ANALOGES SIGNAL-MESSGERÄT & LOCK
         ========================================================= */}
      <section className="steel-panel panel-meter" style={{ left: 468, top: 36, width: 396, height: 280 }}>
        <div className="panel-screw tl" />
        <div className="panel-screw tr" />
        <div className="panel-screw bl" />
        <div className="panel-screw br" />

        <div className="panel-title-bar">
          <span>{t('FUNK-PEILUNG · SIGNALSTÄRKE', 'RADIO BEARING · SIGNAL STRENGTH')}</span>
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

        <div className="meter-body">
          <div className={`vu-dial ${!state.powerRestored ? 'is-dark' : ''}`}>
            <svg viewBox="0 0 260 135" className="vu-svg">
              {/* Scale arc */}
              <path d="M 28 118 A 102 102 0 0 1 154 20" fill="none" stroke="#94a3b8" strokeWidth="8" opacity="0.4" />
              <path d="M 154 20 A 102 102 0 0 1 206 48" fill="none" stroke="#f59e0b" strokeWidth="9" />
              <path d="M 206 48 A 102 102 0 0 1 232 118" fill="none" stroke="#22c55e" strokeWidth="11" />
              {/* Ticks */}
              {[0, 20, 40, 60, 80, 100].map((v) => {
                const deg = -62 + (v / 100) * 124;
                const rad = ((deg - 90) * Math.PI) / 180;
                const x1 = 130 + Math.cos(rad) * 86;
                const y1 = 122 + Math.sin(rad) * 86;
                const x2 = 130 + Math.cos(rad) * 98;
                const y2 = 122 + Math.sin(rad) * 98;
                return <line key={v} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1e293b" strokeWidth="2.5" />;
              })}
              <text x="130" y="72" textAnchor="middle" className="vu-label">
                {state.powerRestored ? `${signalInfo.strength} %` : 'OFFLINE'}
              </text>
              <text x="130" y="90" textAnchor="middle" className="vu-sublabel">
                {state.powerRestored && signalInfo.matchingChannelIndex !== null
                  ? t('TRÄGERSIGNAL!', 'CARRIER SIGNAL!')
                  : signalInfo.nearAlreadyLocked
                    ? t('BEREITS GESPERRT', 'ALREADY LOCKED')
                    : t('KW-EMPFANG', 'SW RECEPTION')}
              </text>
              {/* Animated Needle */}
              <g transform={`translate(130, 122) rotate(${needleAngle})`} className="vu-needle-group">
                <line x1="0" y1="0" x2="0" y2="-94" stroke="#dc2626" strokeWidth="3.2" strokeLinecap="round" />
                <circle cx="0" cy="0" r="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
              </g>
            </svg>
            <div className="vu-glass-glare" />
          </div>

          <div className="lock-lever-col">
            <button
              type="button"
              className={`industrial-btn amber-btn ${
                state.powerRestored && signalInfo.matchingChannelIndex !== null ? 'pulse-glow' : ''
              }`}
              disabled={!state.powerRestored || state.lockedChannels.every(Boolean)}
              onClick={() => dispatch({ type: 'LOCK_CHANNEL', by: 'p1' })}
            >
              {state.lockedChannels.every(Boolean)
                ? t('3/3 GESPERRT ✓', '3/3 LOCKED ✓')
                : t('KANAL SPERREN', 'LOCK CHANNEL')}
            </button>
            <div className={`lock-hint ${isLockError ? 'is-error' : ''}`}>
              {!state.powerRestored
                ? t('Strom fehlt', 'No power')
                : state.lockedChannels.every(Boolean)
                  ? t('Alle 3 Kanäle auf Leitstand B sichtbar', 'All 3 channels visible on Console B')
                  : isLockError
                    ? t('Kein Signal im grünen Bereich!', 'No signal in the green zone!')
                    : t('Bei Vollausschlag sperren', 'Lock at peak signal')}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          PANEL 3 (TOP RIGHT): TRESORFACH (LOCHKARTEN)
         ========================================================= */}
      <section className="steel-panel panel-vault" style={{ left: 888, top: 36, width: 364, height: 280 }}>
        <div className="panel-screw tl" />
        <div className="panel-screw tr" />
        <div className="panel-screw bl" />
        <div className="panel-screw br" />

        <div className="panel-title-bar">
          <span>{t('TRESORFACH · LOCHKARTEN', 'VAULT COMPARTMENT · KEYCARDS')}</span>
          <span className={`mini-led ${state.patchSolved ? 'led-green' : 'led-red'}`} />
        </div>

        {!state.patchSolved ? (
          <div className="vault-closed">
            <div className="vault-wheel">
              <div className="vault-spoke s1" />
              <div className="vault-spoke s2" />
              <div className="vault-hub" />
            </div>
            <div className="vault-locked-msg">
              {t('VERRIEGELT', 'LOCKED')}
              <small>{t('PATCHFELD VOLLSTÄNDIG VERKABELN', 'COMPLETE ALL PATCHBAY CABLES')}</small>
            </div>
          </div>
        ) : (
          <div className="vault-open">
            <div className="vault-rules-plate">
              <strong>{t('TÜR-GRAVUR (REGELN):', 'DOOR ENGRAVING (RULES):')}</strong>
              <span>{t('• „Der Blitz steht ganz am Ende.“', '• "The Bolt comes at the very end."')}</span>
              <span>{t('• „Der Schlüssel kommt vor dem Funkmast.“', '• "The Key comes before the Antenna."')}</span>
            </div>
            <div className="keycard-rack">
              {KEYCARDS.filter((k) => !k.hiddenUnderNote).map((card) => (
                <div key={card.id} className="punch-card">
                  <div className="punch-holes">
                    <span /><span /><span />
                  </div>
                  <BunkerSymbol id={card.symbolId} size={28} color="#1e293b" />
                  <div className="punch-num">{card.codeNumber}</div>
                  <div className="punch-name">
                    {lang === 'en' ? (KEYCARD_NAME_EN[card.symbolId] ?? card.name) : card.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* =========================================================
          PANEL 4 (BOTTOM CENTER): KABEL-PATCHFELD
         ========================================================= */}
      <section className="steel-panel panel-patch" style={{ left: 416, top: 342, width: 472, height: 346 }}>
        <div className="panel-screw tl" />
        <div className="panel-screw tr" />
        <div className="panel-screw bl" />
        <div className="panel-screw br" />

        <div className="panel-title-bar">
          <span>{t('VERTEILER-PATCHFELD (A → B)', 'DISTRIBUTION PATCHBAY (A → B)')}</span>
          <span
            className={`mini-led ${
              state.patchSolved ? 'led-green' : firstThreeOk ? 'led-amber pulse' : 'led-red'
            }`}
          />
        </div>

        {!patchUnlocked ? (
          <div className="shutter-closed">
            <div className="shutter-slats" />
            <div className="shutter-label">
              {!state.powerRestored
                ? t(
                    'SCHUTZKLAPPE VERRIEGELT · NOTSTROM EINSCHALTEN',
                    'SHUTTER LOCKED · RESTORE EMERGENCY POWER'
                  )
                : t(
                    `SCHUTZKLAPPE VERRIEGELT · ALLE 3 FUNKKANÄLE SPERREN (${lockedChannelCount}/3)`,
                    `SHUTTER LOCKED · LOCK ALL 3 RADIO CHANNELS (${lockedChannelCount}/3)`
                  )}
            </div>
          </div>
        ) : (
          <div className="patchbay-content">
            {/* Cable Selector Row */}
            <div className="cable-selector-row">
              {(Object.keys(CABLE_META) as CableColor[]).map((color) => {
                const meta = CABLE_META[color];
                const conn = state.cables[color];
                const active = selectedCable === color;
                return (
                  <button
                    key={color}
                    type="button"
                    className={`cable-select-btn ${active ? 'is-selected' : ''} ${conn ? 'is-plugged' : ''}`}
                    style={{ borderColor: active ? meta.hex : undefined }}
                    disabled={state.patchSolved}
                    onClick={() => {
                      setSelectedCable(color);
                      setPendingFrom(null);
                    }}
                  >
                    <span className="cable-dot" style={{ background: meta.hex }} />
                    <span>{lang === 'en' ? CABLE_LABEL_EN[color] : meta.label}</span>
                    <small>{conn ? `${conn.from}→${conn.to}` : t('frei', 'free')}</small>
                  </button>
                );
              })}
            </div>

            {/* Interactive SVG + Jack Board */}
            <div className="patch-board-wrap">
              <svg viewBox="0 0 380 195" className="patch-svg">
                {/* Input Jacks A1-A4 */}
                {INPUT_JACKS.map((id) => {
                  const pos = INPUT_POS[id];
                  const isPending = pendingFrom === id;
                  const connColor = (Object.keys(state.cables) as CableColor[]).find(
                    (c) => state.cables[c]?.from === id
                  );
                  return (
                    <g
                      key={id}
                      className="jack-group"
                      onClick={() => handleInputJackClick(id)}
                      style={{ cursor: state.patchSolved ? 'default' : 'pointer' }}
                    >
                      <text x={pos.x} y={16} textAnchor="middle" className="jack-label">
                        {id}
                      </text>
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r="16"
                        fill="#1e293b"
                        stroke={isPending ? CABLE_META[selectedCable].hex : '#64748b'}
                        strokeWidth={isPending ? '4' : '2.5'}
                      />
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r="8"
                        fill={connColor ? CABLE_META[connColor].hex : '#020617'}
                      />
                    </g>
                  );
                })}

                {/* Output Jacks B1-B5 */}
                {OUTPUT_JACKS.map((id) => {
                  const pos = OUTPUT_POS[id];
                  const connColor = (Object.keys(state.cables) as CableColor[]).find(
                    (c) => state.cables[c]?.to === id
                  );
                  return (
                    <g
                      key={id}
                      className="jack-group"
                      onClick={() => handleOutputJackClick(id)}
                      style={{ cursor: state.patchSolved ? 'default' : 'pointer' }}
                    >
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r="16"
                        fill="#1e293b"
                        stroke={pendingFrom ? '#f59e0b' : '#64748b'}
                        strokeWidth={pendingFrom ? '3' : '2.5'}
                      />
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r="8"
                        fill={connColor ? CABLE_META[connColor].hex : '#020617'}
                      />
                      <text x={pos.x} y={188} textAnchor="middle" className="jack-label">
                        {id}
                      </text>
                    </g>
                  );
                })}

                {/* Drawn Curved Patch Cables */}
                {(Object.keys(state.cables) as CableColor[]).map((color, idx) => {
                  const conn = state.cables[color];
                  if (!conn) return null;
                  const p1 = INPUT_POS[conn.from];
                  const p2 = OUTPUT_POS[conn.to];
                  const meta = CABLE_META[color];
                  const midX = (p1.x + p2.x) / 2 + (idx - 1.5) * 14;
                  const midY = (p1.y + p2.y) / 2 + 28;
                  const d = `M ${p1.x} ${p1.y} Q ${midX} ${midY} ${p2.x} ${p2.y}`;
                  return (
                    <g key={color} style={{ pointerEvents: 'none' }}>
                      <path d={d} fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth="10" strokeLinecap="round" transform="translate(3,5)" />
                      <path d={d} fill="none" stroke={meta.darkHex} strokeWidth="8.5" strokeLinecap="round" />
                      <path d={d} fill="none" stroke={meta.hex} strokeWidth="5.5" strokeLinecap="round" />
                      <circle cx={p1.x} cy={p1.y} r="6.5" fill={meta.hex} stroke="#0f172a" strokeWidth="2" />
                      <circle cx={p2.x} cy={p2.y} r="6.5" fill={meta.hex} stroke="#0f172a" strokeWidth="2" />
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="patch-status-bar">
              {state.patchSolved
                ? t(
                    'VERKABELUNG KOMPLETT ✓ · TRESOR & CODESCHLOSS FREIGESCHALTET',
                    'WIRING COMPLETE ✓ · VAULT & CODE LOCK UNLOCKED'
                  )
                : pendingFrom
                  ? t(
                      `Kabel ${CABLE_META[selectedCable].label} an ${pendingFrom} – jetzt Zielbuchse (B1–B5) wählen`,
                      `${CABLE_LABEL_EN[selectedCable]} cable on ${pendingFrom} – now select target jack (B1–B5)`
                    )
                  : firstThreeOk
                    ? t(
                        '3 HAUPTLEITUNGEN AKTIV! (3x3-Raster auf Leitstand B leuchtet) – GRÜN stecken',
                        '3 MAIN LINES ACTIVE! (3×3 grid lit on Console B) – connect GREEN'
                      )
                    : t(
                        'Kabel wählen → oben (A1–A4) klicken → unten (B1–B5) klicken',
                        'Select cable → click top (A1–A4) → click bottom (B1–B5)'
                      )}
            </div>
          </div>
        )}
      </section>

      {/* =========================================================
          PANEL 5 (BOTTOM RIGHT): NOT-ENTRIEGELUNG (FINALE)
         ========================================================= */}
      <div style={{ position: 'absolute', left: 916, top: 472, width: 336, height: 216 }}>
        <EmergencyButton
          state={state}
          role="p1"
          isSolo={isSolo}
          onPress={() => dispatch({ type: 'PRESS_FINAL_BUTTON', role: 'p1', isSolo })}
        />
      </div>

      {/* =========================================================
          HIDDEN 5TH KEYCARD (CORNER PEEKS OUT UNDER STICKY NOTE!)
         ========================================================= */}
      <div className="hidden-keycard-spot" style={{ left: 132, top: 534 }}>
        <div className="punch-card card-hidden-reveal">
          <div className="tape-strip" />
          <div className="punch-holes">
            <span /><span /><span />
          </div>
          <BunkerSymbol id="bolt" size={30} color="#1e293b" />
          <div className="punch-num">83</div>
          <div className="punch-name">{t('BLITZ', 'BOLT')}</div>
        </div>
      </div>

      {/* =========================================================
          DRAGGABLE TACTILE PROPS ON LEITSTAND A
         ========================================================= */}

      {/* 1. Left Torn Half of Power Instructions */}
      <DraggableProp
        initialX={24}
        initialY={336}
        rotation={-1.8}
        scale={scale}
        zIndex={zMap.tornLeft}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('tornLeft')}
      >
        <div className="paper-torn torn-right" style={{ width: 238 }}>
          <div className="paper-stamp">{t('DIENSTANWEISUNG (1/2)', 'OPERATING MANUAL (1/2)')}</div>
          <ol className="torn-list">
            <li>{t('Hilfsstrom-Start: Alle …', 'Aux power start: All …')}</li>
            <li>{t('Ausnahme: Die Lampe des …', 'Exception: The lamp of the …')}</li>
            <li>{t('Die weiße Lampe ist EIN, …', 'The white lamp is ON …')}</li>
          </ol>
        </div>
      </DraggableProp>

      {/* 2. Symbol Legend Sticky Note (Switches I-V) */}
      <DraggableProp
        initialX={266}
        initialY={344}
        rotation={2.2}
        scale={scale}
        zIndex={zMap.symbolNote}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('symbolNote')}
      >
        <div className="paper-cream" style={{ width: 138 }}>
          <div className="note-pin" />
          <div className="note-title">{t('SCHALTER-CODE', 'SWITCH CODE')}</div>
          <div className="symbol-legend-list">
            {SWITCH_SYMBOLS.map((s) => (
              <div key={s.id} className="symbol-legend-row">
                <strong>{s.label}</strong>
                <span>=</span>
                <BunkerSymbol id={s.id} size={18} color="#1e293b" />
                <small>{lang === 'en' ? (SWITCH_SYMBOL_NAME_EN[s.id] ?? s.name) : s.name}</small>
              </div>
            ))}
          </div>
        </div>
      </DraggableProp>

      {/* 3. Karo-Notizzettel (Arrow Sequence for 3x3 Grid) */}
      <DraggableProp
        initialX={248}
        initialY={520}
        rotation={-2.5}
        scale={scale}
        zIndex={zMap.arrowNote}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('arrowNote')}
      >
        <div className="paper-grid-pad" style={{ width: 146 }}>
          <div className="pad-spiral" />
          <div className="pad-heading">{t('GRÜNE LEITUNG', 'GREEN LINE')}</div>
          <div className="pad-sub">{t('Pfad ab START (B):', 'Path from START (B):')}</div>
          <div className="arrow-sequence">
            {GRID_ARROWS.map((arr, idx) => (
              <span key={idx} className="arrow-box">
                {arr}
              </span>
            ))}
          </div>
          <div className="pad-foot">{t('Zielzahl = Buchse B?', 'Target # = Jack B?')}</div>
        </div>
      </DraggableProp>

      {/* 4. Cable Handbook Clipboard (Bottom Right upper area, draggable + zoomable) */}
      <DraggableProp
        initialX={916}
        initialY={332}
        rotation={1.4}
        scale={scale}
        zIndex={zMap.handbook}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('handbook')}
      >
        <div className="clipboard-mini" style={{ width: 332 }}>
          <div className="clip-metal" />
          <div className="clip-header">
            <span>{t('KABEL-HANDBUCH (S1)', 'CABLE MANUAL (P1)')}</span>
            <button type="button" className="zoom-mini-btn" onClick={openHandbookModal}>
              <ZoomIn size={13} /> {t('Groß', 'Zoom')}
            </button>
          </div>
          <div className="handbook-mini-grid">
            {HANDBOOK_ENTRIES.map((row) => (
              <div key={row.symbolId} className="hb-mini-row">
                <BunkerSymbol id={row.symbolId} size={19} color="#1e293b" />
                <span className="hb-morse">{row.morse}</span>
                <span className="hb-dot" style={{ background: row.cableColor }} />
                <span className="hb-conn">{row.connection}</span>
              </div>
            ))}
          </div>
        </div>
      </DraggableProp>

      {/* 5. Yellow Sticky Note covering most of Keycard 83 (corner peeks out visibly!) */}
      <DraggableProp
        initialX={36}
        initialY={512}
        rotation={-3.2}
        scale={scale}
        zIndex={zMap.stickyCover}
        resetSignal={resetSignal}
        onFocus={() => bringToFront('stickyCover')}
        title={t('Haftnotiz', 'Sticky Note')}
      >
        <div className="sticky-yellow" style={{ width: 184, minHeight: 162 }}>
          <div className="sticky-tape" />
          <div className="sticky-handwriting">
            {lang === 'en' ? (
              <>
                Maintenance Note #8:
                <br />
                Coffee machine broken again.
                <br />
                <br />
                <em>P.S.: The 5th keycard has been missing from the vault since Tuesday – misplaced somewhere on this desk…</em>
              </>
            ) : (
              <>
                Wartungsnotiz #8:
                <br />
                Kaffeemaschine wieder defekt.
                <br />
                <br />
                <em>P.S.: Im Tresor fehlt seit Dienstag die 5. Lochkarte – irgendwo hier am Tisch verlegt…</em>
              </>
            )}
          </div>
        </div>
      </DraggableProp>
    </div>
  );
};
