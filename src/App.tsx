import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BellRing,
  Copy,
  Check,
  LayoutGrid,
  Lightbulb,
  LogOut,
  Radio,
  StickyNote,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { HintModal } from './components/HintModal';
import { IntroBriefing } from './components/IntroBriefing';
import { Lobby, ScenarioId } from './components/Lobby';
import { Player1Console } from './components/Player1Console';
import { Player2Console } from './components/Player2Console';
import { Scratchpad } from './components/Scratchpad';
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
import { LAB13_HINTS } from './lab13/constants';
import { applyLab13Action, createLab13InitialState } from './lab13/engine';
import { Player1Lab } from './lab13/Player1Lab';
import { Player2Lab } from './lab13/Player2Lab';
import { Lab13Action, Lab13State } from './lab13/types';
import { NOCTURNE_HINTS } from './nocturne/constants';
import { applyNocturneAction, createNocturneInitialState } from './nocturne/engine';
import { Player1Nocturne } from './nocturne/Player1Nocturne';
import { Player2Nocturne } from './nocturne/Player2Nocturne';
import { NocturneAction, NocturneState } from './nocturne/types';
import { ABYSS_HINTS, ABYSS_TOPIC_LABELS } from './abyss/constants';
import { applyAbyssAction, countSolvedSystems, createAbyssInitialState } from './abyss/engine';
import { Player1Abyss } from './abyss/Player1Abyss';
import { Player2Abyss } from './abyss/Player2Abyss';
import { AbyssAction, AbyssState } from './abyss/types';

type AnyGameState = GameState | ChronosState | Lab13State | NocturneState | AbyssState;
type AnyGameAction = GameAction | ChronosAction | Lab13Action | NocturneAction | AbyssAction;

function isChronosState(s: AnyGameState): s is ChronosState {
  return 'scenario' in s && s.scenario === 'chronos';
}
function isLab13State(s: AnyGameState): s is Lab13State {
  return 'scenario' in s && s.scenario === 'lab13';
}
function isNocturneState(s: AnyGameState): s is NocturneState {
  return 'scenario' in s && s.scenario === 'nocturne';
}
function isAbyssState(s: AnyGameState): s is AbyssState {
  return 'scenario' in s && s.scenario === 'abyss';
}

function formatClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function getStorageKey(scenario: ScenarioId, mode: SessionMode, roomCode: string): string {
  return `sektor07-v5-state-${scenario}-${mode}-${roomCode.toUpperCase()}`;
}

function loadSavedState(scenario: ScenarioId, mode: SessionMode, roomCode: string): AnyGameState | null {
  try {
    const raw = window.sessionStorage.getItem(getStorageKey(scenario, mode, roomCode));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AnyGameState;
    if (scenario === 'abyss' && isAbyssState(parsed)) return parsed;
    if (scenario === 'nocturne' && isNocturneState(parsed)) return parsed;
    if (scenario === 'lab13' && isLab13State(parsed)) return parsed;
    if (scenario === 'chronos' && isChronosState(parsed)) return parsed;
    if (
      scenario === 'sektor07' &&
      !isChronosState(parsed) &&
      !isLab13State(parsed) &&
      !isNocturneState(parsed) &&
      !isAbyssState(parsed) &&
      Array.isArray((parsed as GameState).switches)
    ) {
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
  if (scenario === 'abyss') return createAbyssInitialState();
  if (scenario === 'nocturne') return createNocturneInitialState();
  if (scenario === 'lab13') return createLab13InitialState();
  if (scenario === 'chronos') return createChronosInitialState();
  return createInitialState();
}

function reduceAnyState(scenario: ScenarioId, prev: AnyGameState, action: AnyGameAction): AnyGameState {
  if (scenario === 'abyss' && isAbyssState(prev)) return applyAbyssAction(prev, action as AbyssAction);
  if (scenario === 'nocturne' && isNocturneState(prev)) return applyNocturneAction(prev, action as NocturneAction);
  if (scenario === 'lab13' && isLab13State(prev)) return applyLab13Action(prev, action as Lab13Action);
  if (scenario === 'chronos' && isChronosState(prev)) return applyChronosAction(prev, action as ChronosAction);
  if (
    scenario === 'sektor07' &&
    !isChronosState(prev) &&
    !isLab13State(prev) &&
    !isNocturneState(prev) &&
    !isAbyssState(prev)
  ) {
    return applyAction(prev, action as GameAction);
  }
  return prev;
}

function parseScenarioParam(raw: string | null): ScenarioId {
  if (raw === 'abyss') return 'abyss';
  if (raw === 'nocturne') return 'nocturne';
  if (raw === 'chronos') return 'chronos';
  if (raw === 'lab13') return 'lab13';
  return 'sektor07';
}

export function App() {
  const initialSession = (() => {
    const params = new URLSearchParams(window.location.search);
    const paramScenario = parseScenarioParam(params.get('scenario'));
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
        fromReload: true,
      };
    }

    if (paramRoom && paramRole) {
      const saved = loadSavedState(paramScenario, 'online', paramRoom);
      return {
        inGame: true,
        scenario: paramScenario,
        mode: 'online' as SessionMode,
        role: paramRole,
        roomCode: paramRoom,
        savedState: saved,
        fromReload: Boolean(saved),
      };
    }

    return {
      inGame: false,
      scenario: paramScenario,
      mode: 'solo' as SessionMode,
      role: 'p1' as PlayerRole,
      roomCode: paramRoom || 'SOLO',
      savedState: null,
      fromReload: false,
    };
  })();

  const [inGame, setInGame] = useState<boolean>(initialSession.inGame);
  const [showIntro, setShowIntro] = useState<boolean>(initialSession.inGame && !initialSession.fromReload);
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
  const [ambientOn, setAmbientOn] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [knockToast, setKnockToast] = useState<string | null>(null);
  const [resetLayoutSignal, setResetLayoutSignal] = useState(0);
  const [inspectModal, setInspectModal] = useState<{ title: string; content: React.ReactNode } | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const knockTimeoutRef = useRef<number | null>(null);

  const triggerKnockBanner = useCallback((text: string) => {
    bunkerAudio.playKnock();
    setKnockToast(text);
    if (knockTimeoutRef.current !== null) window.clearTimeout(knockTimeoutRef.current);
    knockTimeoutRef.current = window.setTimeout(() => {
      setKnockToast(null);
      knockTimeoutRef.current = null;
    }, 2800);
  }, []);

  useEffect(() => {
    document.title = !inGame
      ? '2-Spieler Online Escape Rooms | 5 Räume'
      : scenario === 'abyss'
        ? 'ABYSS-9 – Tiefsee-U-Boot | 2-Spieler Escape Room'
        : scenario === 'nocturne'
          ? 'VILLA NOCTURNE – Experten-Kabinett | 2-Spieler Escape Room'
          : scenario === 'lab13'
            ? 'LABOR 13 – Quarantäne-Schleuse | 2-Spieler Escape Room'
            : scenario === 'chronos'
              ? 'ATELIER CHRONOS – Der Uhrwerk-Tresor | 2-Spieler Escape Room'
              : 'SEKTOR 07 – Getrennte Leitungen | 2-Spieler Escape Room';

    if (!inGame) return;
    const query =
      mode === 'solo'
        ? `?scenario=${scenario}&mode=solo&role=${role}`
        : `?scenario=${scenario}&room=${encodeURIComponent(roomCode)}&role=${role}`;
    if (window.location.search !== query) {
      window.history.replaceState({}, '', `${window.location.pathname}${query}`);
    }
  }, [inGame, scenario, mode, role, roomCode]);

  useEffect(() => {
    if (!inGame || !ambientOn) {
      bunkerAudio.stopAmbient();
      return;
    }
    bunkerAudio.setAmbient(true, scenario);
    return () => bunkerAudio.stopAmbient();
  }, [inGame, ambientOn, scenario]);

  useEffect(() => {
    if (!inGame) return;
    saveState(scenario, mode, roomCode, state);
  }, [inGame, scenario, mode, roomCode, state]);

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

  useEffect(() => {
    if (!inGame || state.phase === 'escaped') return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [inGame, state.phase]);

  const playActionSounds = useCallback((prev: AnyGameState, next: AnyGameState, action: AnyGameAction) => {
    if (isAbyssState(prev) && isAbyssState(next)) {
      const a = action as AbyssAction;
      switch (a.type) {
        case 'STEP_VALVE':
        case 'ROTATE_CARDAN':
          bunkerAudio.playDialTick();
          break;
        case 'TOGGLE_LOGIC_SW':
        case 'TOGGLE_TRIM_MODULE':
          bunkerAudio.playSwitch(true);
          break;
        case 'SEND_CARDAN':
          bunkerAudio.playAirlockTransfer();
          break;
        case 'PRESS_LOG_DIGIT':
        case 'BACKSPACE_LOG':
        case 'PRESS_KIEL_CHAR':
        case 'BACKSPACE_KIEL':
        case 'PRESS_PIGPEN_CHAR':
        case 'BACKSPACE_PIGPEN':
        case 'PRESS_META_DIGIT':
        case 'BACKSPACE_META':
          bunkerAudio.playTypewriterKey();
          break;
        case 'STEER_SUB':
          if (next.sonarHitAt !== prev.sonarHitAt) bunkerAudio.playError();
          else if (next.p6SonarSolved && !prev.p6SonarSolved) bunkerAudio.playHeavyUnlock();
          else if (next.buoysCollected > prev.buoysCollected) bunkerAudio.playChannelLock();
          else bunkerAudio.playDialTick();
          break;
        case 'SUBMIT_VALVES':
          if (!prev.p1ValvesSolved && next.p1ValvesSolved) bunkerAudio.playHeavyUnlock();
          else if (next.valvesErrorAt !== prev.valvesErrorAt) bunkerAudio.playError();
          break;
        case 'SUBMIT_REACTOR':
          if (!prev.p2ReactorSolved && next.p2ReactorSolved) bunkerAudio.playPowerUp();
          else if (next.reactorErrorAt !== prev.reactorErrorAt) bunkerAudio.playError();
          break;
        case 'SUBMIT_LOG_SAFE':
          if (!prev.p3LogSafeSolved && next.p3LogSafeSolved) bunkerAudio.playHeavyUnlock();
          else if (next.logSafeErrorAt !== prev.logSafeErrorAt) bunkerAudio.playError();
          break;
        case 'SUBMIT_KIEL':
          if (!prev.p4CardanSolved && next.p4CardanSolved) bunkerAudio.playHeavyUnlock();
          else if (next.kielErrorAt !== prev.kielErrorAt) bunkerAudio.playError();
          break;
        case 'SUBMIT_PIGPEN':
          if (!prev.p5PigpenSolved && next.p5PigpenSolved) bunkerAudio.playHeavyUnlock();
          else if (next.pigpenErrorAt !== prev.pigpenErrorAt) bunkerAudio.playError();
          break;
        case 'SUBMIT_TRIM':
          if (!prev.p7TrimSolved && next.p7TrimSolved) bunkerAudio.playHeavyUnlock();
          else if (next.trimErrorAt !== prev.trimErrorAt) bunkerAudio.playError();
          break;
        case 'SUBMIT_META':
          if (!prev.p8MetaCodeSolved && next.p8MetaCodeSolved) bunkerAudio.playHeavyUnlock();
          else if (next.metaCodeErrorAt !== prev.metaCodeErrorAt) bunkerAudio.playError();
          break;
        case 'PRESS_FINAL_SURFACE':
          bunkerAudio.playSwitch(true);
          if (prev.phase !== 'escaped' && next.phase === 'escaped') bunkerAudio.playHeavyUnlock();
          break;
        case 'SYNC_FULL_STATE':
          if (prev.phase !== 'escaped' && next.phase === 'escaped') bunkerAudio.playHeavyUnlock();
          break;
      }
      return;
    }

    if (isNocturneState(prev) && isNocturneState(next)) {
      const a = action as NocturneAction;
      switch (a.type) {
        case 'PRESS_SAFE_DIGIT':
        case 'BACKSPACE_SAFE':
        case 'CLEAR_SAFE':
        case 'PRESS_WORD_CHAR':
        case 'BACKSPACE_WORD':
        case 'CLEAR_WORD':
          bunkerAudio.playTypewriterKey();
          break;
        case 'CYCLE_GLYPH':
        case 'STEP_CAESAR_WHEEL':
          bunkerAudio.playDialTick();
          break;
        case 'TOGGLE_MATRIX_CELL':
          bunkerAudio.playSwitch(next.matrixCells[a.index]);
          break;
        case 'SUBMIT_SAFE':
          if (!prev.seal1Solved && next.seal1Solved) bunkerAudio.playHeavyUnlock();
          else if (next.safeErrorAt !== prev.safeErrorAt) bunkerAudio.playError();
          break;
        case 'SUBMIT_GLYPHS':
          if (!prev.seal2Solved && next.seal2Solved) bunkerAudio.playHeavyUnlock();
          else if (next.glyphErrorAt !== prev.glyphErrorAt) bunkerAudio.playError();
          break;
        case 'SUBMIT_MATRIX':
          if (!prev.seal3Solved && next.seal3Solved) bunkerAudio.playHeavyUnlock();
          else if (next.matrixErrorAt !== prev.matrixErrorAt) bunkerAudio.playError();
          break;
        case 'SUBMIT_WORD':
          if (!prev.seal4Solved && next.seal4Solved) bunkerAudio.playHeavyUnlock();
          else if (next.wordErrorAt !== prev.wordErrorAt) bunkerAudio.playError();
          break;
        case 'PRESS_FINAL_DOOR':
          bunkerAudio.playSwitch(true);
          if (prev.phase !== 'escaped' && next.phase === 'escaped') bunkerAudio.playHeavyUnlock();
          break;
        case 'SYNC_FULL_STATE':
          if (prev.phase !== 'escaped' && next.phase === 'escaped') bunkerAudio.playHeavyUnlock();
          break;
      }
      return;
    }

    if (isLab13State(prev) && isLab13State(next)) {
      const a = action as Lab13Action;
      switch (a.type) {
        case 'SEND_ITEM':
          bunkerAudio.playAirlockTransfer();
          break;
        case 'INSERT_KEYCARD':
          bunkerAudio.playCablePlug();
          break;
        case 'PRESS_PIN_DIGIT':
        case 'BACKSPACE_PIN':
        case 'CLEAR_PIN':
        case 'PRESS_CODE_KEY':
        case 'BACKSPACE_CODE':
        case 'CLEAR_CODE':
          bunkerAudio.playTypewriterKey();
          break;
        case 'SUBMIT_PIN':
          if (!prev.pinSolved && next.pinSolved) bunkerAudio.playHeavyUnlock();
          else if (next.pinErrorAt !== prev.pinErrorAt) bunkerAudio.playError();
          break;
        case 'ADJUST_REAGENT':
        case 'ADJUST_TEMP':
          bunkerAudio.playDialTick();
          break;
        case 'SUBMIT_ANTIDOTE':
          if (!prev.antidoteSolved && next.antidoteSolved) bunkerAudio.playPowerUp();
          else if (next.antidoteErrorAt !== prev.antidoteErrorAt) bunkerAudio.playError();
          break;
        case 'PRESS_SEQ_SYMBOL':
        case 'CLEAR_SEQ':
          bunkerAudio.playSwitch(true);
          break;
        case 'SUBMIT_SEQ':
          if (!prev.sequenceSolved && next.sequenceSolved) bunkerAudio.playHeavyUnlock();
          else if (next.sequenceErrorAt !== prev.sequenceErrorAt) bunkerAudio.playError();
          break;
        case 'SUBMIT_CODE':
          if (!prev.codeSolved && next.codeSolved) bunkerAudio.playHeavyUnlock();
          else if (next.codeErrorAt !== prev.codeErrorAt) bunkerAudio.playError();
          break;
        case 'PRESS_FINAL_DECON':
          bunkerAudio.playSwitch(true);
          if (prev.phase !== 'escaped' && next.phase === 'escaped') bunkerAudio.playHeavyUnlock();
          break;
        case 'SYNC_FULL_STATE':
          if (prev.phase !== 'escaped' && next.phase === 'escaped') bunkerAudio.playHeavyUnlock();
          break;
      }
      return;
    }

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
          if (next.mazeTrapAt !== prev.mazeTrapAt) bunkerAudio.playError();
          else if (next.mazeSolved && !prev.mazeSolved) bunkerAudio.playHeavyUnlock();
          else if (next.collectedSeals > prev.collectedSeals) bunkerAudio.playChannelLock();
          else bunkerAudio.playSwitch(true);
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

    if (
      !isChronosState(prev) &&
      !isLab13State(prev) &&
      !isNocturneState(prev) &&
      !isAbyssState(prev) &&
      !isChronosState(next) &&
      !isLab13State(next) &&
      !isNocturneState(next) &&
      !isAbyssState(next)
    ) {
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

  const isAnyFinalAction = (a: AnyGameAction) =>
    a.type === 'PRESS_FINAL_BUTTON' ||
    a.type === 'TURN_FINAL_KEY' ||
    a.type === 'PRESS_FINAL_DECON' ||
    a.type === 'PRESS_FINAL_DOOR' ||
    a.type === 'PRESS_FINAL_SURFACE';

  const handleRemoteAction = useCallback(
    (action: AnyGameAction) => {
      if (mode === 'online' && role === 'p1' && isAnyFinalAction(action)) {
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

  const handleRemoteFullState = useCallback((remoteState: AnyGameState, remoteScenario?: string) => {
    const detectedScenario: ScenarioId =
      remoteScenario === 'abyss' || isAbyssState(remoteState)
        ? 'abyss'
        : remoteScenario === 'nocturne' || isNocturneState(remoteState)
          ? 'nocturne'
          : remoteScenario === 'lab13' || isLab13State(remoteState)
            ? 'lab13'
            : remoteScenario === 'chronos' || isChronosState(remoteState)
              ? 'chronos'
              : 'sektor07';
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
  }, []);

  const handleRemoteKnock = useCallback(
    (by: PlayerRole) => {
      triggerKnockBanner(`✊ SPIELER ${by === 'p1' ? '1' : '2'} KLOPFT AN DIE WAND!`);
    },
    [triggerKnockBanner]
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
      handleRemoteKnock,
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
  }, [inGame, mode, roomCode, role, handleRemoteAction, handleRemoteFullState, handleRemoteKnock]);

  const dispatch = useCallback(
    (action: AnyGameAction) => {
      if (mode === 'online' && isAnyFinalAction(action)) {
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
    setShowIntro(true);
    setInGame(true);
  };

  const handleLeaveLobby = () => {
    syncRef.current?.destroy();
    syncRef.current = null;
    bunkerAudio.stopAmbient();
    clearSavedState(scenario, mode, roomCode);
    setInGame(false);
    setShowIntro(false);
    setShowHints(false);
    setShowScratchpad(false);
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
    bunkerAudio.setMuted(!muted);
    setMuted(!muted);
  };

  const toggleAmbient = () => setAmbientOn((prev) => !prev);

  const handleKnock = () => {
    if (mode === 'online' && syncRef.current) syncRef.current.broadcastKnock();
    triggerKnockBanner('✊ KLOPF-SIGNAL AN PARTNER GESENDET!');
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

  const roomMeta =
    scenario === 'abyss'
      ? {
          logo: 'ABYSS-9',
          p1: 'BRÜCKE (S1)',
          p2: 'MASCHINENRAUM (S2)',
          hintTitle: 'ABYSS-9 · SYSTEM-HINWEISE (1–8)',
          hints: ABYSS_HINTS,
          topicLabels: ABYSS_TOPIC_LABELS,
        }
      : scenario === 'nocturne'
        ? {
            logo: 'VILLA NOCTURNE',
            p1: 'TISCH WEST (S1)',
            p2: 'TISCH OST (S2)',
            hintTitle: 'NOCTURNE · SIEGEL-HINWEISE',
            hints: NOCTURNE_HINTS,
            topicLabels: ['📯 Safe', '🦉 Glyphen', '❖ Matrix', '✒ Chiffre'],
          }
        : scenario === 'lab13'
          ? {
              logo: 'LABOR 13',
              p1: 'KAMMER A (S1)',
              p2: 'KAMMER B (S2)',
              hintTitle: 'FORENSIK-HANDBUCH · HINWEISE',
              hints: LAB13_HINTS,
              topicLabels: undefined,
            }
          : scenario === 'chronos'
            ? {
                logo: 'ATELIER CHRONOS',
                p1: 'WERKBANK A (S1)',
                p2: 'WERKBANK B (S2)',
                hintTitle: 'MEISTER-NOTIZBUCH · HINWEISE',
                hints: CHRONOS_HINTS,
                topicLabels: undefined,
              }
            : {
                logo: 'SEKTOR 07',
                p1: 'LEITSTAND A (S1)',
                p2: 'LEITSTAND B (S2)',
                hintTitle: 'FUNK-HANDBUCH · HINWEISE',
                hints: HINTS,
                topicLabels: undefined,
              };

  const elapsedMs = (state.escapedAt ?? now) - state.startedAt;
  const partnerActiveRecently =
    mode === 'online' &&
    state.lastPartnerRole !== null &&
    state.lastPartnerRole !== role &&
    state.lastPartnerActionAt !== null &&
    now - state.lastPartnerActionAt < 2500;

  const anyModalOpen = showIntro || showHints || inspectModal !== null;

  return (
    <div className="app-shell">
      {knockToast && <div className="knock-toast">{knockToast}</div>}

      <header className="top-hud">
        <div className="hud-left">
          <div className="hud-logo">{roomMeta.logo}</div>

          {scenario === 'abyss' && isAbyssState(state) ? (
            <div className="phase-stepper" title="Gelöste U-Boot-Systeme (von 8)">
              <span className={`phase-dot ${countSolvedSystems(state) === 8 ? 'done' : 'active'}`}>
                {countSolvedSystems(state)}/8 SYS
              </span>
            </div>
          ) : scenario === 'nocturne' && isNocturneState(state) ? (
            <div className="phase-stepper" title="4 unabhängige Siegel (beliebige Reihenfolge)">
              <span className={`phase-dot ${state.seal1Solved ? 'done' : 'active'}`}>📯</span>
              <span className={`phase-dot ${state.seal2Solved ? 'done' : 'active'}`}>🦉</span>
              <span className={`phase-dot ${state.seal3Solved ? 'done' : 'active'}`}>❖</span>
              <span className={`phase-dot ${state.seal4Solved ? 'done' : 'active'}`}>✒</span>
            </div>
          ) : (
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
          )}
        </div>

        <div className="hud-center">
          {mode === 'solo' ? (
            <div className="solo-switcher">
              <button
                type="button"
                className={`switch-view-btn ${role === 'p1' ? 'is-active' : ''}`}
                onClick={() => setRole('p1')}
              >
                {roomMeta.p1}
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
                {roomMeta.p2}
              </button>
            </div>
          ) : (
            <div className="online-bar">
              <span className="role-chip">
                {role === 'p1'
                  ? `S1 · ${roomMeta.p1.replace(' (S1)', '')}`
                  : `S2 · ${roomMeta.p2.replace(' (S2)', '')}`}
              </span>
              <span className="room-code-chip">RAUM: {roomCode}</span>
              <button
                type="button"
                className="copy-link-btn"
                onClick={copyInviteLink}
                title="Einladungslink für Partner kopieren"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'KOPIERT!' : 'LINK'}</span>
              </button>
              <span className={`conn-badge status-${connStatus}`} title={connDetail || 'Verbindungsstatus'}>
                {connStatus === 'connected' || connStatus === 'local-tab' ? <Wifi size={14} /> : <WifiOff size={14} />}
                <span>
                  {connStatus === 'connected'
                    ? 'ONLINE'
                    : connStatus === 'local-tab'
                      ? 'TAB-SYNC'
                      : connStatus === 'waiting'
                        ? 'WARTE…'
                        : connStatus === 'connecting'
                          ? 'VERBINDE…'
                          : 'LOKAL'}
                </span>
              </span>
              {partnerActiveRecently && <span className="partner-ping">⚡ AKTIV</span>}
            </div>
          )}
        </div>

        <div className="hud-right">
          <div className="hud-timer">{formatClock(elapsedMs)}</div>
          <button type="button" className="hud-btn" onClick={handleKnock} title="Klopf-Signal an den Partner schicken">
            <BellRing size={14} />
            <span>KLOPFEN</span>
          </button>
          <button
            type="button"
            className={`hud-btn ${showScratchpad ? 'is-toggled' : ''}`}
            onClick={() => setShowScratchpad((s) => !s)}
            title="Persönlichen Notizblock ein-/ausklappen"
          >
            <StickyNote size={14} />
            <span>NOTIZEN</span>
          </button>
          <button
            type="button"
            className="hud-btn icon-only"
            onClick={handleResetNotes}
            title="Verschobene Zettel & Klappen aufräumen"
          >
            <LayoutGrid size={15} />
          </button>
          <button type="button" className="hud-btn hint-btn" onClick={() => setShowHints(true)}>
            <Lightbulb size={14} />
            <span>TIPPS</span>
          </button>
          <button
            type="button"
            className={`hud-btn icon-only ${ambientOn ? 'is-toggled' : ''}`}
            onClick={toggleAmbient}
            title={ambientOn ? 'Hintergrund-Ambiente ausschalten' : 'Hintergrund-Ambiente einschalten'}
          >
            <Radio size={15} />
          </button>
          <button
            type="button"
            className="hud-btn icon-only"
            onClick={toggleMute}
            title={muted ? 'Ton einschalten' : 'Stumm schalten'}
          >
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
          <button type="button" className="hud-btn icon-only" onClick={handleLeaveLobby} title="Zur Lobby">
            <LogOut size={15} />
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
            {scenario === 'abyss' && isAbyssState(state) ? (
              role === 'p1' ? (
                <Player1Abyss state={state} isSolo={mode === 'solo'} dispatch={(a) => dispatch(a)} />
              ) : (
                <Player2Abyss state={state} isSolo={mode === 'solo'} dispatch={(a) => dispatch(a)} />
              )
            ) : scenario === 'nocturne' && isNocturneState(state) ? (
              role === 'p1' ? (
                <Player1Nocturne
                  state={state}
                  scale={scale}
                  isSolo={mode === 'solo'}
                  resetSignal={resetLayoutSignal}
                  dispatch={(a) => dispatch(a)}
                />
              ) : (
                <Player2Nocturne
                  state={state}
                  scale={scale}
                  isSolo={mode === 'solo'}
                  resetSignal={resetLayoutSignal}
                  modalOpen={anyModalOpen}
                  dispatch={(a) => dispatch(a)}
                />
              )
            ) : scenario === 'lab13' && isLab13State(state) ? (
              role === 'p1' ? (
                <Player1Lab
                  state={state}
                  scale={scale}
                  isSolo={mode === 'solo'}
                  resetSignal={resetLayoutSignal}
                  modalOpen={anyModalOpen}
                  dispatch={(a) => dispatch(a)}
                />
              ) : (
                <Player2Lab
                  state={state}
                  scale={scale}
                  isSolo={mode === 'solo'}
                  resetSignal={resetLayoutSignal}
                  modalOpen={anyModalOpen}
                  dispatch={(a) => dispatch(a)}
                />
              )
            ) : scenario === 'chronos' && isChronosState(state) ? (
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
                  modalOpen={anyModalOpen}
                  dispatch={(a) => dispatch(a)}
                />
              )
            ) : !isChronosState(state) && !isLab13State(state) && !isNocturneState(state) && !isAbyssState(state) ? (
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
                  modalOpen={anyModalOpen}
                  dispatch={(a) => dispatch(a)}
                />
              )
            ) : null}
          </div>
        </div>
      </main>

      {showIntro && (
        <IntroBriefing
          scenario={scenario}
          role={role}
          isSolo={mode === 'solo'}
          onBegin={() => {
            setShowIntro(false);
            bunkerAudio.playSwitch(true);
          }}
        />
      )}

      {showScratchpad && (
        <Scratchpad
          storageKey={`sektor07-notes-${scenario}-${role}`}
          onClose={() => setShowScratchpad(false)}
        />
      )}

      {showHints && (
        <HintModal
          phase={state.phase}
          unlockedHintTier={state.unlockedHintTier}
          hints={roomMeta.hints}
          modalTitle={roomMeta.hintTitle}
          topicLabels={roomMeta.topicLabels}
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
