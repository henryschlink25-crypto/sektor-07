import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Copy,
  Check,
  LayoutGrid,
  Lightbulb,
  LogOut,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { HintModal } from './components/HintModal';
import { Lobby } from './components/Lobby';
import { Player1Console } from './components/Player1Console';
import { Player2Console } from './components/Player2Console';
import { VictoryOverlay } from './components/VictoryOverlay';
import { bunkerAudio } from './game/audio';
import { applyAction, createInitialState } from './game/engine';
import { ConnectionStatus, HybridSyncManager } from './game/sync';
import { GameAction, GameState, PlayerRole, SessionMode } from './game/types';

function formatClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function getStorageKey(mode: SessionMode, roomCode: string): string {
  return `sektor07-v15-state-${mode}-${roomCode.toUpperCase()}`;
}

function loadSavedState(mode: SessionMode, roomCode: string): GameState | null {
  try {
    const raw = window.sessionStorage.getItem(getStorageKey(mode, roomCode));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (parsed && Array.isArray(parsed.switches) && Array.isArray(parsed.lockedChannels)) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function saveState(mode: SessionMode, roomCode: string, state: GameState) {
  try {
    window.sessionStorage.setItem(getStorageKey(mode, roomCode), JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function clearSavedState(mode: SessionMode, roomCode: string) {
  try {
    window.sessionStorage.removeItem(getStorageKey(mode, roomCode));
  } catch {
    // ignore
  }
}

export function App() {
  // Parse URL params (?room=XXXX&role=p2 OR ?mode=solo&role=p1) so F5 reload preserves session & progress
  const initialSession = (() => {
    const params = new URLSearchParams(window.location.search);
    const paramMode = params.get('mode');
    const paramRoom = params.get('room')?.toUpperCase() || '';
    const paramRole: PlayerRole | null =
      params.get('role') === 'p2' ? 'p2' : params.get('role') === 'p1' ? 'p1' : null;

    if (paramMode === 'solo') {
      const r = paramRole ?? 'p1';
      return {
        inGame: true,
        mode: 'solo' as SessionMode,
        role: r,
        roomCode: 'SOLO',
        savedState: loadSavedState('solo', 'SOLO'),
      };
    }

    if (paramRoom && paramRole) {
      return {
        inGame: true,
        mode: 'online' as SessionMode,
        role: paramRole,
        roomCode: paramRoom,
        savedState: loadSavedState('online', paramRoom),
      };
    }

    return {
      inGame: false,
      mode: 'solo' as SessionMode,
      role: 'p1' as PlayerRole,
      roomCode: paramRoom || 'SOLO',
      savedState: null,
    };
  })();

  const [inGame, setInGame] = useState<boolean>(initialSession.inGame);
  const [mode, setMode] = useState<SessionMode>(initialSession.mode);
  const [role, setRole] = useState<PlayerRole>(initialSession.role);
  const [roomCode, setRoomCode] = useState<string>(initialSession.roomCode);

  const [state, setState] = useState<GameState>(() => initialSession.savedState ?? createInitialState());
  const stateRef = useRef<GameState>(state);
  stateRef.current = state;

  const [connStatus, setConnStatus] = useState<ConnectionStatus>(
    initialSession.inGame && initialSession.mode === 'online' ? 'connecting' : 'solo'
  );
  const [connDetail, setConnDetail] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [muted, setMuted] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [resetLayoutSignal, setResetLayoutSignal] = useState(0);
  const [inspectModal, setInspectModal] = useState<{ title: string; content: React.ReactNode } | null>(null);
  const [now, setNow] = useState(() => Date.now());

  // Keep URL synchronized with current session so browser refresh (F5) returns straight to the game
  useEffect(() => {
    if (!inGame) return;
    const query =
      mode === 'solo'
        ? `?mode=solo&role=${role}`
        : `?room=${encodeURIComponent(roomCode)}&role=${role}`;
    if (window.location.search !== query) {
      window.history.replaceState({}, '', `${window.location.pathname}${query}`);
    }
  }, [inGame, mode, role, roomCode]);

  // Persist current GameState into sessionStorage on every state transition
  useEffect(() => {
    if (!inGame) return;
    saveState(mode, roomCode, state);
  }, [inGame, mode, roomCode, state]);

  // Responsive 1280x720 stage scaling
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = stageContainerRef.current;
    if (!el) return;
    const updateScale = () => {
      const rect = el.getBoundingClientRect();
      const s = Math.min((rect.width - 16) / 1280, (rect.height - 16) / 720, 1.35);
      setScale(Math.max(0.35, s));
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, [inGame]);

  // Live clock tick
  useEffect(() => {
    if (!inGame || state.phase === 'escaped') return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [inGame, state.phase]);

  // Sound feedback helper comparing previous vs next state
  const playActionSounds = useCallback((prev: GameState, next: GameState, action: GameAction) => {
    switch (action.type) {
      case 'TOGGLE_SWITCH':
        bunkerAudio.playSwitch(next.switches[action.index]);
        break;
      case 'SUBMIT_POWER':
        if (!prev.powerRestored && next.powerRestored) bunkerAudio.playPowerUp();
        else if (next.powerErrorAt !== prev.powerErrorAt) bunkerAudio.playError();
        break;
      case 'SET_RADIO_FREQ':
        bunkerAudio.playDialTick();
        break;
      case 'LOCK_CHANNEL': {
        const prevCount = prev.lockedChannels.filter(Boolean).length;
        const nextCount = next.lockedChannels.filter(Boolean).length;
        if (nextCount > prevCount) {
          bunkerAudio.playChannelLock();
          if (nextCount === 3) {
            window.setTimeout(() => bunkerAudio.playHeavyUnlock(), 240);
          }
        } else if (next.lockErrorAt !== prev.lockErrorAt) {
          bunkerAudio.playError();
        }
        break;
      }
      case 'CONNECT_CABLE':
      case 'DISCONNECT_CABLE':
        bunkerAudio.playCablePlug();
        if (!prev.patchSolved && next.patchSolved) {
          window.setTimeout(() => bunkerAudio.playHeavyUnlock(), 180);
        }
        break;
      case 'PRESS_CODE_KEY':
      case 'BACKSPACE_CODE':
      case 'CLEAR_CODE':
        bunkerAudio.playTypewriterKey();
        break;
      case 'SUBMIT_CODE':
        if (!prev.codeSolved && next.codeSolved) bunkerAudio.playHeavyUnlock();
        else if (next.codeErrorAt !== prev.codeErrorAt) bunkerAudio.playError();
        break;
      case 'PRESS_FINAL_BUTTON':
        bunkerAudio.playSwitch(true);
        if (prev.phase !== 'escaped' && next.phase === 'escaped') {
          bunkerAudio.playHeavyUnlock();
        }
        break;
      case 'SYNC_FULL_STATE':
        if (prev.phase !== 'escaped' && next.phase === 'escaped') {
          bunkerAudio.playHeavyUnlock();
        }
        break;
      default:
        break;
    }
  }, []);

  // Hybrid Sync Manager ref
  const syncRef = useRef<HybridSyncManager | null>(null);

  const handleRemoteAction = useCallback(
    (action: GameAction) => {
      // Host (p1) is authoritative for PRESS_FINAL_BUTTON to avoid clock-skew split-brain
      if (mode === 'online' && role === 'p1' && action.type === 'PRESS_FINAL_BUTTON') {
        const prev = stateRef.current;
        const authoritativeAction: GameAction = { ...action, authoritativelyEvaluated: true };
        const next = applyAction(prev, authoritativeAction);
        stateRef.current = next;
        setState(next);
        playActionSounds(prev, next, authoritativeAction);
        syncRef.current?.broadcastFullState(next);
        return;
      }

      setState((prev) => {
        const next = applyAction(prev, action);
        playActionSounds(prev, next, action);
        return next;
      });
    },
    [mode, role, playActionSounds]
  );

  useEffect(() => {
    if (!inGame || mode !== 'online') {
      syncRef.current?.destroy();
      syncRef.current = null;
      setConnStatus('solo');
      return;
    }

    const mgr = new HybridSyncManager(
      roomCode,
      role,
      () => stateRef.current,
      handleRemoteAction,
      (status, detail) => {
        setConnStatus(status);
        if (detail) setConnDetail(detail);
      }
    );
    syncRef.current = mgr;

    return () => {
      mgr.destroy();
      syncRef.current = null;
    };
  }, [inGame, mode, roomCode, role, handleRemoteAction]);

  const dispatch = useCallback(
    (action: GameAction) => {
      // Special host-authoritative handling for online finale button
      if (mode === 'online' && action.type === 'PRESS_FINAL_BUTTON') {
        if (role === 'p1') {
          const prev = stateRef.current;
          const hostAction: GameAction = { ...action, authoritativelyEvaluated: true };
          const next = applyAction(prev, hostAction);
          stateRef.current = next;
          setState(next);
          playActionSounds(prev, next, hostAction);
          syncRef.current?.broadcastFullState(next);
        } else {
          // Guest optimistically arms its own button locally, lets Host evaluate victory
          const prev = stateRef.current;
          const guestLocalAction: GameAction = { ...action, authoritativelyEvaluated: false };
          const next = applyAction(prev, guestLocalAction);
          stateRef.current = next;
          setState(next);
          playActionSounds(prev, next, guestLocalAction);
          syncRef.current?.broadcastAction({ ...action, authoritativelyEvaluated: true });
        }
        return;
      }

      setState((prev) => {
        const next = applyAction(prev, action);
        playActionSounds(prev, next, action);
        return next;
      });
      if (mode === 'online' && syncRef.current) {
        syncRef.current.broadcastAction(action);
      }
    },
    [mode, role, playActionSounds]
  );

  const handleStart = (nextMode: SessionMode, nextRole: PlayerRole, nextCode: string) => {
    const fresh = createInitialState();
    setMode(nextMode);
    setRole(nextRole);
    setRoomCode(nextCode);
    setState(fresh);
    saveState(nextMode, nextCode, fresh);
    setInGame(true);
  };

  const handleLeaveLobby = () => {
    syncRef.current?.destroy();
    syncRef.current = null;
    clearSavedState(mode, roomCode);
    setInGame(false);
    setShowHints(false);
    setInspectModal(null);
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const copyInviteLink = () => {
    const partnerRole: PlayerRole = role === 'p1' ? 'p2' : 'p1';
    const inviteUrl = `${window.location.origin}${window.location.pathname}?room=${roomCode}&role=${partnerRole}`;
    navigator.clipboard?.writeText(inviteUrl).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const toggleMute = () => {
    bunkerAudio.muted = !muted;
    setMuted(!muted);
  };

  const handleResetNotes = () => {
    bunkerAudio.playPaper();
    setResetLayoutSignal((n) => n + 1);
  };

  if (!inGame) {
    return <Lobby initialRoomCode={initialSession.roomCode === 'SOLO' ? '' : initialSession.roomCode} onStart={handleStart} />;
  }

  const elapsedMs = (state.escapedAt ?? now) - state.startedAt;
  const partnerActiveRecently =
    mode === 'online' &&
    state.lastPartnerRole !== null &&
    state.lastPartnerRole !== role &&
    state.lastPartnerActionAt !== null &&
    now - state.lastPartnerActionAt < 2500;

  return (
    <div className="app-shell">
      {/* =========================================================
          TOP INDUSTRIAL HUD BAR
         ========================================================= */}
      <header className="top-hud">
        <div className="hud-left">
          <div className="hud-logo">SEKTOR 07</div>
          <div className="phase-stepper" title="Aktuelle Rätsel-Phase">
            {[1, 2, 3, 4].map((p) => {
              const current = state.phase === 'escaped' ? 5 : state.phase;
              const status = current > p ? 'done' : current === p ? 'active' : 'todo';
              return (
                <span key={p} className={`phase-dot ${status}`}>
                  P{p}
                </span>
              );
            })}
          </div>
        </div>

        <div className="hud-center">
          {mode === 'solo' ? (
            <div className="solo-switcher">
              <button
                type="button"
                className={`switch-view-btn ${role === 'p1' ? 'is-active' : ''}`}
                onClick={() => setRole('p1')}
              >
                LEITSTAND A (S1)
              </button>
              <button
                type="button"
                className="swap-icon-btn"
                onClick={() => setRole((r) => (r === 'p1' ? 'p2' : 'p1'))}
                title="Zwischen Spieler 1 und Spieler 2 wechseln"
              >
                <ArrowLeftRight size={15} />
              </button>
              <button
                type="button"
                className={`switch-view-btn ${role === 'p2' ? 'is-active' : ''}`}
                onClick={() => setRole('p2')}
              >
                LEITSTAND B (S2)
              </button>
            </div>
          ) : (
            <div className="online-bar">
              <span className="role-chip">
                {role === 'p1' ? 'SPIELER 1 · LEITSTAND A' : 'SPIELER 2 · LEITSTAND B'}
              </span>
              <span className="room-code-chip">RAUM: {roomCode}</span>
              <button
                type="button"
                className="copy-link-btn"
                onClick={copyInviteLink}
                title="Einladungslink für Partner kopieren"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'LINK KOPIERT!' : 'EINLADUNGSLINK'}</span>
              </button>
              <span
                className={`conn-badge status-${connStatus}`}
                title={connDetail || 'Verbindungsstatus'}
              >
                {connStatus === 'connected' || connStatus === 'local-tab' ? (
                  <Wifi size={14} />
                ) : (
                  <WifiOff size={14} />
                )}
                <span>
                  {connStatus === 'connected'
                    ? 'ONLINE'
                    : connStatus === 'local-tab'
                      ? 'TAB-SYNC'
                      : connStatus === 'waiting'
                        ? 'WARTE AUF S2…'
                        : connStatus === 'connecting'
                          ? 'VERBINDE…'
                          : 'LOKAL-SYNC'}
                </span>
              </span>
              {partnerActiveRecently && <span className="partner-ping">⚡ PARTNER AKTIV</span>}
            </div>
          )}
        </div>

        <div className="hud-right">
          <div className="hud-timer">{formatClock(elapsedMs)}</div>
          <button
            type="button"
            className="hud-btn"
            onClick={handleResetNotes}
            title="Alle verschobenen Zettel & Klappen auf Startposition zurücksetzen"
          >
            <LayoutGrid size={15} />
            <span>AUFRÄUMEN</span>
          </button>
          <button type="button" className="hud-btn hint-btn" onClick={() => setShowHints(true)}>
            <Lightbulb size={15} />
            <span>HINWEISE</span>
          </button>
          <button
            type="button"
            className="hud-btn icon-only"
            onClick={toggleMute}
            title={muted ? 'Ton einschalten' : 'Stumm schalten'}
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <button type="button" className="hud-btn icon-only" onClick={handleLeaveLobby} title="Zur Lobby">
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* =========================================================
          SCALED 16:9 BUNKER CONSOLE STAGE
         ========================================================= */}
      <main className="stage-viewport" ref={stageContainerRef}>
        <div
          className="stage-scale-box"
          style={{
            width: `${1280 * scale}px`,
            height: `${720 * scale}px`,
          }}
        >
          <div
            className="stage-inner"
            style={{
              transform: `scale(${scale})`,
            }}
          >
            {role === 'p1' ? (
              <Player1Console
                state={state}
                scale={scale}
                isSolo={mode === 'solo'}
                resetSignal={resetLayoutSignal}
                dispatch={dispatch}
                onInspect={(title, content) => setInspectModal({ title, content })}
              />
            ) : (
              <Player2Console
                state={state}
                scale={scale}
                isSolo={mode === 'solo'}
                resetSignal={resetLayoutSignal}
                modalOpen={showHints || inspectModal !== null}
                dispatch={dispatch}
              />
            )}
          </div>
        </div>
      </main>

      {/* Hint Drawer Modal */}
      {showHints && (
        <HintModal
          state={state}
          onUnlockHint={(phaseNum) => dispatch({ type: 'UNLOCK_HINT', phase: phaseNum, by: role })}
          onClose={() => setShowHints(false)}
        />
      )}

      {/* Inspect / Zoom Modal */}
      {inspectModal && (
        <div className="modal-backdrop" onClick={() => setInspectModal(null)}>
          <div className="modal-panel inspect-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{inspectModal.title}</h2>
              <button
                type="button"
                className="icon-close-btn"
                onClick={() => setInspectModal(null)}
                aria-label="Schließen"
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">{inspectModal.content}</div>
          </div>
        </div>
      )}

      {/* Victory Finale Modal */}
      {state.phase === 'escaped' && (
        <VictoryOverlay
          state={state}
          onReset={() => dispatch({ type: 'RESET_GAME' })}
          onBackToLobby={handleLeaveLobby}
        />
      )}
    </div>
  );
}

export default App;
