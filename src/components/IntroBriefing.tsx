import React from 'react';
import { Play, ShieldAlert, Clock, FlaskConical, Feather, Compass, TrainFront, Telescope, Orbit } from 'lucide-react';
import { PlayerRole } from '../game/types';
import { Lang, useLang } from '../i18n/lang';
import { ScenarioId } from './Lobby';

interface IntroBriefingProps {
  scenario: ScenarioId;
  role: PlayerRole;
  isSolo: boolean;
  canSwitchRole: boolean;
  onSelectRole: (role: PlayerRole) => void;
  onBegin: () => void;
}

interface BriefingCopy {
  title: string;
  story: string;
  p1Role: string;
  p2Role: string;
  tip: string;
}

const BRIEFINGS_DE: Record<ScenarioId, BriefingCopy> = {
  sektor07: {
    title: 'Sektor 07',
    story: 'Das Panzerschott ist verriegelt. Beschreibt euch genau, was auf eurer Konsole passiert, um Strom, Funk und Patchfeld zu lösen.',
    p1Role: 'Leitstand A (Schalter, Messgerät, Patchfeld)',
    p2Role: 'Leitstand B (Lampen, Funkgerät, Codeschloss)',
    tip: 'Zettel und Wartungsklappen lassen sich verschieben!',
  },
  chronos: {
    title: 'Atelier Chronos',
    story: 'Der Uhrwerk-Tresor ist auf zwei Werkbänke verteilt. Kombiniert Karten, Astro-Uhr und das 4×4-Labyrinth gemeinsam.',
    p1Role: 'Werkbank A (Karten, Zahnräder, 4×4-Feld)',
    p2Role: 'Werkbank B (Astro-Uhr, Blaupause, Chiffre)',
    tip: 'Auch Quittungen und Plaketten lassen sich verschieben!',
  },
  lab13: {
    title: 'Labor 13',
    story: 'Panzerglas trennt eure Quarantäne-Kammern. Nutzt die Material-Schleuse, um Beweisstücke hin- und herzuschicken.',
    p1Role: 'Kammer A (Beweise, Dosierer, Filter)',
    p2Role: 'Kammer B (UV-Lampe, Temperatur, Tresor)',
    tip: 'Beweise anklicken zum Großansehen & Umdrehen (Rückseite!).',
  },
  nocturne: {
    title: 'Villa Nocturne',
    story: 'Vier Siegel (📯 🦉 ❖ ✒) versperren die Tür. Alles liegt offen vor euch — ihr entscheidet selbst, womit ihr anfangt.',
    p1Role: 'Tisch West (Safe, Caesar-Scheibe, Matrix)',
    p2Role: 'Tisch Ost (Glyphen, Schreibmaschine, Archiv)',
    tip: 'Achtet auf die kleinen Siegel-Symbole & verschiebbare Fotos!',
  },
  abyss: {
    title: 'ABYSS-9',
    story: 'In 420 m Tiefe sind 7 U-Boot-Systeme ausgefallen. Jeder hat 3 Wände (◀ Links | Mitte | Rechts ▶) — bringt alle online!',
    p1Role: 'Brücke (3 Wände)',
    p2Role: 'Maschinenraum (3 Wände)',
    tip: 'Nutzt oben die 3 Wand-Tabs und den Notizblock im Menü.',
  },
  express: {
    title: 'Express 1928',
    story: 'Die Bremsen sind sabotiert! Rangiert gemeinsam Waggons, regelt den Doppel-Kessel, tauscht Passagiere über Abteil 3 und morst live per Telegraph.',
    p1Role: 'Schlafwagen (3 Wände · Rangieren, Kessel, Telegraph)',
    p2Role: 'Gepäckwagen (3 Wände · Weichen, Dampf, Lochstreifen)',
    tip: 'Beide bedienen überall aktiv mit — wechselt oben durch die 3 Wände!',
  },
  sternwarte: {
    title: 'Sternwarte X',
    story: 'Eine Sonnenfinsternis hat die Kuppel versiegelt. Lenkt gemeinsam den Laserstrahl über Spiegel, mischt RGB-Prismen und verbindet das Sternbild!',
    p1Role: 'Teleskop-Kuppel (3 Wände · Amber-Spiegel, R/B-Prismen, Orrery)',
    p2Role: 'Keller-Archiv (3 Wände · Cyan-Spiegel, G-Prismen, Pendel)',
    tip: 'Kein Rätsel ist allein lösbar — beschreibt live, was sich beim Drehen tut!',
  },
  orbital: {
    title: 'ORBITAL-4',
    story: 'Ein Mikrometeorit hat die Station getrennt. Stimmt gemeinsam Sinuswellen ab, fliegt das 2-Achsen-Andockmanöver und verbindet den Energie-Bus!',
    p1Role: 'Kommando-Brücke (3 Wände · Amplitude, ←→-Schub, Deck A)',
    p2Role: 'Solar-Deck (3 Wände · Frequenz, ↑↓-Schub, Deck B)',
    tip: 'Beim Andocken steuert S1 nur links/rechts und S2 nur hoch/runter!',
  },
};

const BRIEFINGS_EN: Record<ScenarioId, BriefingCopy> = {
  sektor07: {
    title: 'Sector 07',
    story: 'The blast door is sealed. Describe what you see on your desk to solve power, shortwave radio, and the cable patchbay.',
    p1Role: 'Control Desk A (Switches, Meter, Patchbay)',
    p2Role: 'Control Desk B (Lamps, Radio, Code Lock)',
    tip: 'Notes and maintenance hatches can be dragged aside!',
  },
  chronos: {
    title: 'Atelier Chronos',
    story: 'The clockwork vault is split across two workbenches. Combine cards, astro clock, and the 4×4 maze together.',
    p1Role: 'Workbench A (Cards, Gears, 4×4 Keypad)',
    p2Role: 'Workbench B (Astro Clock, Blueprint, Cipher)',
    tip: 'Try dragging loose receipts and brass plaques!',
  },
  lab13: {
    title: 'Lab 13',
    story: 'Armored glass separates your quarantine chambers. Use the pneumatic airlock to pass evidence back and forth.',
    p1Role: 'Chamber A (Evidence, Reagents, Filter)',
    p2Role: 'Chamber B (UV Lamp, Temperature, Vault)',
    tip: 'Click items to inspect closely and flip them over!',
  },
  nocturne: {
    title: 'Villa Nocturne',
    story: 'Four seals (📯 🦉 ❖ ✒) lock the study door. Everything is open from second one — tackle them in any order.',
    p1Role: 'West Desk (Safe, Caesar Wheel, Matrix)',
    p2Role: 'East Desk (Glyphs, Typewriter, Archive)',
    tip: 'Match the small seal icons and drag suspicious photos!',
  },
  abyss: {
    title: 'ABYSS-9',
    story: 'At 420 m depth, 7 submarine systems are down. Each player has 3 walls (◀ Left | Center | Right ▶) — bring all online!',
    p1Role: 'Bridge (3 Walls)',
    p2Role: 'Engine Room (3 Walls)',
    tip: 'Use the 3 wall tabs at the top and the built-in notepad.',
  },
  express: {
    title: 'Express 1928',
    story: 'The brakes are sabotaged! Shunt train cars together, balance the dual steam boiler, swap passengers through Cabin 3, and tap live Morse.',
    p1Role: 'Sleeper Car (3 Walls · Shunting, Boiler, Telegraph)',
    p2Role: 'Baggage Car (3 Walls · Tracks, Steam, Ticker Tape)',
    tip: 'Both players actively operate controls on every wall — switch tabs above!',
  },
  sternwarte: {
    title: 'Observatory X',
    story: 'A solar eclipse sealed the dome. Bounce the live laser beam across mirrors together, mix RGB prisms, and light up the constellation!',
    p1Role: 'Telescope Dome (3 Walls · Amber Mirrors, R/B Prisms, Orrery)',
    p2Role: 'Vault Archive (3 Walls · Cyan Mirrors, G Prisms, Pendulum)',
    tip: 'No puzzle can be solved alone — call out live changes as you rotate!',
  },
  orbital: {
    title: 'ORBITAL-4',
    story: 'A micrometeoroid split the station. Sync live sine waves, fly the two-axis docking maneuver, and route cross-bulkhead power!',
    p1Role: 'Command Bridge (3 Walls · Amplitude, ←→ Thrust, Deck A)',
    p2Role: 'Solar Deck (3 Walls · Frequency, ↑↓ Thrust, Deck B)',
    tip: 'During docking, P1 ONLY thrusts left/right and P2 ONLY thrusts up/down!',
  },
};

export const IntroBriefing: React.FC<IntroBriefingProps> = ({
  scenario,
  role,
  isSolo,
  canSwitchRole,
  onSelectRole,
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
      <div className="modal-panel clean-intro-modal">
        <div className="clean-intro-icon">
          <Icon size={22} />
        </div>

        <h2 className="clean-intro-title">{b.title}</h2>
        <p className="clean-intro-story">{b.story}</p>

        <div className="clean-intro-roles" role="radiogroup" aria-label={t('Rolle wählen', 'Choose role')}>
          <button
            type="button"
            className={`clean-role-pill ${role === 'p1' ? 'is-mine' : ''}`}
            disabled={!canSwitchRole}
            style={!canSwitchRole ? { cursor: 'default' } : undefined}
            onClick={() => canSwitchRole && onSelectRole('p1')}
          >
            <div className="clean-role-top">
              <span>{t('Spieler 1', 'Player 1')}</span>
              <span className="clean-role-status">
                {role === 'p1'
                  ? t('Deine Rolle ✓', 'Your Role ✓')
                  : !canSwitchRole
                    ? t('Partner', 'Partner')
                    : isSolo
                      ? t('Als Start-Ansicht wählen', 'Start as Player 1')
                      : t('Klicken zum Wechseln', 'Click to switch')}
              </span>
            </div>
            <strong>{b.p1Role}</strong>
          </button>

          <button
            type="button"
            className={`clean-role-pill ${role === 'p2' ? 'is-mine' : ''}`}
            disabled={!canSwitchRole}
            style={!canSwitchRole ? { cursor: 'default' } : undefined}
            onClick={() => canSwitchRole && onSelectRole('p2')}
          >
            <div className="clean-role-top">
              <span>{t('Spieler 2', 'Player 2')}</span>
              <span className="clean-role-status">
                {role === 'p2'
                  ? t('Deine Rolle ✓', 'Your Role ✓')
                  : !canSwitchRole
                    ? t('Partner', 'Partner')
                    : isSolo
                      ? t('Als Start-Ansicht wählen', 'Start as Player 2')
                      : t('Klicken zum Wechseln', 'Click to switch')}
              </span>
            </div>
            <strong>{b.p2Role}</strong>
          </button>
        </div>

        <p className="clean-intro-tip">💡 {b.tip}</p>

        <button type="button" className="clean-btn btn-primary clean-intro-start" onClick={onBegin}>
          <Play size={16} />
          <span>{t('Los geht’s', 'Start Game')}</span>
        </button>
      </div>
    </div>
  );
};
