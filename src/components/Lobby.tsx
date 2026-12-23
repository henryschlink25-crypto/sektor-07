import React, { useState } from 'react';
import { Radio, ShieldAlert, Users, MonitorSmartphone } from 'lucide-react';
import { PlayerRole, SessionMode } from '../game/types';
import { generateRoomCode } from '../game/sync';

export type ScenarioId = 'sektor07' | 'chronos' | 'lab13' | 'nocturne' | 'abyss';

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
      setError('Bitte einen 4-stelligen Raum-Code eingeben.');
      return;
    }
    onStart(scenario, 'online', 'p2', cleaned);
  };

  const meta =
    scenario === 'abyss'
      ? { title: 'ABYSS-9', sub: 'TIEFSEE-U-BOOT · 3 WÄNDE & 8 RÄTSEL', p1: 'Brücke (3 Wände)', p2: 'Maschinenraum (3 Wände)' }
      : scenario === 'nocturne'
        ? { title: 'VILLA NOCTURNE', sub: 'EXPERTEN-ARBEITSZIMMER (NICHT-LINEAR)', p1: 'Tisch West', p2: 'Tisch Ost' }
        : scenario === 'lab13'
          ? { title: 'LABOR 13', sub: 'QUARANTÄNE-SCHLEUSE', p1: 'Kammer A', p2: 'Kammer B' }
          : scenario === 'chronos'
            ? { title: 'ATELIER CHRONOS', sub: 'DER UHRWERK-TRESOR', p1: 'Werkbank A', p2: 'Werkbank B' }
            : { title: 'SEKTOR 07', sub: 'GETRENNTE LEITUNGEN', p1: 'Leitstand A', p2: 'Leitstand B' };

  return (
    <div className="lobby-screen">
      <div className="lobby-vignette" />
      <div className="lobby-card">
        <div className="panel-screw tl" />
        <div className="panel-screw tr" />
        <div className="panel-screw bl" />
        <div className="panel-screw br" />

        <div className="lobby-badge">
          <ShieldAlert size={16} />
          <span>2-SPIELER KOOP ESCAPE ROOMS · ASYMMETRISCHE BILDSCHIRME</span>
        </div>

        <h1 className="lobby-title">{meta.title}</h1>
        <p className="lobby-subtitle">{meta.sub}</p>

        {/* 5-Room Selector */}
        <div className="scenario-picker five-rooms" role="radiogroup" aria-label="Escape Room wählen">
          <button
            type="button"
            className={`scenario-card ${scenario === 'sektor07' ? 'is-selected' : ''}`}
            onClick={() => setScenario('sektor07')}
          >
            <div className="scenario-top">
              <span className="scenario-tag">RAUM 1 · BUNKER</span>
              <span className="scenario-diff">Einstieg</span>
            </div>
            <strong>SEKTOR 07</strong>
            <span className="scenario-desc">Schalter, Lampen, Kurzwellen-Funk &amp; Patchfeld.</span>
          </button>

          <button
            type="button"
            className={`scenario-card ${scenario === 'chronos' ? 'is-selected' : ''}`}
            onClick={() => setScenario('chronos')}
          >
            <div className="scenario-top">
              <span className="scenario-tag">RAUM 2 · WERKSTATT</span>
              <span className="scenario-diff">Mittel</span>
            </div>
            <strong>ATELIER CHRONOS</strong>
            <span className="scenario-desc">Spielkarten, Astro-Uhr, 4×4-Labyrinth &amp; römische Chiffre.</span>
          </button>

          <button
            type="button"
            className={`scenario-card ${scenario === 'lab13' ? 'is-selected' : ''}`}
            onClick={() => setScenario('lab13')}
          >
            <div className="scenario-top">
              <span className="scenario-tag">RAUM 3 · FORENSIK</span>
              <span className="scenario-diff">Mittel</span>
            </div>
            <strong>LABOR 13</strong>
            <span className="scenario-desc">Material-Schleuse, 3D-Umdrehen &amp; bewegliche UV-Lampe.</span>
          </button>

          <button
            type="button"
            className={`scenario-card is-expert ${scenario === 'nocturne' ? 'is-selected' : ''}`}
            onClick={() => setScenario('nocturne')}
          >
            <div className="scenario-top">
              <span className="scenario-tag">RAUM 4 · EXPERTE ★</span>
              <span className="scenario-diff">~15–25 Min.</span>
            </div>
            <strong>VILLA NOCTURNE</strong>
            <span className="scenario-desc">Nicht-linear: 4 Siegel, Logikgitter, XNOR-Overlay &amp; Caesar-Chiffre.</span>
          </button>

          <button
            type="button"
            className={`scenario-card is-abyss ${scenario === 'abyss' ? 'is-selected' : ''}`}
            onClick={() => setScenario('abyss')}
          >
            <div className="scenario-top">
              <span className="scenario-tag">RAUM 5 · NEU · GROSSES KAPITEL ★★</span>
              <span className="scenario-diff">35–50 Min. · 3 Wände · 8 Rätsel</span>
            </div>
            <strong>ABYSS-9 (TIEFSEE-U-BOOT)</strong>
            <span className="scenario-desc">
              3 Ansichten pro Spieler (← Links | Mitte | Rechts →): Ventil-Gleichungssystem, Logik-Gatter, echtes Audio-Morse-Hydrophon, Cardan-Lochgitter per Rohrpost, Pigpen-Code, 5×5-Sonar, Trimm-Balance &amp; Meta-Finale!
            </span>
          </button>
        </div>

        <div className="lobby-modes-grid">
          <div className="mode-card">
            <div className="mode-icon">
              <Radio size={26} />
            </div>
            <h3>Neuen Raum erstellen</h3>
            <p>
              Du übernimmst <strong>{meta.p1} (Spieler 1)</strong> und bekommst einen Raum-Code + Einladungslink für
              deinen Partner.
            </p>
            <button type="button" className="industrial-btn green-btn full-w" onClick={handleCreateRoom}>
              RAUM ERSTELLEN (SPIELER 1)
            </button>
          </div>

          <div className="mode-card">
            <div className="mode-icon">
              <Users size={26} />
            </div>
            <h3>Per Code beitreten</h3>
            <p>
              Du übernimmst <strong>{meta.p2} (Spieler 2)</strong>. Der Raum des Hosts wird beim Verbinden automatisch
              geladen!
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
                placeholder="CODE (z.B. S7K4)"
                className="code-input-field"
              />
              <button type="submit" className="industrial-btn amber-btn">
                BEITRETEN
              </button>
            </form>
            {error && <div className="lobby-error">{error}</div>}
          </div>

          <div className="mode-card mode-solo">
            <div className="mode-icon">
              <MonitorSmartphone size={26} />
            </div>
            <h3>Lokal testen (Wechsel-Modus)</h3>
            <p>
              Alleine ausprobieren oder gemeinsam an einem Bildschirm: Schalte oben jederzeit per Klick zwischen{' '}
              <strong>Spieler 1</strong> und <strong>Spieler 2</strong> um.
            </p>
            <button
              type="button"
              className="industrial-btn slate-btn full-w"
              onClick={() => onStart(scenario, 'solo', 'p1', 'SOLO')}
            >
              SOLO-TESTMODUS STARTEN
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
