import React, { useState } from 'react';
import { Globe, MonitorSmartphone, Play, Users } from 'lucide-react';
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

interface RoomCardInfo {
  id: ScenarioId;
  num: string;
  titleDe: string;
  titleEn: string;
  themeDe: string;
  themeEn: string;
  duration: string;
  summaryDe: string;
  summaryEn: string;
  p1De: string;
  p1En: string;
  p2De: string;
  p2En: string;
  large?: boolean;
}

const ROOMS: RoomCardInfo[] = [
  {
    id: 'sektor07',
    num: '01',
    titleDe: 'Sektor 07',
    titleEn: 'Sector 07',
    themeDe: 'Bunker',
    themeEn: 'Bunker',
    duration: '8–12m',
    summaryDe: 'Strom-Matrix, Kurzwellen-Funk, Kabel-Patchfeld & Codeschloss.',
    summaryEn: 'Power matrix, shortwave radio, cable patchbay & code lock.',
    p1De: 'Leitstand A',
    p1En: 'Control Desk A',
    p2De: 'Leitstand B',
    p2En: 'Control Desk B',
  },
  {
    id: 'chronos',
    num: '02',
    titleDe: 'Atelier Chronos',
    titleEn: 'Atelier Chronos',
    themeDe: 'Uhrwerk',
    themeEn: 'Clockwork',
    duration: '10–15m',
    summaryDe: 'Spielkarten, Astro-Uhr, 4×4-Labyrinth & römische Chiffre.',
    summaryEn: 'Playing cards, astro clock, 4×4 labyrinth & Roman cipher.',
    p1De: 'Werkbank A',
    p1En: 'Workbench A',
    p2De: 'Werkbank B',
    p2En: 'Workbench B',
  },
  {
    id: 'lab13',
    num: '03',
    titleDe: 'Labor 13',
    titleEn: 'Lab 13',
    themeDe: 'Forensik',
    themeEn: 'Forensics',
    duration: '10–15m',
    summaryDe: 'Material-Schleuse, 3D-Beweisstücke & bewegliche UV-Lampe.',
    summaryEn: 'Item airlock, 3D flippable evidence & movable UV lamp.',
    p1De: 'Kammer A',
    p1En: 'Chamber A',
    p2De: 'Kammer B',
    p2En: 'Chamber B',
  },
  {
    id: 'nocturne',
    num: '04',
    titleDe: 'Villa Nocturne',
    titleEn: 'Villa Nocturne',
    themeDe: 'Experte ★',
    themeEn: 'Expert ★',
    duration: '12–20m',
    summaryDe: 'Nicht-linear: 4 unabhängige Siegel ohne vorgegebene Reihenfolge.',
    summaryEn: 'Non-linear: 4 independent seals with zero hand-holding.',
    p1De: 'Tisch West',
    p1En: 'West Desk',
    p2De: 'Tisch Ost',
    p2En: 'East Desk',
  },
  {
    id: 'abyss',
    num: '05',
    titleDe: 'ABYSS-9',
    titleEn: 'ABYSS-9',
    themeDe: 'U-Boot',
    themeEn: 'Submarine',
    duration: '20–35m',
    summaryDe: '3 Wände · 50/50 Koop: Geteilte Ventile & Reaktor, Audio-Morse, Cardan & Sonar.',
    summaryEn: '3 walls · 50/50 co-op: split valves & reactor, Morse audio, Cardan & sonar.',
    p1De: 'Brücke',
    p1En: 'Bridge',
    p2De: 'Maschinenraum',
    p2En: 'Engine Room',
    large: true,
  },
  {
    id: 'express',
    num: '06',
    titleDe: 'Express 1928',
    titleEn: 'Express 1928',
    themeDe: 'Nachtzug',
    themeEn: 'Night Train',
    duration: '20–35m',
    summaryDe: 'Waggon-Rangieren, Doppel-Dampfkessel, Flur-Abteiltausch & Live-Telegraph.',
    summaryEn: 'Split car shunting, dual steam boiler, shared-corridor swap & live telegraph.',
    p1De: 'Schlafwagen',
    p1En: 'Sleeper Car',
    p2De: 'Gepäckwagen',
    p2En: 'Baggage Car',
    large: true,
  },
  {
    id: 'sternwarte',
    num: '07',
    titleDe: 'Sternwarte X',
    titleEn: 'Observatory X',
    themeDe: 'Sterne',
    themeEn: 'Observatory',
    duration: '20–35m',
    summaryDe: 'Live-Laser-Spiegel-Labyrinth, RGB-Prismen, Sternbild-Netz & 4-Planeten-Orrery.',
    summaryEn: 'Live laser-mirror labyrinth, RGB prisms, star canvas & 4-planet orrery.',
    p1De: 'Kuppel',
    p1En: 'Telescope Dome',
    p2De: 'Archiv',
    p2En: 'Vault Archive',
    large: true,
  },
  {
    id: 'orbital',
    num: '08',
    titleDe: 'ORBITAL-4',
    titleEn: 'ORBITAL-4',
    themeDe: 'Weltraum',
    themeEn: 'Space',
    duration: '20–35m',
    summaryDe: 'Live-Sinuswelle, 2-Achsen-Andocken (←→/↑↓), Strom-Routing & Druckkaskade.',
    summaryEn: 'Live sine wave, split-axis docking (←→/↑↓), power routing & pressure cascade.',
    p1De: 'Brücke',
    p1En: 'Command Bridge',
    p2De: 'Solar-Deck',
    p2En: 'Solar Deck',
    large: true,
  },
];

export const Lobby: React.FC<LobbyProps> = ({
  initialScenario = 'sektor07',
  initialRoomCode = '',
  onStart,
}) => {
  const { lang, setLang, t } = useLang();
  const [scenario, setScenario] = useState<ScenarioId>(initialScenario);
  const [joinCode, setJoinCode] = useState(initialRoomCode);
  const [error, setError] = useState('');

  const selected = ROOMS.find((r) => r.id === scenario) ?? ROOMS[0];
  const compactRooms = ROOMS.filter((r) => !r.large);
  const largeRooms = ROOMS.filter((r) => r.large);

  const handleCreateRoom = () => {
    const code = generateRoomCode();
    onStart(scenario, 'online', 'p1', code);
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (cleaned.length < 4) {
      setError(t('Bitte 4-stelligen Code eingeben.', 'Enter a 4-character code.'));
      return;
    }
    onStart(scenario, 'online', 'p2', cleaned);
  };

  return (
    <div className="lobby-screen">
      <div className="lobby-vignette" />
      <div className="lobby-card clean-lobby-card">
        {/* Clean Header */}
        <header className="clean-lobby-header">
          <div className="clean-brand">
            <span className="clean-brand-mark">ESCAPE2GETHER</span>
            <span className="clean-brand-sub">
              {t('2-Spieler Online Escape Rooms', '2-Player Online Escape Rooms')}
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
        </header>

        {/* Compact Room Tiles (Clean, Zero Wall-of-Text) */}
        <div className="clean-room-section">
          <div className="clean-section-label">
            {t('Kompakt-Räume · 8–20 Min.', 'Compact Rooms · 8–20 min')}
          </div>
          <div className="clean-room-grid" role="radiogroup" aria-label={t('Kompakt-Räume', 'Compact Rooms')}>
            {compactRooms.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`clean-room-tile ${scenario === r.id ? 'is-selected' : ''}`}
                onClick={() => setScenario(r.id)}
              >
                <div className="tile-top">
                  <span className="tile-num">{r.num} · {t(r.themeDe, r.themeEn)}</span>
                  <span className="tile-time">{r.duration}</span>
                </div>
                <strong className="tile-name">{t(r.titleDe, r.titleEn)}</strong>
              </button>
            ))}
          </div>
        </div>

        <div className="clean-room-section">
          <div className="clean-section-label">
            {t('Große 3-Wände-Kapitel · 50/50 Koop · Zeitdruck-Systeme · 20–35 Min.', 'Large 3-Wall Chapters · 50/50 Co-Op · Timed Challenges · 20–35 min')}
          </div>
          <div className="clean-room-grid" role="radiogroup" aria-label={t('Große Kapitel', 'Large Chapters')}>
            {largeRooms.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`clean-room-tile is-chapter ${scenario === r.id ? 'is-selected' : ''}`}
                onClick={() => setScenario(r.id)}
              >
                <div className="tile-top">
                  <span className="tile-num">{r.num} · {t(r.themeDe, r.themeEn)}</span>
                  <span className="tile-time">{r.duration}</span>
                </div>
                <strong className="tile-name">{t(r.titleDe, r.titleEn)}</strong>
              </button>
            ))}
          </div>
        </div>

        {/* Focused Selected Room + Clean Action Row */}
        <section className="clean-play-dock">
          <div className="dock-room-info">
            <div className="dock-title-row">
              <h1>{t(selected.titleDe, selected.titleEn)}</h1>
              <span className="dock-roles-pill">
                {t(selected.p1De, selected.p1En)} ↔ {t(selected.p2De, selected.p2En)}
              </span>
            </div>
            <p>{t(selected.summaryDe, selected.summaryEn)}</p>
          </div>

          <div className="dock-actions-row">
            <button type="button" className="clean-btn btn-primary" onClick={handleCreateRoom}>
              <Play size={16} />
              <span>{t('Raum erstellen (Spieler 1)', 'Create Room (Player 1)')}</span>
            </button>

            <form onSubmit={handleJoinRoom} className="dock-join-form">
              <input
                type="text"
                maxLength={6}
                value={joinCode}
                onChange={(e) => {
                  setJoinCode(e.target.value.toUpperCase());
                  setError('');
                }}
                placeholder={t('Raum-Code', 'Room Code')}
                className="clean-code-input"
              />
              <button type="submit" className="clean-btn btn-amber">
                <Users size={15} />
                <span>{t('Beitreten', 'Join')}</span>
              </button>
            </form>

            <button
              type="button"
              className="clean-btn btn-ghost"
              onClick={() => onStart(scenario, 'solo', 'p1', 'SOLO')}
              title={t('Alleine testen mit Ansichts-Wechsel', 'Play solo with P1/P2 view toggle')}
            >
              <MonitorSmartphone size={15} />
              <span>{t('Solo testen', 'Solo Test')}</span>
            </button>
          </div>
          {error && <div className="lobby-error">{error}</div>}
        </section>
      </div>
    </div>
  );
};
