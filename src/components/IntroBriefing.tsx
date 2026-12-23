import React from 'react';
import { Play, ShieldAlert, Clock, FlaskConical, Feather, Compass } from 'lucide-react';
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
    badge: 'EINSATZ-BRIEFING · RAUM 3',
    title: 'LABOR 13 – QUARANTÄNE-SCHLEUSE',
    story:
      'Biologischer Alarm in Labor 13! Eine Panzerglasscheibe trennt euch in zwei Quarantäne-Kammern. Zum Glück verbindet euch noch eine pneumatische Material-Schleuse – schickt Beweisstücke hin und her!',
    p1Role: 'Kammer A · Proben & Synthese',
    p1Desc: 'Du findest Beweisstücke (Ausweis, Polaroid, Akte), dosierst das Antidot und bedienst das Sequenz-Terminal.',
    p2Role: 'Kammer B · UV-Analyse & Dekontamination',
    p2Desc: 'Du besitzt eine bewegliche UV-Lampe für unsichtbare Fluoreszenz-Tinte, steuerst die Temperatur und das Tresor-Terminal.',
    tip: 'Gegenstände lassen sich groß inspizieren, UMDREHEN (Rückseite!) und live durch die Material-Schleuse senden!',
  },
  nocturne: {
    badge: 'EXPERTEN-MODUS · RAUM 4 (NICHT-LINEAR)',
    title: 'VILLA NOCTURNE – DR. MORROWS KABINETT',
    story:
      'Vier geheimnisvolle Siegel (📯 · 🦉 · ❖ · ✒) halten die Ausgangstür verschlossen. Alles liegt ab der ersten Sekunde offen vor euch – es gibt keine vorgegebene Reihenfolge und keine erklärenden Hilfstexte.',
    p1Role: 'Arbeitszimmer West',
    p1Desc: 'Wandsafe, drehbare Caesar-Chiffre-Scheibe, Licht-Matrix, Briefe, Wappen und ein altes Foto.',
    p2Role: 'Arbeitszimmer Ost',
    p2Desc: 'Glyphen-Ringe, Telegramm-Quittung, volle A–Z-Schreibmaschine, Sternenkarte und ein ledernes Tagebuch.',
    tip: 'Verbindet die kleinen Siegel-Symbole (📯 🦉 ❖ ✒), lest genau zwischen den Zeilen – und verschiebt verdächtige Gegenstände!',
  },
  abyss: {
    badge: 'GROSSES EXPERTEN-KAPITEL · RAUM 5 (8 RÄTSEL)',
    title: 'ABYSS-9 – TIEFSEE-U-BOOT',
    story:
      'In 420 Metern Tiefe ist die ABYSS-9 manövrierunfähig. Beide Spieler haben 3 eigene Wände (← Links | Mitte | Rechts →) voller vernetzter Systeme – bringt alle 7 Teilsysteme online und knackt den Meta-Auftauch-Code!',
    p1Role: 'Brücke (3 Ansichten)',
    p1Desc: '1. Sonar & Pigpen-Plakette · 2. Logik-Schaltplan & Auftauch-Computer · 3. Kapitäns-Logbuch, Safe & Cardan-Tisch.',
    p2Role: 'Maschinenraum (3 Ansichten)',
    p2Desc: '1. Druckventile & Ruder · 2. Reaktor-Schalter & Morse-Hydrophon · 3. Rohrpost, Morse-/Pigpen-Tafeln & Trimm-Module.',
    tip: 'Nutzt oben die 3 Wand-Tabs oder die Seitenpfeile ◀ ▶ zum Umschauen – und den NOTIZBLOCK im HUD für Gleichungen & Morse-Zeichen!',
  },
};

export const IntroBriefing: React.FC<IntroBriefingProps> = ({
  scenario,
  role,
  isSolo,
  onBegin,
}) => {
  const b = BRIEFINGS[scenario];
  const Icon =
    scenario === 'abyss'
      ? Compass
      : scenario === 'nocturne'
        ? Feather
        : scenario === 'lab13'
          ? FlaskConical
          : scenario === 'chronos'
            ? Clock
            : ShieldAlert;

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
          <span>{isSolo ? 'SOLO-TESTMODUS BETRETEN' : 'ARBEITSZIMMER BETRETEN'}</span>
        </button>
      </div>
    </div>
  );
};
