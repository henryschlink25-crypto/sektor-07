import React, { useState } from 'react';
import { Radio, ShieldAlert, Users, MonitorSmartphone } from 'lucide-react';
import { PlayerRole, SessionMode } from '../game/types';
import { generateRoomCode } from '../game/sync';

interface LobbyProps {
  initialRoomCode?: string;
  onStart: (mode: SessionMode, role: PlayerRole, roomCode: string) => void;
}

export const Lobby: React.FC<LobbyProps> = ({ initialRoomCode = '', onStart }) => {
  const [joinCode, setJoinCode] = useState(initialRoomCode);
  const [error, setError] = useState('');

  const handleCreateRoom = () => {
    const code = generateRoomCode();
    onStart('online', 'p1', code);
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (cleaned.length < 4) {
      setError('Bitte einen 4-stelligen Raum-Code eingeben.');
      return;
    }
    onStart('online', 'p2', cleaned);
  };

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
          <span>NOT-LOCKDOWN AKTIV · 2-SPIELER KOOP ESCAPE ROOM</span>
        </div>

        <h1 className="lobby-title">SEKTOR 07</h1>
        <p className="lobby-subtitle">GETRENNTE LEITUNGEN</p>

        <p className="lobby-story">
          Ein automatischer Sicherheits-Lockdown hat das Panzerschott zwischen <strong>Leitstand A</strong> und{' '}
          <strong>Leitstand B</strong> verriegelt. Ihr seht völlig unterschiedliche Konsolen – beschreibt euch genau,
          was ihr seht, verschiebt Notizen, legt Schalter um und öffnet gemeinsam das Schott!
        </p>

        <div className="lobby-modes-grid">
          {/* Card 1: Create Online Room (Spieler 1) */}
          <div className="mode-card">
            <div className="mode-icon">
              <Radio size={26} />
            </div>
            <h3>Neuen Raum erstellen</h3>
            <p>
              Du übernimmst <strong>Leitstand A (Spieler 1)</strong> und bekommst einen Raum-Code + Einladungslink für
              deinen Partner.
            </p>
            <button type="button" className="industrial-btn green-btn full-w" onClick={handleCreateRoom}>
              RAUM ERSTELLEN (SPIELER 1)
            </button>
          </div>

          {/* Card 2: Join Room by Code (Spieler 2) */}
          <div className="mode-card">
            <div className="mode-icon">
              <Users size={26} />
            </div>
            <h3>Per Code beitreten</h3>
            <p>
              Du übernimmst <strong>Leitstand B (Spieler 2)</strong>. Funktioniert online per WebRTC oder lokal in
              einem zweiten Browser-Tab.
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

          {/* Card 3: Solo / Local Test Mode */}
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
              onClick={() => onStart('solo', 'p1', 'SOLO')}
            >
              SOLO-TESTMODUS STARTEN
            </button>
          </div>
        </div>

        <div className="lobby-footer-tips">
          <span>💡 Tipp: Zettel, Klemmbretter und Wartungsklappen lassen sich mit der Maus verschieben!</span>
        </div>
      </div>
    </div>
  );
};
