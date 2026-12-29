import React, { useState } from 'react';
import { Globe, Radio, ShieldAlert, Users, MonitorSmartphone } from 'lucide-react';
import { PlayerRole, SessionMode } from '../game/types';
import { generateRoomCode } from '../game/sync';
import { useLang } from '../i18n/lang';

export type ScenarioId =
  | 'sektor07'
  | 'chronos'
  | 'lab13'
  | 'nocturne'
  | 'abyss'
  | 'express'
  | 'sternwarte'
  | 'orbital';

interface LobbyProps {
  initialScenario?: ScenarioId;
  initialRoomCode?: string;
  onStart: (scenario: ScenarioId, mode: SessionMode, role: PlayerRole, roomCode: string) => void;
}

export const Lobby: React.FC<LobbyProps> = ({
  initialScenario = 'sektor07',
  initialRoomCode = '',
  onStart,
}) => {
  const { lang, setLang, t } = useLang();
  const [scenario, setScenario] = useState<ScenarioId>(initialScenario);
  const [joinCode, setJoinCode] = useState(initialRoomCode);
  const [error, setError] = useState('');

  const handleCreateRoom = () => {
    const code = generateRoomCode();
    onStart(scenario, 'online', 'p1', code);
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (cleaned.length < 4) {
      setError(t('Bitte einen 4-stelligen Raum-Code eingeben.', 'Please enter a 4-character room code.'));
      return;
    }
    onStart(scenario, 'online', 'p2', cleaned);
  };

  const meta =
    scenario === 'orbital'
      ? {
          title: 'ORBITAL-4',
          sub: t('RAUMSTATION · 3 WÄNDE & 8 SYSTEME', 'SPACE STATION · 3 WALLS & 8 SYSTEMS'),
          p1: t('Kommando-Brücke (3 Wände)', 'Command Bridge (3 Walls)'),
          p2: t('Solar-Deck (3 Wände)', 'Solar Deck (3 Walls)'),
        }
      : scenario === 'sternwarte'
        ? {
            title: t('STERNWARTE X', 'OBSERVATORY X'),
            sub: t('OBSERVATORIUM · 3 WÄNDE & 8 SYSTEME', 'OBSERVATORY · 3 WALLS & 8 SYSTEMS'),
            p1: t('Teleskop-Kuppel (3 Wände)', 'Telescope Dome (3 Walls)'),
            p2: t('Keller-Archiv (3 Wände)', 'Vault Archive (3 Walls)'),
          }
        : scenario === 'express'
          ? {
              title: 'EXPRESS 1928',
              sub: t('ORIENT-NACHTZUG · 3 WÄNDE & 8 SYSTEME', 'ORIENT NIGHT TRAIN · 3 WALLS & 8 SYSTEMS'),
              p1: t('Schlafwagen (3 Wände)', 'Sleeper Car (3 Walls)'),
              p2: t('Gepäckwagen (3 Wände)', 'Baggage Car (3 Walls)'),
            }
          : scenario === 'abyss'
            ? {
                title: 'ABYSS-9',
                sub: t('TIEFSEE-U-BOOT · 3 WÄNDE & 8 RÄTSEL', 'DEEP-SEA SUBMARINE · 3 WALLS & 8 PUZZLES'),
                p1: t('Brücke (3 Wände)', 'Bridge (3 Walls)'),
                p2: t('Maschinenraum (3 Wände)', 'Engine Room (3 Walls)'),
              }
            : scenario === 'nocturne'
              ? {
                  title: 'VILLA NOCTURNE',
                  sub: t('EXPERTEN-ARBEITSZIMMER (NICHT-LINEAR)', 'EXPERT STUDY (NON-LINEAR)'),
                  p1: t('Tisch West', 'West Desk'),
                  p2: t('Tisch Ost', 'East Desk'),
                }
              : scenario === 'lab13'
                ? {
                    title: t('LABOR 13', 'LAB 13'),
                    sub: t('QUARANTÄNE-SCHLEUSE', 'QUARANTINE AIRLOCK'),
                    p1: t('Kammer A', 'Chamber A'),
                    p2: t('Kammer B', 'Chamber B'),
                  }
                : scenario === 'chronos'
                  ? {
                      title: 'ATELIER CHRONOS',
                      sub: t('DER UHRWERK-TRESOR', 'THE CLOCKWORK VAULT'),
                      p1: t('Werkbank A', 'Workbench A'),
                      p2: t('Werkbank B', 'Workbench B'),
                    }
                  : {
                      title: t('SEKTOR 07', 'SECTOR 07'),
                      sub: t('GETRENNTE LEITUNGEN', 'SEVERED LINES'),
                      p1: t('Leitstand A', 'Control Desk A'),
                      p2: t('Leitstand B', 'Control Desk B'),
                    };

  return (
    <div className="lobby-screen">
      <div className="lobby-vignette" />
      <div className="lobby-card">
        <div className="panel-screw tl" />
        <div className="panel-screw tr" />
        <div className="panel-screw bl" />
        <div className="panel-screw br" />

        <div className="lobby-top-bar">
          <div className="lobby-badge">
            <ShieldAlert size={16} />
            <span>
              {t(
                '2-SPIELER KOOP ESCAPE ROOMS · ASYMMETRISCHE BILDSCHIRME',
                '2-PLAYER CO-OP ESCAPE ROOMS · ASYMMETRIC SCREENS'
              )}
            </span>
          </div>

          <div className="lang-switch-pill" role="group" aria-label="Language">
            <Globe size={13} />
            <button
              type="button"
              className={lang === 'de' ? 'is-active' : ''}
              onClick={() => setLang('de')}
            >
              DE
            </button>
            <button
              type="button"
              className={lang === 'en' ? 'is-active' : ''}
              onClick={() => setLang('en')}
            >
              EN
            </button>
          </div>
        </div>

        <h1 className="lobby-title">{meta.title}</h1>
        <p className="lobby-subtitle">{meta.sub}</p>

        {/* Section 1: 4 Classic Compact Rooms (Upgraded) */}
        <div className="lobby-section-label">
          {t('KOMPAKT-RÄUME · 15–30 MIN. (VERBESSERT)', 'COMPACT ROOMS · 15–30 MIN. (UPGRADED)')}
        </div>
        <div
          className="scenario-picker four-col-grid"
          role="radiogroup"
          aria-label={t('Kompakt-Räume wählen', 'Choose compact room')}
        >
          <button
            type="button"
            className={`scenario-card ${scenario === 'sektor07' ? 'is-selected' : ''}`}
            onClick={() => setScenario('sektor07')}
          >
            <div className="scenario-top">
              <span className="scenario-tag">{t('RAUM 1 · BUNKER', 'ROOM 1 · BUNKER')}</span>
              <span className="scenario-diff">{t('Einstieg', 'Intro')}</span>
            </div>
            <strong>{t('SEKTOR 07', 'SECTOR 07')}</strong>
            <span className="scenario-desc">
              {t(
                'Schalter, Lampen, Kurzwellen-Funk & 10-Tasten-Schloss.',
                'Switches, indicator lamps, shortwave radio & 10-key lock.'
              )}
            </span>
          </button>

          <button
            type="button"
            className={`scenario-card ${scenario === 'chronos' ? 'is-selected' : ''}`}
            onClick={() => setScenario('chronos')}
          >
            <div className="scenario-top">
              <span className="scenario-tag">{t('RAUM 2 · WERKSTATT', 'ROOM 2 · WORKSHOP')}</span>
              <span className="scenario-diff">{t('Mittel', 'Medium')}</span>
            </div>
            <strong>ATELIER CHRONOS</strong>
            <span className="scenario-desc">
              {t(
                'Spielkarten, Astro-Uhr, 4×4-Labyrinth & römische Chiffre.',
                'Playing cards, astro clock, 4×4 maze & Roman cipher.'
              )}
            </span>
          </button>

          <button
            type="button"
            className={`scenario-card ${scenario === 'lab13' ? 'is-selected' : ''}`}
            onClick={() => setScenario('lab13')}
          >
            <div className="scenario-top">
              <span className="scenario-tag">{t('RAUM 3 · FORENSIK', 'ROOM 3 · FORENSICS')}</span>
              <span className="scenario-diff">{t('Mittel+', 'Medium+')}</span>
            </div>
            <strong>{t('LABOR 13', 'LAB 13')}</strong>
            <span className="scenario-desc">
              {t(
                'Material-Schleuse, 3D-Umdrehen & knifflige UV-Deduktion.',
                'Item airlock, 3D card flip & movable UV-lamp deductions.'
              )}
            </span>
          </button>

          <button
            type="button"
            className={`scenario-card is-expert ${scenario === 'nocturne' ? 'is-selected' : ''}`}
            onClick={() => setScenario('nocturne')}
          >
            <div className="scenario-top">
              <span className="scenario-tag">{t('RAUM 4 · EXPERTE ★', 'ROOM 4 · EXPERT ★')}</span>
              <span className="scenario-diff">~20–30 Min.</span>
            </div>
            <strong>VILLA NOCTURNE</strong>
            <span className="scenario-desc">
              {t(
                'Nicht-linear: 4 Siegel, Logikgitter, XNOR-Overlay & Caesar.',
                'Non-linear: 4 seals, logic grid, XNOR overlay & Caesar wheel.'
              )}
            </span>
          </button>
        </div>

        {/* Section 2: 4 Large 3-Wall / 8-System Expert Chapters */}
        <div className="lobby-section-label">
          {t(
            'GROSSE 3-WÄNDE-KAPITEL · 8 SYSTEME · 35–50 MIN. ★★',
            'LARGE 3-WALL CHAPTERS · 8 SYSTEMS · 35–50 MIN. ★★'
          )}
        </div>
        <div
          className="scenario-picker four-col-grid"
          role="radiogroup"
          aria-label={t('Große 3-Wände-Kapitel wählen', 'Choose large 3-wall chapter')}
        >
          <button
            type="button"
            className={`scenario-card is-large-chapter ${scenario === 'abyss' ? 'is-selected' : ''}`}
            onClick={() => setScenario('abyss')}
          >
            <div className="scenario-top">
              <span className="scenario-tag">{t('RAUM 5 · U-BOOT', 'ROOM 5 · SUB')}</span>
              <span className="scenario-diff">{t('8 Systeme', '8 Systems')}</span>
            </div>
            <strong>ABYSS-9</strong>
            <span className="scenario-desc">
              {t(
                'Ventile, Logik-Gatter, Morse-Hydrophon, Cardan, Pigpen & Sonar.',
                'Valves, logic gates, Morse hydrophone, Cardan, Pigpen & sonar.'
              )}
            </span>
          </button>

          <button
            type="button"
            className={`scenario-card is-large-chapter ${scenario === 'express' ? 'is-selected' : ''}`}
            onClick={() => setScenario('express')}
          >
            <div className="scenario-top">
              <span className="scenario-tag">{t('RAUM 6 · NEU · ZUG', 'ROOM 6 · NEW · TRAIN')}</span>
              <span className="scenario-diff">{t('8 Systeme', '8 Systems')}</span>
            </div>
            <strong>EXPRESS 1928</strong>
            <span className="scenario-desc">
              {t(
                'Fahrplan, 5-Passagier-Logik, Lochkarte, Polybius, 5×5-Gleis & Kessel.',
                'Timetable, 5-passenger logic, punch card, Polybius, 5×5 track & boiler.'
              )}
            </span>
          </button>

          <button
            type="button"
            className={`scenario-card is-large-chapter ${scenario === 'sternwarte' ? 'is-selected' : ''}`}
            onClick={() => setScenario('sternwarte')}
          >
            <div className="scenario-top">
              <span className="scenario-tag">{t('RAUM 7 · NEU · STERNE', 'ROOM 7 · NEW · STARS')}</span>
              <span className="scenario-diff">{t('8 Systeme', '8 Systems')}</span>
            </div>
            <strong>{t('STERNWARTE X', 'OBSERVATORY X')}</strong>
            <span className="scenario-desc">
              {t(
                'Prismen-Gleichung, Licht-Gatter, Blink-Puls, Cardan, Atbash & Waage.',
                'Orbit math, lens gates, pendulum pulse, Cardan, Atbash & weights.'
              )}
            </span>
          </button>

          <button
            type="button"
            className={`scenario-card is-large-chapter ${scenario === 'orbital' ? 'is-selected' : ''}`}
            onClick={() => setScenario('orbital')}
          >
            <div className="scenario-top">
              <span className="scenario-tag">{t('RAUM 8 · NEU · ALL', 'ROOM 8 · NEW · SPACE')}</span>
              <span className="scenario-diff">{t('8 Systeme', '8 Systems')}</span>
            </div>
            <strong>ORBITAL-4</strong>
            <span className="scenario-desc">
              {t(
                'Antennen-Mathe, 6-Bit-Binär, Funk-Puls, Cardan, Caesar-3 & 5×5-Kurs.',
                'Solar math, 6-bit binary, radio pulse, Cardan, Caesar-3 & 5×5 orbit.'
              )}
            </span>
          </button>
        </div>

        <div className="lobby-modes-grid">
          <div className="mode-card">
            <div className="mode-icon">
              <Radio size={26} />
            </div>
            <h3>{t('Neuen Raum erstellen', 'Create New Room')}</h3>
            <p>
              {t('Du übernimmst ', 'You play as ')}
              <strong>
                {meta.p1} ({t('Spieler 1', 'Player 1')})
              </strong>
              {t(
                ' und bekommst einen Raum-Code + Einladungslink für deinen Partner.',
                ' and get a room code + invite link for your partner.'
              )}
            </p>
            <button type="button" className="industrial-btn green-btn full-w" onClick={handleCreateRoom}>
              {t('RAUM ERSTELLEN (SPIELER 1)', 'CREATE ROOM (PLAYER 1)')}
            </button>
          </div>

          <div className="mode-card">
            <div className="mode-icon">
              <Users size={26} />
            </div>
            <h3>{t('Per Code beitreten', 'Join via Code')}</h3>
            <p>
              {t('Du übernimmst ', 'You play as ')}
              <strong>
                {meta.p2} ({t('Spieler 2', 'Player 2')})
              </strong>
              {t(
                '. Der Raum des Hosts wird beim Verbinden automatisch geladen!',
                ". The host's room loads automatically once connected!"
              )}
            </p>
            <form onSubmit={handleJoinRoom} className="join-form">
              <input
                type="text"
                maxLength={6}
                value={joinCode}
                onChange={(e) => {
                  setJoinCode(e.target.value.toUpperCase());
                  setError('');
                }}
                placeholder={t('CODE (z.B. S7K4)', 'CODE (e.g. S7K4)')}
                className="code-input-field"
              />
              <button type="submit" className="industrial-btn amber-btn">
                {t('BEITRETEN', 'JOIN')}
              </button>
            </form>
            {error && <div className="lobby-error">{error}</div>}
          </div>

          <div className="mode-card mode-solo">
            <div className="mode-icon">
              <MonitorSmartphone size={26} />
            </div>
            <h3>{t('Lokal testen (Wechsel-Modus)', 'Local Test (Switch View)')}</h3>
            <p>
              {t(
                'Alleine ausprobieren oder gemeinsam an einem Bildschirm: Schalte oben jederzeit per Klick zwischen ',
                'Try solo or share one screen: switch anytime in the top bar between '
              )}
              <strong>{t('Spieler 1', 'Player 1')}</strong> {t('und', 'and')}{' '}
              <strong>{t('Spieler 2', 'Player 2')}</strong>
              {t(' um.', '.')}
            </p>
            <button
              type="button"
              className="industrial-btn slate-btn full-w"
              onClick={() => onStart(scenario, 'solo', 'p1', 'SOLO')}
            >
              {t('SOLO-TESTMODUS STARTEN', 'START SOLO TEST MODE')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
