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
import { Lobby, ScenarioId } from './components/Lobby';
import { Player1Console } from './components/Player1Console';
import { Player2Console } from './components/Player2Console';
import { VictoryOverlay } from './components/VictoryOverlay';
import { bunkerAudio } from './game/audio';
import { HINTS } from './game/constants';
import { applyAction, createInitialState } from './game/engine';
import { ConnectionStatus, HybridSyncManager } from './game/sync';
import { GameAction, GameState, PlayerRole, SessionMode } from './game/types';
import { CHRONOS_HINTS } from './chronos/constants';
import { applyChronosAction, createChronosInitialState } from './chronos/engine';
import { Player1Workshop } from './chronos/Player1Workshop';
import { Player2Workshop } from './chronos/Player2Workshop';
import { ChronosAction, ChronosState } from './chronos/types';

type AnyGameState = GameState | ChronosState;
type AnyGameAction = GameAction | ChronosAction;

function isChronosState(s: AnyGameState): s is ChronosState {
  return 'scenario' in s && s.scenario === 'chronos';
}

function formatClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function getStorageKey(scenario: ScenarioId, mode: SessionMode, roomCode: string): string {
  return `sektor07-v2-state-${scenario}-${mode}-${roomCode.toUpperCase()}`;
}

function loadSavedState(scenario: ScenarioId, mode: SessionMode, roomCode: string): AnyGameState | null {
  try {
    const raw = window.sessionStorage.getItem(getStorageKey(scenario, mode, roomCode));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AnyGameState;
    if (scenario === 'chronos' && isChronosState(parsed)) return parsed;
    if (scenario === 'sektor07' && !isChronosState(parsed) && Array.isArray((parsed as GameState).switches)) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function saveState(scenario: ScenarioId, mode: SessionMode, roomCode: string, state: AnyGameState) {
  try {
    window.sessionStorage.setItem(getStorageKey(scenario, mode, roomCode), JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function clearSavedState(scenario: ScenarioId, mode: SessionMode, roomCode: string) {
  try {
    window.sessionStorage.removeItem(getStorageKey(scenario, mode, roomCode));
  } catch {
    // ignore
  }
}

function createFreshState(scenario: ScenarioId): AnyGameState {
  return scenario === 'chronos' ? createChronosInitialState() : createInitialState();
}

function reduceAnyState(scenario: ScenarioId, prev: AnyGameState, action: AnyGameAction): AnyGameState {
  if (scenario === 'chronos' && isChronosState(prev)) {
    return applyChronosAction(prev, action as ChronosAction);
  }
  if (scenario === 'sektor07' && !isChronosState(prev)) {
    return applyAction(prev, action as GameAction);
  }
  return prev;
}

export function App() {
  const initialSession = (() => {
    const params = new URLSearchParams(window.location.search);
    const paramScenario: ScenarioId = params.get('scenario') === 'chronos' ? 'chronos' : 'sektor07';
    const paramMode = params.get('mode');
    const paramRoom = params.get('room')?.toUpperCase() || '';
    const paramRole: PlayerRole | null =
      params.get('role') === 'p2' ? 'p2' : params.get('role') === 'p1' ? 'p1' : null;

    if (paramMode === 'solo') {
      const r = paramRole ?? 'p1';
      return {
        inGame: true,
        scenario: paramScenario,
        mode: 'solo' as SessionMode,
        role: r,
        roomCode: 'SOLO',
        savedState: loadSavedState(paramScenario, 'solo', 'SOLO'),
      };
    }

    if (paramRoom && paramRole) {
      return {
        inGame: true,
        scenario: paramScenario,
        mode: 'online' as SessionMode,
        role: paramRole,
        roomCode: paramRoom,
        savedState: loadSavedState(paramScenario, 'online', paramRoom),
      };
    }

    return {
      inGame: false,
      scenario: paramScenario,
      mode: 'solo' as SessionMode,
      role: 'p1' as PlayerRole,
      roomCode: paramRoom || 'SOLO',
      savedState: null,
    };
  })();

  const [inGame, setInGame] = useState<boolean>(initialSession.inGame);
  const [scenario, setScenario] = useState<ScenarioId>(initialSession.scenario);
  const [mode, setMode] = useState<SessionMode>(initialSession.mode);
  const [role, setRole] = useState<PlayerRole>(initialSession.role);
  const [roomCode, setRoomCode] = useState<string>(initialSession.roomCode);

  const [state, setState] = useState<AnyGameState>(
    () => initialSession.savedState ?? createFreshState(initialSession.scenario)
  );
  const stateRef = useRef<AnyGameState>(state);
  stateRef.current = state;
  const scenarioRef = useRef<ScenarioId>(scenario);
  scenarioRef.current = scenario;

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

  // Sync URL & document title for F5 reload recovery
  useEffect(() => {
    document.title =
      inGame && scenario === 'chronos'
        ? 'ATELIER CHRONOS – Der Uhrwerk-Tresor | 2-Spieler Escape Room'
        : 'SEKTOR 07 & ATELIER CHRONOS | 2-Spieler Escape Rooms';
    if (!inGame) return;
    const query =
      mode === 'solo'
        ? `?scenario=${scenario}&mode=solo&role=${role}`
        : `?scenario=${scenario}&room=${encodeURIComponent(roomCode)}&role=${role}`;
    if (window.location.search !== query) {
      window.history.replaceState({}, '', `${window.location.pathname}${query}`);
    }
  }, [inGame, scenario, mode, role, roomCode]);

  // Persist GameState in sessionStorage
  useEffect(() => {
    if (!inGame) return;
    saveState(scenario, mode, roomCode, state);
  }, [inGame, scenario, mode, roomCode, state]);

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

  // Audio feedback for both rooms
  const playActionSounds = useCallback((prev: AnyGameState, next: AnyGameState, action: AnyGameAction) => {
    if (isChronosState(prev) && isChronosState(next)) {
      const a = action as ChronosAction;
      switch (a.type) {
        case 'STEP_COMBO_DIGIT':
        case 'ADJUST_CLOCK_HOUR':
        case 'ADJUST_CLOCK_MIN':
          bunkerAudio.playDialTick();
          break;
        case 'SUBMIT_COMBO':
          if (!prev.comboSolved && next.comboSolved) bunkerAudio.playPowerUp();
          else if (next.comboErrorAt !== prev.comboErrorAt) bunkerAudio.playError();
          break;
        case 'LOCK_BELL': {
          const prevC = prev.lockedBells.filter(Boolean).length;
          const nextC = next.lockedBells.filter(Boolean).length;
          if (nextC > prevC) {
            bunkerAudio.playChannelLock();
            if (nextC === 3) window.setTimeout(() => bunkerAudio.playHeavyUnlock(), 240);
          } else if (next.bellErrorAt !== prev.bellErrorAt) {
            bunkerAudio.playError();
          }
          break;
        }
        case 'MOVE_MAZE':
          if (next.mazeTrapAt !== prev.mazeTrapAt) {
            bunkerAudio.playError();
          } else if (next.mazeSolved && !prev.mazeSolved) {
            bunkerAudio.playHeavyUnlock();
          } else if (next.collectedSeals > prev.collectedSeals) {
            bunkerAudio.playChannelLock();
          } else {
            bunkerAudio.playSwitch(true);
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
        case 'TURN_FINAL_KEY':
          bunkerAudio.playSwitch(true);
          if (prev.phase !== 'escaped' && next.phase === 'escaped') bunkerAudio.playHeavyUnlock();
          break;
        case 'SYNC_FULL_STATE':
          if (prev.phase !== 'escaped' && next.phase === 'escaped') bunkerAudio.playHeavyUnlock();
          break;
      }
      return;
    }

    if (!isChronosState(prev) && !isChronosState(next)) {
      const a = action as GameAction;
      switch (a.type) {
        case 'TOGGLE_SWITCH':
          bunkerAudio.playSwitch(next.switches[a.index]);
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
            if (nextCount === 3) window.setTimeout(() => bunkerAudio.playHeavyUnlock(), 240);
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
          if (prev.phase !== 'escaped' && next.phase === 'escaped') bunkerAudio.playHeavyUnlock();
          break;
        case 'SYNC_FULL_STATE':
          if (prev.phase !== 'escaped' && next.phase === 'escaped') bunkerAudio.playHeavyUnlock();
          break;
      }
    }
  }, []);

  const syncRef = useRef<HybridSyncManager<AnyGameState, AnyGameAction> | null>(null);

  const handleRemoteAction = useCallback(
    (action: AnyGameAction) => {
      const isFinalAction =
        action.type === 'PRESS_FINAL_BUTTON' || action.type === 'TURN_FINAL_KEY';

      if (mode === 'online' && role === 'p1' && isFinalAction) {
        const prev = stateRef.current;
        const authoritativeAction = { ...action, authoritativelyEvaluated: true } as AnyGameAction;
        const next = reduceAnyState(scenarioRef.current, prev, authoritativeAction);
        stateRef.current = next;
        setState(next);
        playActionSounds(prev, next, authoritativeAction);
        syncRef.current?.broadcastFullState(next);
        return;
      }

      setState((prev) => {
        const next = reduceAnyState(scenarioRef.current, prev, action);
        playActionSounds(prev, next, action);
        return next;
      });
    },
    [mode, role, playActionSounds]
  );

  const handleRemoteFullState = useCallback(
    (remoteState: AnyGameState, remoteScenario?: string) => {
      const detectedScenario: ScenarioId =
        remoteScenario === 'chronos' || isChronosState(remoteState) ? 'chronos' : 'sektor07';
      if (detectedScenario !== scenarioRef.current) {
        scenarioRef.current = detectedScenario;
        setScenario(detectedScenario);
      }
      setState((prev) => {
        if (prev.phase !== 'escaped' && remoteState.phase === 'escaped') {
          bunkerAudio.playHeavyUnlock();
        }
        return remoteState;
      });
    },
    []
  );

  useEffect(() => {
    if (!inGame || mode !== 'online') {
      syncRef.current?.destroy();
      syncRef.current = null;
      setConnStatus('solo');
      return;
    }

    const mgr = new HybridSyncManager<AnyGameState, AnyGameAction>(
      roomCode,
      role,
      () => stateRef.current,
      () => scenarioRef.current,
      handleRemoteAction,
      handleRemoteFullState,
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
  }, [inGame, mode, roomCode, role, handleRemoteAction, handleRemoteFullState]);

  const dispatch = useCallback(
    (action: AnyGameAction) => {
      const isFinalAction =
        action.type === 'PRESS_FINAL_BUTTON' || action.type === 'TURN_FINAL_KEY';

      if (mode === 'online' && isFinalAction) {
        if (role === 'p1') {
          const prev = stateRef.current;
          const hostAction = { ...action, authoritativelyEvaluated: true } as AnyGameAction;
          const next = reduceAnyState(scenarioRef.current, prev, hostAction);
          stateRef.current = next;
          setState(next);
          playActionSounds(prev, next, hostAction);
          syncRef.current?.broadcastFullState(next);
        } else {
          const prev = stateRef.current;
          const guestLocalAction = { ...action, authoritativelyEvaluated: false } as AnyGameAction;
          const next = reduceAnyState(scenarioRef.current, prev, guestLocalAction);
          stateRef.current = next;
          setState(next);
          playActionSounds(prev, next, guestLocalAction);
          syncRef.current?.broadcastAction({ ...action, authoritativelyEvaluated: true } as AnyGameAction);
        }
        return;
      }

      setState((prev) => {
        const next = reduceAnyState(scenarioRef.current, prev, action);
        playActionSounds(prev, next, action);
        return next;
      });
      if (mode === 'online' && syncRef.current) {
        syncRef.current.broadcastAction(action);
      }
    },
    [mode, role, playActionSounds]
  );

  const handleStart = (
    nextScenario: ScenarioId,
    nextMode: SessionMode,
    nextRole: PlayerRole,
    nextCode: string
  ) => {
    const fresh = createFreshState(nextScenario);
    scenarioRef.current = nextScenario;
    setScenario(nextScenario);
    setMode(nextMode);
    setRole(nextRole);
    setRoomCode(nextCode);
    setState(fresh);
    saveState(nextScenario, nextMode, nextCode, fresh);
    setInGame(true);
  };

  const handleLeaveLobby = () => {
    syncRef.current?.destroy();
    syncRef.current = null;
    clearSavedState(scenario, mode, roomCode);
    setInGame(false);
    setShowHints(false);
    setInspectModal(null);
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const copyInviteLink = () => {
    const partnerRole: PlayerRole = role === 'p1' ? 'p2' : 'p1';
    const inviteUrl = `${window.location.origin}${window.location.pathname}?scenario=${scenario}&room=${roomCode}&role=${partnerRole}`;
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
    return (
      <Lobby
        initialScenario={scenario}
        initialRoomCode={initialSession.roomCode === 'SOLO' ? '' : initialSession.roomCode}
        onStart={handleStart}
      />
    );
  }

  const isChronos = scenario === 'chronos';
  const p1Label = isChronos ? 'WERKBANK A (S1)' : 'LEITSTAND A (S1)';
  const p2Label = isChronos ? 'WERKBANK B (S2)' : 'LEITSTAND B (S2)';
  const elapsedMs = (state.escapedAt ?? now) - state.startedAt;
  const partnerActiveRecently =
    mode === 'online' &&
    state.lastPartnerRole !== null &&
    state.lastPartnerRole !== role &&
    state.lastPartnerActionAt !== null &&
    now - state.lastPartnerActionAt < 2500;

  return (
    <div className="app-shell">
      <header className="top-hud">
        <div className="hud-left">
          <div className="hud-logo">{isChronos ? 'ATELIER CHRONOS' : 'SEKTOR 07'}</div>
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
                {p1Label}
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
                {p2Label}
              </button>
            </div>
          ) : (
            <div className="online-bar">
              <span className="role-chip">
                {role === 'p1' ? `SPIELER 1 · ${p1Label.replace(' (S1)', '')}` : `SPIELER 2 · ${p2Label.replace(' (S2)', '')}`}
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
            {isChronos && isChronosState(state) ? (
              role === 'p1' ? (
                <Player1Workshop
                  state={state}
                  scale={scale}
                  isSolo={mode === 'solo'}
                  resetSignal={resetLayoutSignal}
                  dispatch={(a) => dispatch(a)}
                />
              ) : (
                <Player2Workshop
                  state={state}
                  scale={scale}
                  isSolo={mode === 'solo'}
                  resetSignal={resetLayoutSignal}
                  modalOpen={showHints || inspectModal !== null}
                  dispatch={(a) => dispatch(a)}
                />
              )
            ) : !isChronosState(state) ? (
              role === 'p1' ? (
                <Player1Console
                  state={state}
                  scale={scale}
                  isSolo={mode === 'solo'}
                  resetSignal={resetLayoutSignal}
                  dispatch={(a) => dispatch(a)}
                  onInspect={(title, content) => setInspectModal({ title, content })}
                />
              ) : (
                <Player2Console
                  state={state}
                  scale={scale}
                  isSolo={mode === 'solo'}
                  resetSignal={resetLayoutSignal}
                  modalOpen={showHints || inspectModal !== null}
                  dispatch={(a) => dispatch(a)}
                />
              )
            ) : null}
          </div>
        </div>
      </main>

      {showHints && (
        <HintModal
          phase={state.phase}
          unlockedHintTier={state.unlockedHintTier}
          hints={isChronos ? CHRONOS_HINTS : HINTS}
          modalTitle={isChronos ? 'MEISTER-NOTIZBUCH · HINWEISE' : 'FUNK-HANDBUCH · HINWEISE'}
          onUnlockHint={(phaseNum) => dispatch({ type: 'UNLOCK_HINT', phase: phaseNum, by: role })}
          onClose={() => setShowHints(false)}
        />
      )}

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

      {state.phase === 'escaped' && (
        <VictoryOverlay
          scenario={scenario}
          startedAt={state.startedAt}
          escapedAt={state.escapedAt}
          hintsUsed={state.hintsUsed}
          onReset={() => dispatch({ type: 'RESET_GAME' })}
          onBackToLobby={handleLeaveLobby}
        />
      )}
    </div>
  );
}

export default App;
