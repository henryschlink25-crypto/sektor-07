import React from 'react';
import { Play, ShieldAlert, Clock, FlaskConical, Feather, Compass, TrainFront, Telescope, Orbit } from 'lucide-react';
import { PlayerRole } from '../game/types';
import { Lang, useLang } from '../i18n/lang';
import { ScenarioId } from './Lobby';

interface IntroBriefingProps {
  scenario: ScenarioId;
  role: PlayerRole;
  isSolo: boolean;
  onBegin: () => void;
}

interface BriefingCopy {
  badge: string;
  title: string;
  story: string;
  p1Role: string;
  p1Desc: string;
  p2Role: string;
  p2Desc: string;
  tip: string;
}

const BRIEFINGS_DE: Record<ScenarioId, BriefingCopy> = {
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
  express: {
    badge: 'GROSSES EXPERTEN-KAPITEL · RAUM 6 (8 SYSTEME)',
    title: 'EXPRESS 1928 – ORIENT-NACHTZUG',
    story:
      'Auf voller Fahrt durch die Alpen hat jemand die Bremsen manipuliert! Getrennt zwischen Schlafwagen und Gepäckwagen habt ihr je 3 Wände voller Hinweise – sichert alle 7 Zugsysteme und zieht gemeinsam die Notbremse!',
    p1Role: 'Schlafwagen (3 Ansichten)',
    p1Desc: '1. Streckenkarte, Polybius-Tafel & Kessel-Regeln · 2. Weichen-Regeln, Fahrplan & Brems-Computer · 3. Abteil-Logik & Fahrkarten-Schlitz.',
    p2Role: 'Gepäckwagen (3 Ansichten)',
    p2Desc: '1. Weichen, Kessel & Lok-Steuerung · 2. Lochkarte, Telegraph & Abteil-Regeln · 3. Koffer-Safe & Schaffner-Notizen.',
    tip: 'Wechselt mit den 3 Wand-Tabs oben durch die Abteile und nutzt den NOTIZBLOCK für die 5-Passagier-Logik & Kessel-Gleichungen!',
  },
  sternwarte: {
    badge: 'GROSSES EXPERTEN-KAPITEL · RAUM 7 (8 SYSTEME)',
    title: 'STERNWARTE X – DAS OBSERVATORIUM',
    story:
      'Eine totale Sonnenfinsternis hat die historische Sternwarte hermetisch abgeriegelt. Zwischen Teleskop-Kuppel und Keller-Archiv liegen 3 Wände voller optischer Rätsel, Logik-Gatter, Blink-Signale und Sternkarten!',
    p1Role: 'Teleskop-Kuppel (3 Ansichten)',
    p1Desc: '1. Sternkarte, Gravur & Waage-Regel · 2. Licht-Gatter, Planeten-Formel & Kuppel-Steuerung · 3. Katalog-Safe & Cardan-Tisch.',
    p2Role: 'Keller-Archiv (3 Ansichten)',
    p2Desc: '1. Planeten-Ringe & Teleskop-Steuerung · 2. Licht-Schalter & Foucault-Pendel · 3. Speisenaufzug, Atbash-Code & Gegengewichte.',
    tip: 'Das Pendel gibt 4 Schlag-Gruppen als Licht & Ton aus – notiert jede Gruppe und prüft den passenden Katalog-Eintrag!',
  },
  orbital: {
    badge: 'GROSSES EXPERTEN-KAPITEL · RAUM 8 (8 SYSTEME)',
    title: 'ORBITAL-4 – RAUMSTATION',
    story:
      'Ein Mikrometeorit hat die Kommunikation zwischen Kommando-Brücke und Solar-Deck getrennt! Beide Spieler haben 3 Bord-Sektoren mit Solar-Mathematik, 6-Bit-Binärbus, Funk-Pulsen, Caesar-3-Code und 5×5-Orbit-Steuerung.',
    p1Role: 'Kommando-Brücke (3 Ansichten)',
    p1Desc: '1. Orbit-Radar, Spektrum & Bus-Regel · 2. Binär-Zielwert, Solar-Formel & Kapsel-Terminal · 3. Bord-Log-Safe & Schablonen-Tisch.',
    p2Role: 'Solar-Deck (3 Ansichten)',
    p2Desc: '1. Solar-Arrays & Schubdüsen · 2. 6-Bit-Schalter & Not-Funkbake · 3. Luftschleuse, Caesar-Tafel & Batterie-Zellen.',
    tip: 'Alle 7 Teilsysteme lassen sich parallel lösen – schaltet oben zwischen den 3 Decks um und merkt euch die 3 Meta-Fragmente!',
  },
};

const BRIEFINGS_EN: Record<ScenarioId, BriefingCopy> = {
  sektor07: {
    badge: 'MISSION BRIEFING · ROOM 1',
    title: 'SECTOR 07 – SEVERED LINES',
    story:
      'An automatic emergency lockdown sealed the heavy blast door. Only by describing precisely what happens on each console can you restore power, tune the shortwave radio, wire the patchbay, and unlock the vault.',
    p1Role: 'Control Desk A · Power & Mechanics',
    p1Desc: 'You control the relay toggle switches, watch the live signal meter, and plug in the patch cables.',
    p2Role: 'Control Desk B · Radio & Diagnostics',
    p2Desc: 'You see the live indicator lamps, tune the shortwave radio dial, and operate the copper code lock.',
    tip: 'Notes and maintenance hatches can be dragged aside — hidden clues are tucked underneath!',
  },
  chronos: {
    badge: 'MISSION BRIEFING · ROOM 2',
    title: 'ATELIER CHRONOS – THE CLOCKWORK VAULT',
    story:
      'Master watchmaker Valerius split his vault controls across two workbenches. Torn postcards, playing cards, coupled clock gears, and a blind 4×4 labyrinth will test your teamwork.',
    p1Role: 'Workbench A · Clockwork & Mechanics',
    p1Desc: 'You have the 4 playing cards, the combination lock, live spinning gears, and the blind 4×4 keypad.',
    p2Role: 'Workbench B · Astro Clock & Archive',
    p2Desc: 'You operate the astronomical grandfather clock, read the 4×4 trap blueprint, and decode the Roman cipher.',
    tip: 'Inspect the edges of receipts and loose brass plaques — drag them to reveal secrets!',
  },
  lab13: {
    badge: 'MISSION BRIEFING · ROOM 3',
    title: 'LAB 13 – QUARANTINE AIRLOCK',
    story:
      'Biohazard alert in Lab 13! Armored glass separates you into two quarantine chambers. Luckily, a pneumatic item airlock still connects you — send evidence back and forth!',
    p1Role: 'Chamber A · Samples & Synthesis',
    p1Desc: 'You uncover evidence (ID badge, Polaroid, file), dose the antidote reagents, and operate the sequence terminal.',
    p2Role: 'Chamber B · UV Analysis & Decon',
    p2Desc: 'You wield a movable UV lamp for invisible fluorescent ink, control the synthesis temperature, and crack the vault terminal.',
    tip: 'Click items to inspect them up close, FLIP them over (backside clues!), and send them live through the airlock!',
  },
  nocturne: {
    badge: 'EXPERT MODE · ROOM 4 (NON-LINEAR)',
    title: "VILLA NOCTURNE – DR. MORROW'S STUDY",
    story:
      'Four mysterious seals (📯 · 🦉 · ❖ · ✒) lock the heavy study door. Everything is open from second one — no linear order and zero hand-holding.',
    p1Role: 'West Study Desk',
    p1Desc: 'Wall safe, rotatable Caesar cipher disc, light matrix, letters, family crest, and a vintage photo.',
    p2Role: 'East Study Desk',
    p2Desc: 'Glyph rings, telegram receipt, full A–Z typewriter, star chart, and a leather journal.',
    tip: 'Match the small seal icons (📯 🦉 ❖ ✒), read carefully between the lines — and drag suspicious props!',
  },
  abyss: {
    badge: 'LARGE EXPERT CHAPTER · ROOM 5 (8 PUZZLES)',
    title: 'ABYSS-9 – DEEP-SEA SUBMARINE',
    story:
      'At 420 meters depth, ABYSS-9 is dead in the water. Both players have 3 full walls (← Left | Center | Right →) of interconnected systems — bring all 7 subsystems online and crack the meta surface code!',
    p1Role: 'Bridge (3 Walls)',
    p1Desc: '1. Sonar & Pigpen plaque · 2. Logic schematic & surface computer · 3. Captain logbook, safe & Cardan table.',
    p2Role: 'Engine Room (3 Walls)',
    p2Desc: '1. Pressure valves & helm · 2. Reactor switches & Morse hydrophone · 3. Pneumatic tube, Morse/Pigpen keys & trim weights.',
    tip: 'Use the 3 wall tabs above or side arrows ◀ ▶ to look around — and open the NOTEPAD in the HUD for equations & Morse!',
  },
  express: {
    badge: 'LARGE EXPERT CHAPTER · ROOM 6 (8 SYSTEMS)',
    title: 'EXPRESS 1928 – ORIENT NIGHT TRAIN',
    story:
      'Speeding through the Alps, someone sabotaged the brakes! Split between the Sleeper Car and Baggage Car, you each have 3 walls of clues — secure all 7 train systems and pull the emergency brake together!',
    p1Role: 'Sleeper Car (3 Walls)',
    p1Desc: '1. Night track map, Polybius chart & boiler targets · 2. Track switch rules, timetable & brake computer · 3. Passenger logic & ticket slot.',
    p2Role: 'Baggage Car (3 Walls)',
    p2Desc: '1. Track switches, coal sliders & loco helm · 2. Punch ticket, telegraph & passenger notes · 3. Suitcase safe & manifest clues.',
    tip: 'Switch walls with the 3 top tabs and use the NOTEPAD for the 5-passenger logic grid & boiler equations!',
  },
  sternwarte: {
    badge: 'LARGE EXPERT CHAPTER · ROOM 7 (8 SYSTEMS)',
    title: 'OBSERVATORY X – THE ECLIPSE DOME',
    story:
      'A total solar eclipse has hermetically sealed the historic observatory. Between the Telescope Dome and Vault Archive lie 3 walls of optical puzzles, logic gates, pendulum pulses, and star charts!',
    p1Role: 'Telescope Dome (3 Walls)',
    p1Desc: '1. Star radar, engraving & counterweight rule · 2. Optical gates, orbit targets & dome computer · 3. Catalog safe & Cardan table.',
    p2Role: 'Vault Archive (3 Walls)',
    p2Desc: '1. Planetary rings & telescope motors · 2. Lens shutters & Foucault pendulum · 3. Dumbwaiter, Atbash key & counterweights.',
    tip: 'The pendulum pulses 4 chime groups with light & sound — write down each group and match it in the star catalog!',
  },
  orbital: {
    badge: 'LARGE EXPERT CHAPTER · ROOM 8 (8 SYSTEMS)',
    title: 'ORBITAL-4 – SPACE STATION',
    story:
      'A micrometeoroid severed comms between the Command Bridge and Solar Deck! Both players have 3 station decks with solar math, a 6-bit binary bus, radio pulses, Caesar-3 cipher, and 5×5 orbital docking.',
    p1Role: 'Command Bridge (3 Walls)',
    p1Desc: '1. Docking radar, spectral signal & bus rule · 2. Binary target, solar targets & pod terminal · 3. Ship log safe & stencil table.',
    p2Role: 'Solar Deck (3 Walls)',
    p2Desc: '1. Solar arrays & thrusters · 2. 6-bit binary switches & radio beacon · 3. Airlock, Caesar-3 key & battery cells.',
    tip: 'All 7 subsystems can be tackled in parallel — switch between the 3 decks above and record the 3 meta fragments!',
  },
};

export const IntroBriefing: React.FC<IntroBriefingProps> = ({
  scenario,
  role,
  isSolo,
  onBegin,
}) => {
  const { lang, t } = useLang();
  const map: Record<Lang, Record<ScenarioId, BriefingCopy>> = { de: BRIEFINGS_DE, en: BRIEFINGS_EN };
  const b = map[lang][scenario];
  const Icon =
    scenario === 'orbital'
      ? Orbit
      : scenario === 'sternwarte'
        ? Telescope
        : scenario === 'express'
          ? TrainFront
          : scenario === 'abyss'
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
            <span className="intro-role-tag">{t('SPIELER 1', 'PLAYER 1')}</span>
            <strong>{b.p1Role}</strong>
            <p>{b.p1Desc}</p>
          </div>
          <div className={`intro-role-card ${role === 'p2' || isSolo ? 'is-mine' : ''}`}>
            <span className="intro-role-tag">{t('SPIELER 2', 'PLAYER 2')}</span>
            <strong>{b.p2Role}</strong>
            <p>{b.p2Desc}</p>
          </div>
        </div>

        <div className="intro-tip">💡 {b.tip}</div>

        <button type="button" className="industrial-btn green-btn intro-start-btn" onClick={onBegin}>
          <Play size={16} />
          <span>
            {isSolo
              ? t('SOLO-TESTMODUS BETRETEN', 'ENTER SOLO TEST MODE')
              : t('RAUM BETRETEN', 'ENTER ESCAPE ROOM')}
          </span>
        </button>
      </div>
    </div>
  );
};
