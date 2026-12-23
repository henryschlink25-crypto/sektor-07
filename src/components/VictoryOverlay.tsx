import React from 'react';
import { CheckCircle2, RotateCcw, Home } from 'lucide-react';
import { GameState } from '../game/types';

interface VictoryOverlayProps {
  state: GameState;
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
  state,
  onReset,
  onBackToLobby,
}) => {
  const elapsed = (state.escapedAt ?? Date.now()) - state.startedAt;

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
        <div className="victory-tag">LOCKDOWN AUFGEHOBEN · PANZERSCHOTT GEÖFFNET</div>
        <h2>AUSBRUCH AUS SEKTOR 07 GELUNGEN!</h2>
        <p className="victory-sub">
          Mit starker Kommunikation habt ihr Notstrom, Kurzwellen-Funk, Patchfeld und Codeschloss gemeinsam gemeistert.
        </p>

        <div className="victory-stats">
          <div className="stat-box">
            <span>GESAMTZEIT</span>
            <strong>{formatDuration(elapsed)}</strong>
          </div>
          <div className="stat-box">
            <span>GENUTZTE HINWEISE</span>
            <strong>{state.hintsUsed}</strong>
          </div>
          <div className="stat-box">
            <span>CODEWORT</span>
            <strong>ANKER</strong>
          </div>
        </div>

        <div className="victory-actions">
          <button type="button" className="industrial-btn green-btn" onClick={onReset}>
            <RotateCcw size={16} /> NOCHMAL SPIELEN
          </button>
          <button type="button" className="industrial-btn slate-btn" onClick={onBackToLobby}>
            <Home size={16} /> ZUR LOBBY
          </button>
        </div>
      </div>
    </div>
  );
};
