import React, { useState } from 'react';
import { RotateCw, Sparkles, X, ArrowRightLeft } from 'lucide-react';
import { bunkerAudio } from '../game/audio';
import { useLang } from '../i18n/lang';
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

const LAB_ITEMS_META_EN: Record<LabItemId, { title: string; subtitle: string; tag: string }> = {
  badge: {
    title: 'Lab Badge',
    subtitle: 'Dr. M. Voss · Bio-Archive',
    tag: 'BADGE',
  },
  polaroid: {
    title: 'Evidence Polaroid',
    subtitle: 'Antidote Formula #13',
    tag: 'PHOTO',
  },
  keycard: {
    title: 'Decon Keycard',
    subtitle: 'Filter Terminal Access (A)',
    tag: 'CHIP',
  },
  dossier: {
    title: '"PROJECT HELIX" File',
    subtitle: 'Top Secret · Formula',
    tag: 'FILE',
  },
};

export const ItemInspectorModal: React.FC<ItemInspectorModalProps> = ({
  itemId,
  role,
  hasUvLamp,
  uvOn,
  onToggleUv,
  onSendThroughAirlock,
  onClose,
}) => {
  const { lang, t } = useLang();
  const [flipped, setFlipped] = useState(false);
  const [cursor, setCursor] = useState({ x: 220, y: 140 });
  const meta = lang === 'en' ? LAB_ITEMS_META_EN[itemId] : LAB_ITEMS_META[itemId];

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
          <div className="insp-badge-bar">{t('LABOR 13 · SICHERHEITSAUSWEIS', 'LAB 13 · SECURITY BADGE')}</div>
          <div className="insp-badge-grid">
            <div className="insp-photo-box">
              <Lab13Symbol id="dna" size={48} color="#0e7490" />
              <span>{t('ID-FOTO', 'ID PHOTO')}</span>
            </div>
            <div className="insp-badge-info">
              <strong>Dr. M. Voss</strong>
              <span>{t('ABTEILUNG: BIO-ARCHIV', 'DEPARTMENT: BIO-ARCHIVE')}</span>
              <span>{t('AUSWEIS-NR.: 409', 'BADGE NO.: 409')}</span>
              <span className="insp-stamp-ok">{t('FREIGABE STUFE 3', 'CLEARANCE LEVEL 3')}</span>
            </div>
          </div>
          <div className="insp-barcode">|| | ||| || ||| | || ||| ||</div>
        </div>
      ) : (
        <div className="insp-card-face insp-badge-back">
          <div className="insp-magstripe" />
          <div className="insp-back-note">
            <strong>{t('RÜCKSEITE · SCHICHT B', 'BACK · SHIFT B')}</strong>
            <p>
              {t(
                'Der Tür-PIN für Kammer A ist NICHT die Ausweis-Nummer 409!',
                'The door PIN for Chamber A is NOT Badge Number 409!'
              )}
              <br />
              <br />
              <em>
                {t(
                  'Sicherheitsprotokoll: Vorder- und Rückseite dieses Ausweises unter UV-Licht prüfen!',
                  'Security protocol: Inspect both the front and back of this badge under UV light!'
                )}
              </em>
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
            <div className="polaroid-blur-tag">{t('SKALA VERBLASST (10–90 ml)', 'SCALE FADED (10–90 ml)')}</div>
          </div>
          <div className="polaroid-caption">
            {t('Antidot #13 – Laboraufnahme (UV-Tinte?)', 'Antidote #13 – Lab Photo (UV Ink?)')}
          </div>
        </div>
      ) : (
        <div className="insp-card-face insp-polaroid-back">
          <strong>{t('NOTIZ AUF FOTO-RÜCKSEITE:', 'NOTE ON PHOTO BACK:')}</strong>
          {lang === 'en' ? (
            <p>
              "I wrote the exact ml amounts directly onto the front in UV ink.
              <br />
              <br />
              Important: The <strong>target temperature (°C)</strong> is also written invisibly here on the back – it
              must be set in Chamber B before Chamber A synthesizes!"
            </p>
          ) : (
            <p>
              „Die genauen ml-Werte habe ich mit UV-Tinte direkt auf die Vorderseite geschrieben.
              <br />
              <br />
              Wichtig: Auch die <strong>Ziel-Temperatur (°C)</strong> steht unsichtbar hier auf der Rückseite – muss auf Kammer B eingestellt sein, bevor Kammer A synthetisiert!“
            </p>
          )}
        </div>
      );
    }

    if (itemId === 'keycard') {
      return !flipped ? (
        <div className="insp-card-face insp-keycard-front">
          <div className="kc-chip" />
          <div className="kc-title">{t('DEKON-CHIPKARTE', 'DECON KEYCARD')}</div>
          <div className="kc-sub">{t('FILTER-TERMINAL · KAMMER A', 'FILTER TERMINAL · CHAMBER A')}</div>
          {lang === 'en' ? (
            <p className="kc-hint">
              Send through the material airlock to <strong>Chamber A</strong> and insert it into the card reader there!
            </p>
          ) : (
            <p className="kc-hint">
              Durch die Material-Schleuse an <strong>Kammer A</strong> senden und dort in den Kartenleser stecken!
            </p>
          )}
        </div>
      ) : (
        <div className="insp-card-face insp-keycard-back">
          <strong>{t('WARTUNGSHINWEIS (RÜCKSEITE):', 'MAINTENANCE NOTE (BACK):')}</strong>
          <p>
            {t(
              'Nach dem Einstecken auf Kammer A verlangt das Filter-Terminal eine 4-Symbol-Sequenz.',
              'After inserting in Chamber A, the filter terminal requires a 4-symbol sequence.'
            )}
            <br />
            <br />
            <em>
              {t(
                'Tipp: Die 4 Symbole stehen mit Fluoreszenz-Tinte auf der dunklen UV-Wandtafel in Kammer B!',
                'Tip: The 4 symbols are written in fluorescent ink on the dark UV wall board in Chamber B!'
              )}
            </em>
          </p>
        </div>
      );
    }

    // dossier
    return !flipped ? (
      <div className="insp-card-face insp-dossier-front">
        <div className="dossier-top-stamp">{t('STRENG GEHEIM · PROJEKT HELIX', 'TOP SECRET · PROJECT HELIX')}</div>
        <div className="dossier-symbol-table">
          <div className="ds-row"><Lab13Symbol id="drop" size={24} color="#0f172a" /><span>{t('Tropfen', 'Drop')}</span><strong>= S</strong></div>
          <div className="ds-row"><Lab13Symbol id="leaf" size={24} color="#0f172a" /><span>{t('Blatt', 'Leaf')}</span><strong>= E</strong></div>
          <div className="ds-row"><Lab13Symbol id="flame" size={24} color="#0f172a" /><span>{t('Flamme', 'Flame')}</span><strong>= R</strong></div>
          <div className="ds-row"><Lab13Symbol id="crystal" size={24} color="#0f172a" /><span>{t('Kristall', 'Crystal')}</span><strong>= U</strong></div>
          <div className="ds-row"><Lab13Symbol id="capsule" size={24} color="#0f172a" /><span>{t('Kapsel', 'Capsule')}</span><strong>= M</strong></div>
        </div>
        <div className="dossier-foot-hint">
          {t('Vorderseite: Symbol-Buchstaben (UV-Eintrag unten prüfen?)', 'Front: Symbol letters (check for UV entry below?)')}
        </div>
      </div>
    ) : (
      <div className="insp-card-face insp-dossier-back">
        <div className="dossier-top-stamp">{t('FORMEL-REIHENFOLGE (TEIL 1)', 'FORMULA SEQUENCE (PART 1)')}</div>
        {lang === 'en' ? (
          <ul className="dossier-rules-list">
            <li><strong>Rule 1:</strong> The <strong>Drop</strong> begins the codeword (Position 1).</li>
            <li><strong>Rule 2:</strong> The <strong>Capsule</strong> completes the formula (Position 5).</li>
          </ul>
        ) : (
          <ul className="dossier-rules-list">
            <li><strong>Regel 1:</strong> Der <strong>Tropfen</strong> eröffnet das Codewort (Position 1).</li>
            <li><strong>Regel 2:</strong> Die <strong>Kapsel</strong> schließt die Formel ab (Position 5).</li>
          </ul>
        )}
        <p className="dossier-back-ps">
          <em>
            {t(
              'Hinweis: Regel 3 steht mit UV-Tinte auf der Vorderseite dieser Akte. Regeln 4 & 5 liegen in Kammer B!',
              'Note: Rule 3 is written in UV ink on the front of this file. Rules 4 & 5 are in Chamber B!'
            )}
          </em>
        </p>
      </div>
    );
  };

  const renderUvHiddenLayer = () => {
    if (itemId === 'badge') {
      return !flipped ? (
        <div className="uv-ink-content">
          <div className="uv-tag">{t('UV-FLUORESZENZ · VORDERSEITE', 'UV FLUORESCENCE · FRONT')}</div>
          <div className="uv-big-code">{t('STELLE 1 & 2: (4+3) & (9−6)', 'DIGITS 1 & 2: (4+3) & (9−6)')}</div>
          <div className="uv-sub-note">
            {t('Bezieht sich auf Ausweis-Nr. 409 · Rückseite prüfen!', 'Refers to Badge No. 409 · Check the back!')}
          </div>
        </div>
      ) : (
        <div className="uv-ink-content">
          <div className="uv-tag">{t('UV-FLUORESZENZ · RÜCKSEITE', 'UV FLUORESCENCE · BACK')}</div>
          <div className="uv-big-code">{t('STELLE 3 & 4: 3. & 1. Ziffer der ID', 'DIGITS 3 & 4: 3rd & 1st digit of ID')}</div>
          <div className="uv-sub-note">
            {t('Ausweis-Nummer auf der Vorderseite ablesen!', 'Read the badge number on the front!')}
          </div>
        </div>
      );
    }

    if (itemId === 'polaroid') {
      return !flipped ? (
        <div className="uv-ink-content">
          <div className="uv-tag">{t('UV-REZEPTUR · FÜLLSTÄNDE', 'UV FORMULA · LEVELS')}</div>
          <div className="uv-values-row">
            <span>I (CYAN): <strong>40 ml</strong></span>
            <span>II (MAGENTA): <strong>I + 30 ml</strong></span>
            <span>III (AMBER): <strong>II − 50 ml</strong></span>
          </div>
          <div className="uv-sub-note">
            {t('(Foto umdrehen für UV-Temperatur!)', '(Flip photo for UV temperature!)')}
          </div>
        </div>
      ) : (
        <div className="uv-ink-content">
          <div className="uv-tag">{t('UV-REZEPTUR · RÜCKSEITE', 'UV FORMULA · BACK')}</div>
          <div className="uv-big-code">TEMP = (I + III) in °C</div>
          <div className="uv-sub-note">
            {t('Auf Kammer B einstellen → Kammer A synthetisiert!', 'Set in Chamber B → Chamber A synthesizes!')}
          </div>
        </div>
      );
    }

    if (itemId === 'keycard') {
      return (
        <div className="uv-ink-content">
          <div className="uv-tag">{t('UV-PRÜFSTEMPEL', 'UV VERIFICATION STAMP')}</div>
          <div className="uv-big-code">{t('CHIP GÜLTIG ✓', 'CHIP VALID ✓')}</div>
          <div className="uv-sub-note">
            {t(
              'An Kammer A senden & UV-Wandtafel links in Kammer B ableuchten!',
              'Send to Chamber A & scan the UV wall board on the left in Chamber B!'
            )}
          </div>
        </div>
      );
    }

    // dossier
    return !flipped ? (
      <div className="uv-ink-content">
        <div className="uv-tag">{t('UV-EINTRAG · REGEL 3', 'UV ENTRY · RULE 3')}</div>
        <div className="uv-big-code">{t('REGEL 3: FLAMME = MITTE (POS. 3)', 'RULE 3: FLAME = CENTER (POS. 3)')}</div>
        <div className="uv-sub-note">
          {t(
            'Regeln 4 & 5 unter Checkliste auf Kammer B ableuchten!',
            'Scan Rules 4 & 5 under the checklist in Chamber B!'
          )}
        </div>
      </div>
    ) : (
      <div className="uv-ink-content">
        <div className="uv-tag">{t('UV-PRÜFUNG · RÜCKSEITE', 'UV SCAN · BACK')}</div>
        <div className="uv-sub-note">
          {t(
            'Keine weitere UV-Tinte auf der Rückseite – schau auf die Vorderseite!',
            'No more UV ink on the back – check the front!'
          )}
        </div>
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
              {meta.title} ({flipped ? t('RÜCKSEITE', 'BACK') : t('VORDERSEITE', 'FRONT')})
            </h2>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label={t('Schließen', 'Close')}>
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
                ? t(
                    '🔦 UV-LAMPE AKTIV: Bewege die Maus langsam über Vorder- & Rückseite des Objekts!',
                    '🔦 UV LAMP ACTIVE: Slowly move your mouse across both the front & back of the object!'
                  )
                : t(
                    'Tipp: Schalte die UV-Lampe ein, um nach unsichtbarer Fluoreszenz-Tinte zu suchen.',
                    'Tip: Turn on the UV lamp to search for invisible fluorescent ink.'
                  )
              : t(
                  'Kammer A besitzt keine UV-Lampe – schicke verdächtige Objekte durch die Schleuse an Kammer B!',
                  'Chamber A has no UV lamp – send suspicious objects through the airlock to Chamber B!'
                )}
          </div>

          <div className="inspector-actions">
            <button type="button" className="industrial-btn slate-btn" onClick={handleFlip}>
              <RotateCw size={15} />
              <span>
                {t('UMDREHEN', 'FLIP')} ({flipped ? t('VORDERSEITE', 'FRONT') : t('RÜCKSEITE', 'BACK')})
              </span>
            </button>

            {hasUvLamp && onToggleUv && (
              <button
                type="button"
                className={`industrial-btn uv-toggle-btn ${uvOn ? 'is-on' : ''}`}
                onClick={onToggleUv}
              >
                <Sparkles size={15} />
                <span>
                  {t('UV-LAMPE', 'UV LAMP')}: {uvOn ? t('AN', 'ON') : t('AUS', 'OFF')}
                </span>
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
                <span>
                  {t(
                    `AN KAMMER ${role === 'p1' ? 'B' : 'A'} SENDEN`,
                    `SEND TO CHAMBER ${role === 'p1' ? 'B' : 'A'}`
                  )}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
