import React, { useState } from 'react';
import { Check, CheckCircle2, Home, RotateCcw, Share2 } from 'lucide-react';
import { useLang } from '../i18n/lang';
import { ScenarioId } from './Lobby';

interface VictoryOverlayProps {
  scenario: ScenarioId;
  startedAt: number;
  escapedAt: number | null;
  hintsUsed: number;
  onReset: () => void;
  onBackToLobby: () => void;
}

function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export const VictoryOverlay: React.FC<VictoryOverlayProps> = ({
  scenario,
  startedAt,
  escapedAt,
  hintsUsed,
  onReset,
  onBackToLobby,
}) => {
  const { lang, t } = useLang();
  const [shared, setShared] = useState(false);
  const elapsed = (escapedAt ?? Date.now()) - startedAt;
  const durationText = formatDuration(elapsed);

  const copy =
    scenario === 'express'
      ? {
          tag: t('NOTBREMSE GEZOGEN · ZUG GESTOPPT', 'EMERGENCY BRAKE PULLED · TRAIN STOPPED'),
          title: t('EXPRESS 1928 GESTOPPT!', 'EXPRESS 1928 STOPPED!'),
          sub: t(
            'Starkes 50/50-Teamwork! Waggon-Rangieren, Doppel-Dampfkessel, Abteil-Tausch, Stempeluhr, Live-Telegraph und Notbrems-Safe meisterhaft gelöst.',
            'Brilliant 50/50 teamwork! Split car shunting, dual steam boiler, shared-corridor swap, brass clock, live telegraph, and emergency brake mastered.'
          ),
          code: '332812',
          roomName: 'EXPRESS 1928',
        }
      : scenario === 'sternwarte'
        ? {
            tag: t('KUPPEL GEÖFFNET · STERNE FREI', 'DOME UNSEALED · STARS CLEAR'),
            title: t('STERNWARTE X ENTRÄTSELT!', 'OBSERVATORY X SOLVED!'),
            sub: t(
              'Herausragend! Live-Laser-Spiegel, RGB-Prismen, Sternbild-Netz, 4-Planeten-Orrery, Foucault-Pendel und Dual-Kuppel-Ausrichtung perfekt gelöst.',
              'Outstanding! Live laser-mirror labyrinth, RGB prisms, shared star canvas, 4-planet orrery, Foucault pendulum, and dual dome alignment conquered.'
            ),
            code: '135°/45°',
            roomName: t('STERNWARTE X', 'OBSERVATORY X'),
          }
        : scenario === 'orbital'
          ? {
              tag: t('KAPSEL ABGEKOPPELT · SICHERER ORBIT', 'ESCAPE POD LAUNCHED · SAFE ORBIT'),
              title: t('ORBITAL-4 EVAKUIERT!', 'ORBITAL-4 EVACUATED!'),
              sub: t(
                'Perfekte Zwei-Hände-Mission! Live-Sinuswelle, 2-Achsen-Andocken, Deck-Strom-Routing, Druckkaskade, Binär-Handshake und Kapsel-Start gemeistert.',
                'Flawless two-hands mission! Live sine-wave sync, split-axis docking, cross-bulkhead power routing, pressure cascade, binary handshake, and pod launch mastered.'
              ),
              code: 'ORB·ION',
              roomName: 'ORBITAL-4',
            }
          : scenario === 'abyss'
            ? {
                tag: t('BALLAST AUSGEBLASEN · OBERFLÄCHE ERREICHT', 'BALLAST BLOWN · SURFACE REACHED'),
                title: t('ABYSS-9 GERETTET!', 'ABYSS-9 RESCUED!'),
                sub: t(
                  'Grandiose Teamarbeit! Alle 8 Experten-Systeme – von geteilten Druckventilen und Reaktor-Gattern über Morse-Hydrophon und Cardan bis zum 5×5-Sonar – souverän geknackt.',
                  'Incredible teamwork! All 8 expert systems — split valves, logic gates, Morse hydrophone, Cardan grille, Pigpen cipher, and 5×5 sonar — conquered.'
                ),
                code: '724236',
                roomName: 'ABYSS-9',
              }
            : scenario === 'nocturne'
              ? {
                  tag: t('ALLE 4 SIEGEL GEBROCHEN · HAUPTTÜR GEÖFFNET', 'ALL 4 SEALS BROKEN · MAIN DOOR OPEN'),
                  title: t('VILLA NOCTURNE BEZWUNGEN!', 'VILLA NOCTURNE CONQUERED!'),
                  sub: t(
                    'Meisterleistung! Ganz ohne Hilfstexte habt ihr Eleanors Brief, das Glyphen-Logikgitter, das 3×3-Overlay und die A–Z-Caesar-Chiffre geknackt.',
                    "Masterful! With zero hand-holding you solved Eleanor's letter, the glyph logic grid, the 3×3 XNOR overlay, and the A–Z Caesar cipher."
                  ),
                  code: 'SCHWUR',
                  roomName: 'VILLA NOCTURNE',
                }
              : scenario === 'lab13'
                ? {
                    tag: t('DEKONTAMINATION ABGESCHLOSSEN · SCHLEUSE OFFEN', 'DECONTAMINATION COMPLETE · AIRLOCK OPEN'),
                    title: t('LABOR 13 ÜBERLEBT!', 'LAB 13 SURVIVED!'),
                    sub: t(
                      'Mit Material-Schleuse, UV-Lampe, 3D-Inspektion und kühlem Kopf habt ihr das Antidot synthetisiert und die Quarantäne beendet.',
                      'With the item airlock, UV lamp, 3D card inspection, and cool heads you synthesized the antidote and ended quarantine.'
                    ),
                    code: 'SERUM',
                    roomName: t('LABOR 13', 'LAB 13'),
                  }
                : scenario === 'chronos'
                  ? {
                      tag: t('UHRWERK ENTSICHERT · TRESOR GEÖFFNET', 'CLOCKWORK UNLOCKED · VAULT OPEN'),
                      title: t('ATELIER CHRONOS GEKNACKT!', 'ATELIER CHRONOS CRACKED!'),
                      sub: t(
                        'Mit starkem Teamwork habt ihr Postkarte, Spielkarten, Astro-Uhr, 4×4-Labyrinth und den Uhrwerk-Tresor gemeinsam gemeistert.',
                        'Great teamwork! You mastered the torn postcard, playing cards, astro clock, 4×4 labyrinth, and clockwork vault together.'
                      ),
                      code: 'GLOCKE',
                      roomName: 'ATELIER CHRONOS',
                    }
                  : {
                      tag: t('LOCKDOWN AUFGEHOBEN · PANZERSCHOTT GEÖFFNET', 'LOCKDOWN LIFTED · BLAST DOOR OPEN'),
                      title: t('AUSBRUCH AUS SEKTOR 07 GELUNGEN!', 'ESCAPED FROM SECTOR 07!'),
                      sub: t(
                        'Mit starker Kommunikation habt ihr Notstrom, Kurzwellen-Funk, Patchfeld und Codeschloss gemeinsam gemeistert.',
                        'With sharp communication you mastered aux power, shortwave radio, patchbay, and the code lock together.'
                      ),
                      code: 'ANKER',
                      roomName: t('SEKTOR 07', 'SECTOR 07'),
                    };

  const handleShare = () => {
    const baseUrl = `${window.location.origin}${window.location.pathname}?lang=${lang}`;
    const text =
      lang === 'en'
        ? `🔐 ${copy.roomName} ESCAPED!\n⏱ Time: ${durationText} | 💡 Hints: ${hintsUsed}\nCan your duo beat our time? Play free in your browser 👉 ${baseUrl}`
        : `🔐 ${copy.roomName} GEKNACKT!\n⏱ Zeit: ${durationText} | 💡 Hinweise: ${hintsUsed}\nSchafft euer Duo das schneller? Kostenlos im Browser spielen 👉 ${baseUrl}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setShared(true);
    window.setTimeout(() => setShared(false), 2400);
  };

  return (
    <div className="modal-backdrop victory-backdrop">
      <div className="victory-card">
        <div className="panel-screw tl" />
        <div className="panel-screw tr" />
        <div className="panel-screw bl" />
        <div className="panel-screw br" />

        <div className="victory-icon">
          <CheckCircle2 size={54} color="#4ade80" />
        </div>
        <div className="victory-tag">{copy.tag}</div>
        <h2>{copy.title}</h2>
        <p className="victory-sub">{copy.sub}</p>

        <div className="victory-stats">
          <div className="stat-box">
            <span>{t('GESAMTZEIT', 'TOTAL TIME')}</span>
            <strong>{durationText}</strong>
          </div>
          <div className="stat-box">
            <span>{t('GENUTZTE HINWEISE', 'HINTS USED')}</span>
            <strong>{hintsUsed}</strong>
          </div>
          <div className="stat-box">
            <span>{t('CODEWORT', 'FINAL CODE')}</span>
            <strong>{copy.code}</strong>
          </div>
        </div>

        <div className="victory-actions">
          <button type="button" className="industrial-btn amber-btn" onClick={handleShare}>
            {shared ? <Check size={16} /> : <Share2 size={16} />}
            <span>{shared ? t('KOPIERT!', 'COPIED!') : t('ERGEBNIS TEILEN', 'SHARE RESULT')}</span>
          </button>
          <button type="button" className="industrial-btn green-btn" onClick={onReset}>
            <RotateCcw size={16} /> {t('NOCHMAL SPIELEN', 'PLAY AGAIN')}
          </button>
          <button type="button" className="industrial-btn slate-btn" onClick={onBackToLobby}>
            <Home size={16} /> {t('ANDEREN RAUM WÄHLEN', 'CHOOSE ANOTHER ROOM')}
          </button>
        </div>
      </div>
    </div>
  );
};
