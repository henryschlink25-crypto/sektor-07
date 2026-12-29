import React from 'react';
import { CheckCircle2, RotateCcw, Home } from 'lucide-react';
import { CHAPTER_CONFIGS } from '../chapters/chapterEngine';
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
  const elapsed = (escapedAt ?? Date.now()) - startedAt;

  const copy =
    scenario === 'express' || scenario === 'sternwarte' || scenario === 'orbital'
      ? {
          tag: CHAPTER_CONFIGS[scenario].sys8.victoryTag,
          title: CHAPTER_CONFIGS[scenario].sys8.victoryTitle,
          sub: CHAPTER_CONFIGS[scenario].sys8.victorySub,
          code: CHAPTER_CONFIGS[scenario].sys8.targetMetaCode,
        }
      : scenario === 'abyss'
      ? {
          tag: 'BALLAST AUSGEBLASEN · OBERFLÄCHE ERREICHT',
          title: 'ABYSS-9 GERETTET!',
          sub: 'Grandiose Teamarbeit! Alle 8 Experten-Systeme – von Druck-Gleichungen über Logik-Gatter, Morse-Hydrophon, Cardan-Gitter und Pigpen bis zum 5×5-Sonar – souverän geknackt.',
          code: '724236',
        }
      : scenario === 'nocturne'
      ? {
          tag: 'ALLE 4 SIEGEL GEBROCHEN · HAUPTTÜR GEÖFFNET',
          title: 'VILLA NOCTURNE BEZWUNGEN!',
          sub: 'Meisterleistung! Ganz ohne Hilfstexte habt ihr Eleanors Brief, das Glyphen-Logikgitter, das 3×3-Overlay und die A–Z-Caesar-Chiffre geknackt.',
          code: 'SCHWUR',
        }
      : scenario === 'lab13'
        ? {
            tag: 'DEKONTAMINATION ABGESCHLOSSEN · SCHLEUSE OFFEN',
            title: 'LABOR 13 ÜBERLEBT!',
            sub: 'Mit Material-Schleuse, UV-Lampe, 3D-Inspektion und kühlem Kopf habt ihr das Antidot synthetisiert und die Quarantäne beendet.',
            code: 'SERUM',
          }
        : scenario === 'chronos'
          ? {
              tag: 'UHRWERK ENTSICHERT · TRESOR GEÖFFNET',
              title: 'ATELIER CHRONOS GEKNACKT!',
              sub: 'Mit starkem Teamwork habt ihr Postkarte, Spielkarten, Astro-Uhr, 4×4-Labyrinth und den Uhrwerk-Tresor gemeinsam gemeistert.',
              code: 'GLOCKE',
            }
          : {
              tag: 'LOCKDOWN AUFGEHOBEN · PANZERSCHOTT GEÖFFNET',
              title: 'AUSBRUCH AUS SEKTOR 07 GELUNGEN!',
              sub: 'Mit starker Kommunikation habt ihr Notstrom, Kurzwellen-Funk, Patchfeld und Codeschloss gemeinsam gemeistert.',
              code: 'ANKER',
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
            <span>GESAMTZEIT</span>
            <strong>{formatDuration(elapsed)}</strong>
          </div>
          <div className="stat-box">
            <span>GENUTZTE HINWEISE</span>
            <strong>{hintsUsed}</strong>
          </div>
          <div className="stat-box">
            <span>CODEWORT</span>
            <strong>{copy.code}</strong>
          </div>
        </div>

        <div className="victory-actions">
          <button type="button" className="industrial-btn green-btn" onClick={onReset}>
            <RotateCcw size={16} /> NOCHMAL SPIELEN
          </button>
          <button type="button" className="industrial-btn slate-btn" onClick={onBackToLobby}>
            <Home size={16} /> ANDEREN RAUM WÄHLEN
          </button>
        </div>
      </div>
    </div>
  );
};
