import React from 'react';
import { Play, ShieldAlert, Clock, FlaskConical } from 'lucide-react';
import { PlayerRole } from '../game/types';
import { ScenarioId } from './Lobby';

interface IntroBriefingProps {
  scenario: ScenarioId;
  role: PlayerRole;
  isSolo: boolean;
  onBegin: () => void;
}

const BRIEFINGS: Record<
  ScenarioId,
  {
    badge: string;
    title: string;
    story: string;
    p1Role: string;
    p1Desc: string;
    p2Role: string;
    p2Desc: string;
    tip: string;
  }
> = {
  sektor07: {
    badge: 'EINSATZ-BRIEFING · RAUM 1',
    title: 'SEKTOR 07 – GETRENNTE LEITUNGEN',
    story:
      'Ein automatischer Not-Lockdown hat das massive Panzerschott verriegelt. Nur wenn ihr euch präzise beschreibt, was auf eurer Konsole passiert, könnt ihr Strom, Funk, Kabel-Patchfeld und Codeschloss bezwingen.',
    p1Role: 'Leitstand A · Energie & Mechanik',
    p1Desc: 'Du steuerst die Relais-Kippschalter, beobachtest das Signal-Messgerät und steckst die Patch-Kabel.',
    p2Role: 'Leitstand B · Funk & Diagnose',
    p2Desc: 'Du siehst die Live-Kontrolllampen, drehst am Kurzwellen-Funkgerät und bedienst das Kupfer-Codeschloss.',
    tip: 'Zettel und Wartungsklappen lassen sich verschieben – darunter verstecken sich wichtige Hinweise!',
  },
  chronos: {
    badge: 'EINSATZ-BRIEFING · RAUM 2',
    title: 'ATELIER CHRONOS – DER UHRWERK-TRESOR',
    story:
      'Uhrmachermeister Valerius hat seinen Tresor auf zwei getrennte Werkbänke verteilt. Postkarten, Spielkarten, gekoppelte Zahnräder und ein blindes 4×4-Uhrwerk-Labyrinth stellen eure Kommunikation auf die Probe.',
    p1Role: 'Werkbank A · Uhrwerk & Mechanik',
    p1Desc: 'Vor dir liegen die 4 Spielkarten, das Zahlenschloss, die Live-Zahnräder und das blinde 4×4-Tastenfeld.',
    p2Role: 'Werkbank B · Astro-Uhr & Archiv',
    p2Desc: 'Du steuerst die astronomische Standuhr, liest die 4×4-Blaupause mit Fallen und entschlüsselst die römische Chiffre.',
    tip: 'Schaut auch genau an die Ränder von Quittungen und lockeren Messing-Plaketten!',
  },
  lab13: {
    badge: 'EINSATZ-BRIEFING · RAUM 3 (FLAGGSCHIFF)',
    title: 'LABOR 13 – QUARANTÄNE-SCHLEUSE',
    story:
      'Biologischer Alarm in Labor 13! Eine Panzerglasscheibe trennt euch in zwei Quarantäne-Kammern. Zum Glück verbindet euch noch eine pneumatische Material-Schleuse – schickt Beweisstücke hin und her!',
    p1Role: 'Kammer A · Proben & Synthese',
    p1Desc: 'Du findest Beweisstücke (Ausweis, Polaroid, Akte), dosierst das Antidot und bedienst das Sequenz-Terminal.',
    p2Role: 'Kammer B · UV-Analyse & Dekontamination',
    p2Desc: 'Du besitzt eine bewegliche UV-Lampe für unsichtbare Fluoreszenz-Tinte, steuerst die Temperatur und das Tresor-Terminal.',
    tip: 'NEU: Gegenstände lassen sich groß inspizieren, UMDREHEN (Rückseite!) und live durch die Material-Schleuse an den Partner schicken!',
  },
};

export const IntroBriefing: React.FC<IntroBriefingProps> = ({
  scenario,
  role,
  isSolo,
  onBegin,
}) => {
  const b = BRIEFINGS[scenario];
  const Icon = scenario === 'lab13' ? FlaskConical : scenario === 'chronos' ? Clock : ShieldAlert;

  return (
    <div className="modal-backdrop">
      <div className="modal-panel intro-modal">
        <div className="panel-screw tl" />
        <div className="panel-screw tr" />
        <div className="panel-screw bl" />
        <div className="panel-screw br" />

        <div className="intro-badge">
          <Icon size={16} />
          <span>{b.badge}</span>
        </div>

        <h2 className="intro-title">{b.title}</h2>
        <p className="intro-story">{b.story}</p>

        <div className="intro-roles-box">
          <div className={`intro-role-card ${role === 'p1' || isSolo ? 'is-mine' : ''}`}>
            <span className="intro-role-tag">SPIELER 1</span>
            <strong>{b.p1Role}</strong>
            <p>{b.p1Desc}</p>
          </div>
          <div className={`intro-role-card ${role === 'p2' || isSolo ? 'is-mine' : ''}`}>
            <span className="intro-role-tag">SPIELER 2</span>
            <strong>{b.p2Role}</strong>
            <p>{b.p2Desc}</p>
          </div>
        </div>

        <div className="intro-tip">💡 {b.tip}</div>

        <button type="button" className="industrial-btn green-btn intro-start-btn" onClick={onBegin}>
          <Play size={16} />
          <span>{isSolo ? 'SOLO-TESTMODUS BETRETEN' : 'KONSOLE ÜBERNEHMEN'}</span>
        </button>
      </div>
    </div>
  );
};
