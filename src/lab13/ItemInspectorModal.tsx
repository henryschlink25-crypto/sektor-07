import React, { useState } from 'react';
import { RotateCw, Sparkles, X, ArrowRightLeft } from 'lucide-react';
import { bunkerAudio } from '../game/audio';
import { LAB_ITEMS_META } from './constants';
import { Lab13Symbol } from './Lab13Symbols';
import { LabItemId, PlayerRole } from './types';

interface ItemInspectorModalProps {
  itemId: LabItemId;
  role: PlayerRole;
  hasUvLamp: boolean;
  uvOn: boolean;
  onToggleUv?: () => void;
  onSendThroughAirlock?: () => void;
  onClose: () => void;
}

export const ItemInspectorModal: React.FC<ItemInspectorModalProps> = ({
  itemId,
  role,
  hasUvLamp,
  uvOn,
  onToggleUv,
  onSendThroughAirlock,
  onClose,
}) => {
  const [flipped, setFlipped] = useState(false);
  const [cursor, setCursor] = useState({ x: 220, y: 140 });
  const meta = LAB_ITEMS_META[itemId];

  const handleFlip = () => {
    bunkerAudio.playPaper();
    setFlipped((f) => !f);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCursor({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const renderNormalFace = () => {
    if (itemId === 'badge') {
      return !flipped ? (
        <div className="insp-card-face insp-badge-front">
          <div className="insp-badge-bar">LABOR 13 · SICHERHEITSAUSWEIS</div>
          <div className="insp-badge-grid">
            <div className="insp-photo-box">
              <Lab13Symbol id="dna" size={48} color="#0e7490" />
              <span>ID-FOTO</span>
            </div>
            <div className="insp-badge-info">
              <strong>Dr. M. Voss</strong>
              <span>ABTEILUNG: BIO-ARCHIV</span>
              <span>AUSWEIS-NR.: 409</span>
              <span className="insp-stamp-ok">FREIGABE STUFE 3</span>
            </div>
          </div>
          <div className="insp-barcode">|| | ||| || ||| | || ||| ||</div>
        </div>
      ) : (
        <div className="insp-card-face insp-badge-back">
          <div className="insp-magstripe" />
          <div className="insp-back-note">
            <strong>RÜCKSEITE · SCHICHT B</strong>
            <p>
              Der Tür-PIN für Kammer A ist NICHT die Ausweis-Nummer 409!
              <br />
              <br />
              <em>Sicherheitsprotokoll: Vorder- und Rückseite dieses Ausweises unter UV-Licht prüfen!</em>
            </p>
          </div>
        </div>
      );
    }

    if (itemId === 'polaroid') {
      return !flipped ? (
        <div className="insp-card-face insp-polaroid-front">
          <div className="polaroid-photo-frame">
            <div className="polaroid-tubes">
              <div className="p-tube">
                <div className="p-tube-glass"><div className="p-fill cyan" style={{ height: '42%' }} /></div>
                <span>I · CYAN</span>
              </div>
              <div className="p-tube">
                <div className="p-tube-glass"><div className="p-fill magenta" style={{ height: '65%' }} /></div>
                <span>II · MAGENTA</span>
              </div>
              <div className="p-tube">
                <div className="p-tube-glass"><div className="p-fill amber" style={{ height: '28%' }} /></div>
                <span>III · AMBER</span>
              </div>
            </div>
            <div className="polaroid-blur-tag">SKALA VERBLASST (10–90 ml)</div>
          </div>
          <div className="polaroid-caption">Antidot #13 – Laboraufnahme (UV-Tinte?)</div>
        </div>
      ) : (
        <div className="insp-card-face insp-polaroid-back">
          <strong>NOTIZ AUF FOTO-RÜCKSEITE:</strong>
          <p>
            „Die genauen ml-Werte habe ich mit UV-Tinte direkt auf die Vorderseite geschrieben.
            <br />
            <br />
            Wichtig: Auch die <strong>Ziel-Temperatur (°C)</strong> steht unsichtbar hier auf der Rückseite – muss auf Kammer B eingestellt sein, bevor Kammer A synthetisiert!“
          </p>
        </div>
      );
    }

    if (itemId === 'keycard') {
      return !flipped ? (
        <div className="insp-card-face insp-keycard-front">
          <div className="kc-chip" />
          <div className="kc-title">DEKON-CHIPKARTE</div>
          <div className="kc-sub">FILTER-TERMINAL · KAMMER A</div>
          <p className="kc-hint">
            Durch die Material-Schleuse an <strong>Kammer A</strong> senden und dort in den Kartenleser stecken!
          </p>
        </div>
      ) : (
        <div className="insp-card-face insp-keycard-back">
          <strong>WARTUNGSHINWEIS (RÜCKSEITE):</strong>
          <p>
            Nach dem Einstecken auf Kammer A verlangt das Filter-Terminal eine 4-Symbol-Sequenz.
            <br />
            <br />
            <em>Tipp: Die 4 Symbole stehen mit Fluoreszenz-Tinte auf der dunklen UV-Wandtafel in Kammer B!</em>
          </p>
        </div>
      );
    }

    // dossier
    return !flipped ? (
      <div className="insp-card-face insp-dossier-front">
        <div className="dossier-top-stamp">STRENG GEHEIM · PROJEKT HELIX</div>
        <div className="dossier-symbol-table">
          <div className="ds-row"><Lab13Symbol id="drop" size={24} color="#0f172a" /><span>Tropfen</span><strong>= S</strong></div>
          <div className="ds-row"><Lab13Symbol id="leaf" size={24} color="#0f172a" /><span>Blatt</span><strong>= E</strong></div>
          <div className="ds-row"><Lab13Symbol id="flame" size={24} color="#0f172a" /><span>Flamme</span><strong>= R</strong></div>
          <div className="ds-row"><Lab13Symbol id="crystal" size={24} color="#0f172a" /><span>Kristall</span><strong>= U</strong></div>
          <div className="ds-row"><Lab13Symbol id="capsule" size={24} color="#0f172a" /><span>Kapsel</span><strong>= M</strong></div>
        </div>
        <div className="dossier-foot-hint">Vorderseite: Symbol-Buchstaben (UV-Eintrag unten prüfen?)</div>
      </div>
    ) : (
      <div className="insp-card-face insp-dossier-back">
        <div className="dossier-top-stamp">FORMEL-REIHENFOLGE (TEIL 1)</div>
        <ul className="dossier-rules-list">
          <li><strong>Regel 1:</strong> Der <strong>Tropfen</strong> eröffnet das Codewort (Position 1).</li>
          <li><strong>Regel 2:</strong> Die <strong>Kapsel</strong> schließt die Formel ab (Position 5).</li>
        </ul>
        <p className="dossier-back-ps">
          <em>Hinweis: Regel 3 steht mit UV-Tinte auf der Vorderseite dieser Akte. Regeln 4 &amp; 5 liegen in Kammer B!</em>
        </p>
      </div>
    );
  };

  const renderUvHiddenLayer = () => {
    if (itemId === 'badge') {
      return !flipped ? (
        <div className="uv-ink-content">
          <div className="uv-tag">UV-FLUORESZENZ · VORDERSEITE</div>
          <div className="uv-big-code">STELLE 1 &amp; 2: (4+3) &amp; (9−6)</div>
          <div className="uv-sub-note">Bezieht sich auf Ausweis-Nr. 409 · Rückseite prüfen!</div>
        </div>
      ) : (
        <div className="uv-ink-content">
          <div className="uv-tag">UV-FLUORESZENZ · RÜCKSEITE</div>
          <div className="uv-big-code">STELLE 3 &amp; 4: 3. &amp; 1. Ziffer der ID</div>
          <div className="uv-sub-note">Ausweis-Nummer auf der Vorderseite ablesen!</div>
        </div>
      );
    }

    if (itemId === 'polaroid') {
      return !flipped ? (
        <div className="uv-ink-content">
          <div className="uv-tag">UV-REZEPTUR · FÜLLSTÄNDE</div>
          <div className="uv-values-row">
            <span>I (CYAN): <strong>40 ml</strong></span>
            <span>II (MAGENTA): <strong>I + 30 ml</strong></span>
            <span>III (AMBER): <strong>II − 50 ml</strong></span>
          </div>
          <div className="uv-sub-note">(Foto umdrehen für UV-Temperatur!)</div>
        </div>
      ) : (
        <div className="uv-ink-content">
          <div className="uv-tag">UV-REZEPTUR · RÜCKSEITE</div>
          <div className="uv-big-code">TEMP = (I + III) in °C</div>
          <div className="uv-sub-note">Auf Kammer B einstellen → Kammer A synthetisiert!</div>
        </div>
      );
    }

    if (itemId === 'keycard') {
      return (
        <div className="uv-ink-content">
          <div className="uv-tag">UV-PRÜFSTEMPEL</div>
          <div className="uv-big-code">CHIP GÜLTIG ✓</div>
          <div className="uv-sub-note">An Kammer A senden &amp; UV-Wandtafel rechts oben ableuchten!</div>
        </div>
      );
    }

    // dossier
    return !flipped ? (
      <div className="uv-ink-content">
        <div className="uv-tag">UV-EINTRAG · REGEL 3</div>
        <div className="uv-big-code">REGEL 3: FLAMME = MITTE (POS. 3)</div>
        <div className="uv-sub-note">Regeln 4 &amp; 5 unter Checkliste auf Kammer B ableuchten!</div>
      </div>
    ) : (
      <div className="uv-ink-content">
        <div className="uv-tag">UV-PRÜFUNG · RÜCKSEITE</div>
        <div className="uv-sub-note">Keine weitere UV-Tinte auf der Rückseite – schau auf die Vorderseite!</div>
      </div>
    );
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel inspector-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <span className="insp-tag-pill">{meta.tag}</span>
            <h2>
              {meta.title} ({flipped ? 'RÜCKSEITE' : 'VORDERSEITE'})
            </h2>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Schließen">
            <X size={20} />
          </button>
        </div>

        <div className="inspector-body">
          {/* Interactive Inspection Surface with Moving UV Spotlight */}
          <div
            className={`inspector-stage ${hasUvLamp && uvOn ? 'uv-beam-active' : ''}`}
            onPointerMove={handlePointerMove}
          >
            {renderNormalFace()}

            {/* Real Moving UV Flashlight Beam Layer (ONLY when Kammer B UV Lamp is ON!) */}
            {hasUvLamp && uvOn && (
              <>
                <div
                  className="uv-reveal-layer"
                  style={{
                    clipPath: `circle(96px at ${cursor.x}px ${cursor.y}px)`,
                  }}
                >
                  {renderUvHiddenLayer()}
                </div>
                <div
                  className="uv-beam-halo"
                  style={{
                    left: `${cursor.x}px`,
                    top: `${cursor.y}px`,
                  }}
                />
              </>
            )}
          </div>

          <div className="inspector-hint-bar">
            {hasUvLamp
              ? uvOn
                ? '🔦 UV-LAMPE AKTIV: Bewege die Maus langsam über Vorder- & Rückseite des Objekts!'
                : 'Tipp: Schalte die UV-Lampe ein, um nach unsichtbarer Fluoreszenz-Tinte zu suchen.'
              : 'Kammer A besitzt keine UV-Lampe – schicke verdächtige Objekte durch die Schleuse an Kammer B!'}
          </div>

          <div className="inspector-actions">
            <button type="button" className="industrial-btn slate-btn" onClick={handleFlip}>
              <RotateCw size={15} />
              <span>UMDREHEN ({flipped ? 'VORDERSEITE' : 'RÜCKSEITE'})</span>
            </button>

            {hasUvLamp && onToggleUv && (
              <button
                type="button"
                className={`industrial-btn uv-toggle-btn ${uvOn ? 'is-on' : ''}`}
                onClick={onToggleUv}
              >
                <Sparkles size={15} />
                <span>UV-LAMPE: {uvOn ? 'AN' : 'AUS'}</span>
              </button>
            )}

            {onSendThroughAirlock && (
              <button
                type="button"
                className="industrial-btn cyan-btn"
                onClick={() => {
                  onSendThroughAirlock();
                  onClose();
                }}
              >
                <ArrowRightLeft size={15} />
                <span>AN KAMMER {role === 'p1' ? 'B' : 'A'} SENDEN</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
