import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  BellRing,
  Copy,
  Check,
  LayoutGrid,
  Lightbulb,
  LogOut,
  Radio,
  RotateCcw,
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
import { Scratchpad } from './components/Scratchpad';
import { VictoryOverlay } from './components/VictoryOverlay';
import { HINTS_EN, TOPIC_LABELS_EN } from './i18n/hintsEn';
import { useLang } from './i18n/lang';
import { bunkerAudio } from './game/audio';
import { HINTS } from './game/constants';
import { applyAction, createInitialState } from './game/engine';
import { ConnectionStatus, HybridSyncManager } from './game/sync';
import { GameAction, GameState, PlayerRole, SessionMode } from './game/types';
import { CHRONOS_HINTS } from './chronos/constants';
import { applyChronosAction, createChronosInitialState } from './chronos/engine';
import { ChronosAction, ChronosState } from './chronos/types';
import { LAB13_HINTS } from './lab13/constants';
import { applyLab13Action, createLab13InitialState } from './lab13/engine';
import { Lab13Action, Lab13State } from './lab13/types';
import { NOCTURNE_HINTS } from './nocturne/constants';
import { applyNocturneAction, createNocturneInitialState } from './nocturne/engine';
import { NocturneAction, NocturneState } from './nocturne/types';
import { ABYSS_HINTS, ABYSS_TOPIC_LABELS } from './abyss/constants';
import { applyAbyssAction, countSolvedSystems, createAbyssInitialState } from './abyss/engine';
import { AbyssAction, AbyssState } from './abyss/types';
import {
  applyExpressAction,
  countExpressSolved,
  createExpressInitialState,
  EXPRESS_HINTS_DE,
  EXPRESS_HINTS_EN,
  EXPRESS_TOPICS_DE,
  EXPRESS_TOPICS_EN,
} from './express/engine';
import { ExpressAction, ExpressState } from './express/types';
import {
  applyObservatoryAction,
  countObservatorySolved,
  createObservatoryInitialState,
  OBSERVATORY_HINTS_DE,
  OBSERVATORY_HINTS_EN,
  OBSERVATORY_TOPICS_DE,
  OBSERVATORY_TOPICS_EN,
} from './observatory/engine';
import { ObservatoryAction, ObservatoryState } from './observatory/types';
import {
  applyOrbitalAction,
  countOrbitalSolved,
  createOrbitalInitialState,
  ORBITAL_HINTS_DE,
  ORBITAL_HINTS_EN,
  ORBITAL_TOPICS_DE,
  ORBITAL_TOPICS_EN,
} from './orbital/engine';
import { OrbitalAction, OrbitalState } from './orbital/types';

const Player1Console = lazy(() =>
  import('./components/Player1Console').then((m) => ({ default: m.Player1Console }))
);
const Player2Console = lazy(() =>
  import('./components/Player2Console').then((m) => ({ default: m.Player2Console }))
);
const Player1Workshop = lazy(() =>
  import('./chronos/Player1Workshop').then((m) => ({ default: m.Player1Workshop }))
);
const Player2Workshop = lazy(() =>
  import('./chronos/Player2Workshop').then((m) => ({ default: m.Player2Workshop }))
);
const Player1Lab = lazy(() =>
  import('./lab13/Player1Lab').then((m) => ({ default: m.Player1Lab }))
);
const Player2Lab = lazy(() =>
  import('./lab13/Player2Lab').then((m) => ({ default: m.Player2Lab }))
);
const Player1Nocturne = lazy(() =>
  import('./nocturne/Player1Nocturne').then((m) => ({ default: m.Player1Nocturne }))
);
const Player2Nocturne = lazy(() =>
  import('./nocturne/Player2Nocturne').then((m) => ({ default: m.Player2Nocturne }))
);
const Player1Abyss = lazy(() =>
  import('./abyss/Player1Abyss').then((m) => ({ default: m.Player1Abyss }))
);
const Player2Abyss = lazy(() =>
  import('./abyss/Player2Abyss').then((m) => ({ default: m.Player2Abyss }))
);
const Player1Express = lazy(() =>
  import('./express/Player1Express').then((m) => ({ default: m.Player1Express }))
);
const Player2Express = lazy(() =>
  import('./express/Player2Express').then((m) => ({ default: m.Player2Express }))
);
const Player1Observatory = lazy(() =>
  import('./observatory/Player1Observatory').then((m) => ({ default: m.Player1Observatory }))
);
const Player2Observatory = lazy(() =>
  import('./observatory/Player2Observatory').then((m) => ({ default: m.Player2Observatory }))
);
const Player1Orbital = lazy(() =>
  import('./orbital/Player1Orbital').then((m) => ({ default: m.Player1Orbital }))
);
const Player2Orbital = lazy(() =>
  import('./orbital/Player2Orbital').then((m) => ({ default: m.Player2Orbital }))
);

type AnyGameState =
  | GameState
  | ChronosState
  | Lab13State
  | NocturneState
  | AbyssState
  | ExpressState
  | ObservatoryState
  | OrbitalState;
type AnyGameAction =
  | GameAction
  | ChronosAction
  | Lab13Action
  | NocturneAction
  | AbyssAction
  | ExpressAction
  | ObservatoryAction
  | OrbitalAction;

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
function isExpressState(s: AnyGameState): s is ExpressState {
  return 'scenario' in s && s.scenario === 'express';
}
function isObservatoryState(s: AnyGameState): s is ObservatoryState {
  return 'scenario' in s && s.scenario === 'sternwarte';
}
function isOrbitalState(s: AnyGameState): s is OrbitalState {
  return 'scenario' in s && s.scenario === 'orbital';
}

function formatClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function getStorageKey(scenario: ScenarioId, mode: SessionMode, roomCode: string): string {
  return `sektor07-v6-state-${scenario}-${mode}-${roomCode.toUpperCase()}`;
}

function loadSavedState(scenario: ScenarioId, mode: SessionMode, roomCode: string): AnyGameState | null {
  try {
    const raw = window.sessionStorage.getItem(getStorageKey(scenario, mode, roomCode));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AnyGameState;
    if (scenario === 'express' && isExpressState(parsed)) return parsed;
    if (scenario === 'sternwarte' && isObservatoryState(parsed)) return parsed;
    if (scenario === 'orbital' && isOrbitalState(parsed)) return parsed;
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
      !isExpressState(parsed) &&
      !isObservatoryState(parsed) &&
      !isOrbitalState(parsed) &&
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
  if (scenario === 'express') return createExpressInitialState();
  if (scenario === 'sternwarte') return createObservatoryInitialState();
  if (scenario === 'orbital') return createOrbitalInitialState();
  if (scenario === 'abyss') return createAbyssInitialState();
  if (scenario === 'nocturne') return createNocturneInitialState();
  if (scenario === 'lab13') return createLab13InitialState();
  if (scenario === 'chronos') return createChronosInitialState();
  return createInitialState();
}

function reduceAnyState(scenario: ScenarioId, prev: AnyGameState, action: AnyGameAction): AnyGameState {
  if (scenario === 'express' && isExpressState(prev)) return applyExpressAction(prev, action as ExpressAction);
  if (scenario === 'sternwarte' && isObservatoryState(prev)) return applyObservatoryAction(prev, action as ObservatoryAction);
  if (scenario === 'orbital' && isOrbitalState(prev)) return applyOrbitalAction(prev, action as OrbitalAction);
  if (scenario === 'abyss' && isAbyssState(prev)) return applyAbyssAction(prev, action as AbyssAction);
  if (scenario === 'nocturne' && isNocturneState(prev)) return applyNocturneAction(prev, action as NocturneAction);
  if (scenario === 'lab13' && isLab13State(prev)) return applyLab13Action(prev, action as Lab13Action);
  if (scenario === 'chronos' && isChronosState(prev)) return applyChronosAction(prev, action as ChronosAction);
  if (
    scenario === 'sektor07' &&
    !isChronosState(prev) &&
    !isLab13State(prev) &&
    !isNocturneState(prev) &&
    !isAbyssState(prev) &&
    !isExpressState(prev) &&
    !isObservatoryState(prev) &&
    !isOrbitalState(prev)
  ) {
    return applyAction(prev, action as GameAction);
  }
  return prev;
}

function parseScenarioParam(raw: string | null): ScenarioId {
  if (raw === 'express') return 'express';
  if (raw === 'sternwarte') return 'sternwarte';
  if (raw === 'orbital') return 'orbital';
  if (raw === 'abyss') return 'abyss';
  if (raw === 'nocturne') return 'nocturne';
  if (raw === 'chronos') return 'chronos';
  if (raw === 'lab13') return 'lab13';
  return 'sektor07';
}

export function App() {
  const { lang, toggleLang, t } = useLang();
  const langRef = useRef(lang);
  langRef.current = lang;

  const initialSession = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const paramScenario = parseScenarioParam(params.get('scenario'));
    const paramMode = params.get('mode');
    const paramRoom = params.get('room')?.toUpperCase() || '';
    const paramRole: PlayerRole | null =
      params.get('role') === 'p2' ? 'p2' : params.get('role') === 'p1' ? 'p1' : null;
    const paramHost = params.get('host') === '1';

    if (paramMode === 'solo') {
      const r = paramRole ?? 'p1';
      const saved = loadSavedState(paramScenario, 'solo', 'SOLO');
      return {
        inGame: true,
        scenario: paramScenario,
        mode: 'solo' as SessionMode,
        role: r,
        isHost: true,
        roomCode: 'SOLO',
        savedState: saved,
        fromReload: Boolean(saved),
        awaitingHostSync: false,
      };
    }

    if (paramRoom && paramRole) {
      const saved = loadSavedState(paramScenario, 'online', paramRoom);
      const isHostUrl = paramHost || (paramRole === 'p1' && params.get('host') !== '0');
      return {
        inGame: true,
        scenario: paramScenario,
        mode: 'online' as SessionMode,
        role: paramRole,
        isHost: isHostUrl,
        roomCode: paramRoom,
        savedState: saved,
        fromReload: Boolean(saved),
        awaitingHostSync: !isHostUrl && !saved,
      };
    }

    return {
      inGame: false,
      scenario: paramScenario,
      mode: 'solo' as SessionMode,
      role: 'p1' as PlayerRole,
      isHost: true,
      roomCode: paramRoom || 'SOLO',
      savedState: null,
      fromReload: false,
      awaitingHostSync: false,
    };
  }, []);

  const [inGame, setInGame] = useState<boolean>(initialSession.inGame);
  const [showIntro, setShowIntro] = useState<boolean>(initialSession.inGame && !initialSession.fromReload);
  const [awaitingHostSync, setAwaitingHostSync] = useState<boolean>(initialSession.awaitingHostSync);
  const [scenario, setScenario] = useState<ScenarioId>(initialSession.scenario);
  const [mode, setMode] = useState<SessionMode>(initialSession.mode);
  const [role, setRole] = useState<PlayerRole>(initialSession.role);
  const [isHost, setIsHost] = useState<boolean>(initialSession.isHost);
  const [roomCode, setRoomCode] = useState<string>(initialSession.roomCode);
  const [clockOffsetMs, setClockOffsetMs] = useState<number>(0);

  const [state, setState] = useState<AnyGameState>(
    () => initialSession.savedState ?? createFreshState(initialSession.scenario)
  );
  const stateRef = useRef<AnyGameState>(state);
  stateRef.current = state;
  const scenarioRef = useRef<ScenarioId>(scenario);
  scenarioRef.current = scenario;
  const roleRef = useRef<PlayerRole>(role);
  roleRef.current = role;
  const isHostRef = useRef<boolean>(isHost);
  isHostRef.current = isHost;
  const timerArmedRef = useRef<boolean>(Boolean(initialSession.savedState));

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
      ? t(
          'Escape2gether – Kostenlose 2-Spieler Online Escape Rooms (8 Räume)',
          'Escape2gether – Free 2-Player Online Escape Rooms (8 Chapters)'
        )
      : scenario === 'express'
        ? 'EXPRESS 1928 | Escape2gether'
        : scenario === 'sternwarte'
          ? t('STERNWARTE X | Escape2gether', 'OBSERVATORY X | Escape2gether')
          : scenario === 'orbital'
            ? 'ORBITAL-4 | Escape2gether'
        : scenario === 'abyss'
          ? t('ABYSS-9 – Tiefsee-U-Boot | Escape2gether', 'ABYSS-9 – Deep-Sea Submarine | Escape2gether')
          : scenario === 'nocturne'
            ? t('VILLA NOCTURNE – Experten-Kabinett | Escape2gether', 'VILLA NOCTURNE – Expert Study | Escape2gether')
            : scenario === 'lab13'
              ? t('LABOR 13 – Quarantäne-Schleuse | Escape2gether', 'LAB 13 – Quarantine Airlock | Escape2gether')
              : scenario === 'chronos'
                ? t('ATELIER CHRONOS – Der Uhrwerk-Tresor | Escape2gether', 'ATELIER CHRONOS – The Clockwork Vault | Escape2gether')
                : t('SEKTOR 07 – Getrennte Leitungen | Escape2gether', 'SECTOR 07 – Severed Lines | Escape2gether');

    if (!inGame) return;
    const query =
      mode === 'solo'
        ? `?scenario=${scenario}&mode=solo&role=${role}&lang=${lang}`
        : `?scenario=${scenario}&room=${encodeURIComponent(roomCode)}&role=${role}&host=${isHost ? '1' : '0'}&lang=${lang}`;
    if (window.location.search !== query) {
      window.history.replaceState({}, '', `${window.location.pathname}${query}`);
    }
  }, [inGame, scenario, mode, role, isHost, roomCode, lang, t]);

  useEffect(() => {
    if (!inGame || !ambientOn) {
      bunkerAudio.stopAmbient();
      return;
    }
    bunkerAudio.setAmbient(true, scenario);
    return () => bunkerAudio.stopAmbient();
  }, [inGame, ambientOn, scenario]);

  useEffect(() => {
    if (!inGame || awaitingHostSync) return;
    saveState(scenario, mode, roomCode, state);
  }, [inGame, awaitingHostSync, scenario, mode, roomCode, state]);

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
    if (isExpressState(prev) && isExpressState(next)) {
      const a = action as ExpressAction;
      if (countExpressSolved(next) > countExpressSolved(prev)) {
        bunkerAudio.playHeavyUnlock();
        return;
      }
      switch (a.type) {
        case 'SWAP_CARS':
        case 'SWAP_PASSENGERS':
          bunkerAudio.playSwitch(true);
          break;
        case 'STEP_BOILER':
        case 'STEP_CLOCK_HOUR':
        case 'STEP_CLOCK_MINUTE':
          bunkerAudio.playDialTick();
          break;
        case 'PRESS_TELEGRAPH_CHAR':
        case 'BACKSPACE_TELEGRAPH':
        case 'CLEAR_TELEGRAPH_INPUT':
        case 'PRESS_META_DIGIT':
        case 'BACKSPACE_META':
        case 'CLEAR_META':
          bunkerAudio.playTypewriterKey();
          break;
        case 'SUBMIT_BOILER':
          if (next.sys2ErrorAt !== prev.sys2ErrorAt) bunkerAudio.playError();
          break;
        case 'SUBMIT_PASSENGERS':
          if (next.sys3ErrorAt !== prev.sys3ErrorAt) bunkerAudio.playError();
          break;
        case 'SUBMIT_CLOCK':
          if (next.sys4ErrorAt !== prev.sys4ErrorAt) bunkerAudio.playError();
          break;
        case 'SUBMIT_TELEGRAPH':
          if (next.sys5ErrorAt !== prev.sys5ErrorAt) bunkerAudio.playError();
          break;
        case 'SUBMIT_META_HALF':
          if (
            next.metaLeftErrorAt !== prev.metaLeftErrorAt ||
            next.metaRightErrorAt !== prev.metaRightErrorAt
          ) {
            bunkerAudio.playError();
          } else if (
            (!prev.metaLeftSolved && next.metaLeftSolved) ||
            (!prev.metaRightSolved && next.metaRightSolved)
          ) {
            bunkerAudio.playChannelLock();
          }
          break;
        case 'PRESS_EXPRESS_FINALE':
          bunkerAudio.playSwitch(true);
          if (prev.phase !== 'escaped' && next.phase === 'escaped') bunkerAudio.playHeavyUnlock();
          break;
        case 'SYNC_FULL_STATE':
          if (prev.phase !== 'escaped' && next.phase === 'escaped') bunkerAudio.playHeavyUnlock();
          break;
      }
      return;
    }

    if (isObservatoryState(prev) && isObservatoryState(next)) {
      const a = action as ObservatoryAction;
      if (countObservatorySolved(next) > countObservatorySolved(prev)) {
        bunkerAudio.playHeavyUnlock();
        return;
      }
      switch (a.type) {
        case 'TOGGLE_MIRROR':
        case 'PULL_ORRERY_LEVER':
        case 'STEP_DOME_AZIMUTH':
        case 'STEP_DOME_ELEVATION':
          bunkerAudio.playDialTick();
          break;
        case 'TOGGLE_PRISM_CHANNEL':
        case 'TOGGLE_CONSTELLATION_EDGE':
          bunkerAudio.playSwitch(true);
          break;
        case 'PRESS_CATALOG_DIGIT':
        case 'BACKSPACE_CATALOG':
        case 'CLEAR_CATALOG':
        case 'PRESS_MIRROR_CHAR':
        case 'BACKSPACE_MIRROR':
        case 'CLEAR_MIRROR':
          bunkerAudio.playTypewriterKey();
          break;
        case 'SUBMIT_CATALOG_SAFE':
          if (!prev.sys5SafeSolved && next.sys5SafeSolved) bunkerAudio.playChannelLock();
          else if (next.catalogSafeErrorAt !== prev.catalogSafeErrorAt) bunkerAudio.playError();
          break;
        case 'SUBMIT_MIRROR_WORD':
          if (next.mirrorWordErrorAt !== prev.mirrorWordErrorAt) bunkerAudio.playError();
          break;
        case 'PRESS_OBS_FINALE':
          bunkerAudio.playSwitch(true);
          if (prev.phase !== 'escaped' && next.phase === 'escaped') bunkerAudio.playHeavyUnlock();
          break;
        case 'SYNC_FULL_STATE':
          if (prev.phase !== 'escaped' && next.phase === 'escaped') bunkerAudio.playHeavyUnlock();
          break;
      }
      return;
    }

    if (isOrbitalState(prev) && isOrbitalState(next)) {
      const a = action as OrbitalAction;
      if (countOrbitalSolved(next) > countOrbitalSolved(prev)) {
        bunkerAudio.playHeavyUnlock();
        return;
      }
      switch (a.type) {
        case 'STEP_OSC_AMP':
        case 'STEP_OSC_FREQ':
        case 'STEP_OSC_PHASE':
        case 'ROTATE_PIPE':
          bunkerAudio.playDialTick();
          break;
        case 'TOGGLE_OSC_SHAPE':
        case 'TOGGLE_BINARY_BIT':
        case 'OXY_EQUALIZE':
        case 'OXY_PUMP':
        case 'OXY_RESET':
          bunkerAudio.playSwitch(true);
          break;
        case 'MOVE_SHUTTLE':
          if (next.dockCollisionAt !== prev.dockCollisionAt) bunkerAudio.playError();
          else bunkerAudio.playDialTick();
          break;
        case 'LOCK_OSC_SIGNAL':
          if (next.sys1ErrorAt !== prev.sys1ErrorAt) bunkerAudio.playError();
          break;
        case 'SUBMIT_BINARY':
          if (next.sys5ErrorAt !== prev.sys5ErrorAt) bunkerAudio.playError();
          break;
        case 'PRESS_OVERRIDE_CHAR':
        case 'BACKSPACE_OVERRIDE':
        case 'CLEAR_OVERRIDE':
          bunkerAudio.playTypewriterKey();
          break;
        case 'SUBMIT_OVERRIDE':
          if (
            next.p1OverrideErrorAt !== prev.p1OverrideErrorAt ||
            next.p2OverrideErrorAt !== prev.p2OverrideErrorAt
          ) {
            bunkerAudio.playError();
          } else if (
            (!prev.p1OverrideSolved && next.p1OverrideSolved) ||
            (!prev.p2OverrideSolved && next.p2OverrideSolved)
          ) {
            bunkerAudio.playChannelLock();
          }
          break;
        case 'PRESS_ORBITAL_FINALE':
          bunkerAudio.playSwitch(true);
          if (prev.phase !== 'escaped' && next.phase === 'escaped') bunkerAudio.playHeavyUnlock();
          break;
        case 'SYNC_FULL_STATE':
          if (prev.phase !== 'escaped' && next.phase === 'escaped') bunkerAudio.playHeavyUnlock();
          break;
      }
      return;
    }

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
      !isExpressState(prev) &&
      !isObservatoryState(prev) &&
      !isOrbitalState(prev) &&
      !isChronosState(next) &&
      !isLab13State(next) &&
      !isNocturneState(next) &&
      !isAbyssState(next) &&
      !isExpressState(next) &&
      !isObservatoryState(next) &&
      !isOrbitalState(next)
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
    a.type === 'PRESS_FINAL_SURFACE' ||
    a.type === 'PRESS_EXPRESS_FINALE' ||
    a.type === 'PRESS_OBS_FINALE' ||
    a.type === 'PRESS_ORBITAL_FINALE';

  const clearRoomNotes = useCallback((sc: ScenarioId, code: string) => {
    try {
      window.sessionStorage.removeItem(`sektor07-notes-${sc}-${code}-p1`);
      window.sessionStorage.removeItem(`sektor07-notes-${sc}-${code}-p2`);
    } catch {
      /* ignore */
    }
  }, []);

  const handleRemoteAction = useCallback(
    (action: AnyGameAction, actionScenario: string) => {
      if (actionScenario && actionScenario !== scenarioRef.current) return;

      if (mode === 'online' && isHostRef.current && action.type === 'RESET_GAME') {
        const fresh = createFreshState(scenarioRef.current);
        stateRef.current = fresh;
        setState(fresh);
        timerArmedRef.current = true;
        setResetLayoutSignal((n) => n + 1);
        clearRoomNotes(scenarioRef.current, roomCode);
        syncRef.current?.broadcastFullState(fresh);
        return;
      }

      if (mode === 'online' && isHostRef.current && isAnyFinalAction(action)) {
        const prev = stateRef.current;
        const authoritativeAction = { ...action, authoritativelyEvaluated: true } as AnyGameAction;
        const next = reduceAnyState(scenarioRef.current, prev, authoritativeAction);
        stateRef.current = next;
        setState(next);
        playActionSounds(prev, next, authoritativeAction);
        syncRef.current?.broadcastFullState(next);
        return;
      }

      const prev = stateRef.current;
      const next = reduceAnyState(scenarioRef.current, prev, action);
      stateRef.current = next;
      setState(next);
      playActionSounds(prev, next, action);
    },
    [mode, roomCode, clearRoomNotes, playActionSounds]
  );

  const handleRemoteFullState = useCallback(
    (
      remoteState: AnyGameState,
      remoteScenario?: string,
      hostRole?: PlayerRole,
      hostNow?: number
    ) => {
      const detectedScenario: ScenarioId =
        remoteScenario === 'express' || isExpressState(remoteState)
          ? 'express'
          : remoteScenario === 'sternwarte' || isObservatoryState(remoteState)
            ? 'sternwarte'
            : remoteScenario === 'orbital' || isOrbitalState(remoteState)
              ? 'orbital'
              : remoteScenario === 'abyss' || isAbyssState(remoteState)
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

      if (!isHostRef.current && hostRole) {
        const assignedRole: PlayerRole = hostRole === 'p1' ? 'p2' : 'p1';
        if (assignedRole !== roleRef.current) {
          roleRef.current = assignedRole;
          setRole(assignedRole);
        }
      }

      if (typeof hostNow === 'number') {
        setClockOffsetMs(Date.now() - hostNow);
      }

      const prev = stateRef.current;
      stateRef.current = remoteState;
      setState(remoteState);
      setAwaitingHostSync(false);
      timerArmedRef.current = true;
      if (prev.phase !== 'escaped' && remoteState.phase === 'escaped') {
        bunkerAudio.playHeavyUnlock();
      }
    },
    []
  );

  const handleRemoteKnock = useCallback(
    (by: PlayerRole) => {
      triggerKnockBanner(
        langRef.current === 'en'
          ? `✊ PLAYER ${by === 'p1' ? '1' : '2'} KNOCKED ON THE WALL!`
          : `✊ SPIELER ${by === 'p1' ? '1' : '2'} KLOPFT AN DIE WAND!`
      );
    },
    [triggerKnockBanner]
  );

  const handlePartnerJoin = useCallback(() => {
    if (!isHostRef.current) return;
    if (!timerArmedRef.current && stateRef.current.lastPartnerActionAt === null) {
      timerArmedRef.current = true;
      const stamped = { ...stateRef.current, startedAt: Date.now() } as AnyGameState;
      stateRef.current = stamped;
      setState(stamped);
    }
  }, []);

  useEffect(() => {
    if (!inGame || mode !== 'online') {
      syncRef.current?.destroy();
      syncRef.current = null;
      setConnStatus('solo');
      return;
    }

    const mgr = new HybridSyncManager<AnyGameState, AnyGameAction>(
      roomCode,
      isHost,
      () => stateRef.current,
      () => scenarioRef.current,
      () => roleRef.current,
      () => langRef.current,
      handleRemoteAction,
      handleRemoteFullState,
      handleRemoteKnock,
      handlePartnerJoin,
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
  }, [inGame, mode, roomCode, isHost, handleRemoteAction, handleRemoteFullState, handleRemoteKnock, handlePartnerJoin]);

  const dispatch = useCallback(
    (action: AnyGameAction) => {
      if (action.type === 'RESET_GAME') {
        if (mode === 'online' && !isHostRef.current) {
          syncRef.current?.broadcastAction(action);
          return;
        }
        const fresh = createFreshState(scenarioRef.current);
        stateRef.current = fresh;
        setState(fresh);
        timerArmedRef.current = true;
        setResetLayoutSignal((n) => n + 1);
        clearRoomNotes(scenarioRef.current, roomCode);
        if (mode === 'online') {
          syncRef.current?.broadcastFullState(fresh);
        }
        return;
      }

      if (mode === 'online' && isAnyFinalAction(action)) {
        if (isHostRef.current) {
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

      const prev = stateRef.current;
      const next = reduceAnyState(scenarioRef.current, prev, action);
      stateRef.current = next;
      setState(next);
      playActionSounds(prev, next, action);
      if (mode === 'online' && syncRef.current) {
        syncRef.current.broadcastAction(action);
      }
    },
    [mode, roomCode, clearRoomNotes, playActionSounds]
  );

  const handleStart = (
    nextScenario: ScenarioId,
    nextMode: SessionMode,
    nextRole: PlayerRole,
    nextCode: string
  ) => {
    const nextIsHost = nextMode === 'solo' || nextRole === 'p1';
    const fresh = createFreshState(nextScenario);
    scenarioRef.current = nextScenario;
    roleRef.current = nextRole;
    isHostRef.current = nextIsHost;
    stateRef.current = fresh;
    timerArmedRef.current = false;
    setClockOffsetMs(0);
    setScenario(nextScenario);
    setMode(nextMode);
    setRole(nextRole);
    setIsHost(nextIsHost);
    setRoomCode(nextCode);
    setState(fresh);
    setAwaitingHostSync(nextMode === 'online' && !nextIsHost);
    setShowIntro(true);
    setInGame(true);
  };

  const handleLeaveLobby = () => {
    syncRef.current?.destroy();
    syncRef.current = null;
    bunkerAudio.stopAmbient();
    clearSavedState(scenario, mode, roomCode);
    clearRoomNotes(scenario, roomCode);
    setInGame(false);
    setAwaitingHostSync(false);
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
    const inviteUrl = `${window.location.origin}${window.location.pathname}?scenario=${scenario}&room=${roomCode}&role=${partnerRole}&host=0&lang=${lang}`;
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
    triggerKnockBanner(t('✊ KLOPF-SIGNAL AN PARTNER GESENDET!', '✊ KNOCK SIGNAL SENT TO PARTNER!'));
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
    scenario === 'express'
      ? {
          logo: 'EXPRESS 1928',
          p1: t('SCHLAFWAGEN (S1)', 'SLEEPER CAR (P1)'),
          p2: t('GEPÄCKWAGEN (S2)', 'BAGGAGE CAR (P2)'),
          hintTitle: t('EXPRESS 1928 · SYSTEM-HINWEISE (1–6)', 'EXPRESS 1928 · SYSTEM HINTS (1–6)'),
          hints: lang === 'en' ? EXPRESS_HINTS_EN : EXPRESS_HINTS_DE,
          topicLabels: lang === 'en' ? EXPRESS_TOPICS_EN : EXPRESS_TOPICS_DE,
        }
      : scenario === 'sternwarte'
        ? {
            logo: t('STERNWARTE X', 'OBSERVATORY X'),
            p1: t('KUPPEL (S1)', 'DOME (P1)'),
            p2: t('ARCHIV (S2)', 'ARCHIVE (P2)'),
            hintTitle: t('STERNWARTE X · SYSTEM-HINWEISE (1–6)', 'OBSERVATORY X · SYSTEM HINTS (1–6)'),
            hints: lang === 'en' ? OBSERVATORY_HINTS_EN : OBSERVATORY_HINTS_DE,
            topicLabels: lang === 'en' ? OBSERVATORY_TOPICS_EN : OBSERVATORY_TOPICS_DE,
          }
        : scenario === 'orbital'
          ? {
              logo: 'ORBITAL-4',
              p1: t('BRÜCKE (S1)', 'BRIDGE (P1)'),
              p2: t('SOLAR-DECK (S2)', 'SOLAR DECK (P2)'),
              hintTitle: t('ORBITAL-4 · SYSTEM-HINWEISE (1–6)', 'ORBITAL-4 · SYSTEM HINTS (1–6)'),
              hints: lang === 'en' ? ORBITAL_HINTS_EN : ORBITAL_HINTS_DE,
              topicLabels: lang === 'en' ? ORBITAL_TOPICS_EN : ORBITAL_TOPICS_DE,
            }
          : scenario === 'abyss'
      ? {
          logo: 'ABYSS-9',
          p1: t('BRÜCKE (S1)', 'BRIDGE (P1)'),
          p2: t('MASCHINENRAUM (S2)', 'ENGINE ROOM (P2)'),
          hintTitle: t('ABYSS-9 · SYSTEM-HINWEISE (1–8)', 'ABYSS-9 · SYSTEM HINTS (1–8)'),
          hints: lang === 'en' ? HINTS_EN.abyss : ABYSS_HINTS,
          topicLabels: lang === 'en' ? TOPIC_LABELS_EN.abyss : ABYSS_TOPIC_LABELS,
        }
      : scenario === 'nocturne'
        ? {
            logo: 'VILLA NOCTURNE',
            p1: t('TISCH WEST (S1)', 'WEST DESK (P1)'),
            p2: t('TISCH OST (S2)', 'EAST DESK (P2)'),
            hintTitle: t('NOCTURNE · SIEGEL-HINWEISE', 'NOCTURNE · SEAL HINTS'),
            hints: lang === 'en' ? HINTS_EN.nocturne : NOCTURNE_HINTS,
            topicLabels:
              lang === 'en' ? TOPIC_LABELS_EN.nocturne : ['📯 Safe', '🦉 Glyphen', '❖ Matrix', '✒ Chiffre'],
          }
        : scenario === 'lab13'
          ? {
              logo: t('LABOR 13', 'LAB 13'),
              p1: t('KAMMER A (S1)', 'CHAMBER A (P1)'),
              p2: t('KAMMER B (S2)', 'CHAMBER B (P2)'),
              hintTitle: t('FORENSIK-HANDBUCH · HINWEISE', 'FORENSICS MANUAL · HINTS'),
              hints: lang === 'en' ? HINTS_EN.lab13 : LAB13_HINTS,
              topicLabels: undefined,
            }
          : scenario === 'chronos'
            ? {
                logo: 'ATELIER CHRONOS',
                p1: t('WERKBANK A (S1)', 'WORKBENCH A (P1)'),
                p2: t('WERKBANK B (S2)', 'WORKBENCH B (P2)'),
                hintTitle: t('MEISTER-NOTIZBUCH · HINWEISE', "MASTER'S NOTEBOOK · HINTS"),
                hints: lang === 'en' ? HINTS_EN.chronos : CHRONOS_HINTS,
                topicLabels: undefined,
              }
            : {
                logo: t('SEKTOR 07', 'SECTOR 07'),
                p1: t('LEITSTAND A (S1)', 'DESK A (P1)'),
                p2: t('LEITSTAND B (S2)', 'DESK B (P2)'),
                hintTitle: t('FUNK-HANDBUCH · HINWEISE', 'RADIO MANUAL · HINTS'),
                hints: lang === 'en' ? HINTS_EN.sektor07 : HINTS,
                topicLabels: undefined,
              };

  const effectiveNow = now - clockOffsetMs;
  const elapsedMs =
    !timerArmedRef.current && state.phase !== 'escaped'
      ? 0
      : Math.max(0, (state.escapedAt ?? effectiveNow) - state.startedAt);
  const partnerActiveRecently =
    mode === 'online' &&
    state.lastPartnerRole !== null &&
    state.lastPartnerRole !== role &&
    state.lastPartnerActionAt !== null &&
    effectiveNow - state.lastPartnerActionAt < 2500;

  const anyModalOpen = awaitingHostSync || showIntro || showHints || inspectModal !== null;

  return (
    <div className="app-shell">
      {knockToast && <div className="knock-toast">{knockToast}</div>}

      <header className="top-hud">
        <div className="hud-left">
          <div className="hud-logo">{roomMeta.logo}</div>

          {scenario === 'express' && isExpressState(state) ? (
            <div className="phase-stepper" title={t('Gelöste Zug-Systeme (von 6)', 'Solved train systems (out of 6)')}>
              <span className={`phase-dot ${countExpressSolved(state) === 6 ? 'done' : 'active'}`}>
                {countExpressSolved(state)}/6 SYS
              </span>
            </div>
          ) : scenario === 'sternwarte' && isObservatoryState(state) ? (
            <div className="phase-stepper" title={t('Gelöste Sternwarte-Systeme (von 6)', 'Solved observatory systems (out of 6)')}>
              <span className={`phase-dot ${countObservatorySolved(state) === 6 ? 'done' : 'active'}`}>
                {countObservatorySolved(state)}/6 SYS
              </span>
            </div>
          ) : scenario === 'orbital' && isOrbitalState(state) ? (
            <div className="phase-stepper" title={t('Gelöste Stations-Systeme (von 6)', 'Solved station systems (out of 6)')}>
              <span className={`phase-dot ${countOrbitalSolved(state) === 6 ? 'done' : 'active'}`}>
                {countOrbitalSolved(state)}/6 SYS
              </span>
            </div>
          ) : scenario === 'abyss' && isAbyssState(state) ? (
            <div className="phase-stepper" title={t('Gelöste U-Boot-Systeme (von 8)', 'Solved submarine systems (out of 8)')}>
              <span className={`phase-dot ${countSolvedSystems(state) === 8 ? 'done' : 'active'}`}>
                {countSolvedSystems(state)}/8 SYS
              </span>
            </div>
          ) : scenario === 'nocturne' && isNocturneState(state) ? (
            <div className="phase-stepper" title={t('4 unabhängige Siegel (beliebige Reihenfolge)', '4 independent seals (any order)')}>
              <span className={`phase-dot ${state.seal1Solved ? 'done' : 'active'}`}>📯</span>
              <span className={`phase-dot ${state.seal2Solved ? 'done' : 'active'}`}>🦉</span>
              <span className={`phase-dot ${state.seal3Solved ? 'done' : 'active'}`}>❖</span>
              <span className={`phase-dot ${state.seal4Solved ? 'done' : 'active'}`}>✒</span>
            </div>
          ) : (
            <div className="phase-stepper" title={t('Aktuelle Rätsel-Phase', 'Current puzzle phase')}>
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
                title={t('Zwischen Spieler 1 und Spieler 2 wechseln', 'Switch between Player 1 and Player 2')}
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
                  ? `${t('S1', 'P1')} · ${roomMeta.p1.replace(/ \((S1|P1)\)/, '')}`
                  : `${t('S2', 'P2')} · ${roomMeta.p2.replace(/ \((S2|P2)\)/, '')}`}
              </span>
              <span className="room-code-chip">
                {t('RAUM', 'ROOM')}: {roomCode}
              </span>
              <button
                type="button"
                className="copy-link-btn"
                onClick={copyInviteLink}
                title={t('Einladungslink für Partner kopieren', 'Copy invite link for partner')}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? t('KOPIERT!', 'COPIED!') : 'LINK'}</span>
              </button>
              <span className={`conn-badge status-${connStatus}`} title={connDetail || t('Verbindungsstatus', 'Connection status')}>
                {connStatus === 'connected' || connStatus === 'local-tab' ? <Wifi size={14} /> : <WifiOff size={14} />}
                <span>
                  {connStatus === 'connected'
                    ? 'ONLINE'
                    : connStatus === 'local-tab'
                      ? 'TAB-SYNC'
                      : connStatus === 'waiting'
                        ? t('WARTE…', 'WAIT…')
                        : connStatus === 'connecting'
                          ? t('VERBINDE…', 'CONNECT…')
                          : t('LOKAL', 'LOCAL')}
                </span>
              </span>
              {partnerActiveRecently && <span className="partner-ping">{t('⚡ AKTIV', '⚡ ACTIVE')}</span>}
            </div>
          )}
        </div>

        <div className="hud-right">
          <div className="hud-timer">{formatClock(elapsedMs)}</div>
          <button
            type="button"
            className="hud-btn"
            onClick={handleKnock}
            title={t('Klopf-Signal an den Partner schicken', 'Send knock signal to your partner')}
          >
            <BellRing size={14} />
            <span>{t('KLOPFEN', 'KNOCK')}</span>
          </button>
          <button
            type="button"
            className={`hud-btn ${showScratchpad ? 'is-toggled' : ''}`}
            onClick={() => setShowScratchpad((s) => !s)}
            title={t('Persönlichen Notizblock ein-/ausklappen', 'Toggle personal notepad')}
          >
            <StickyNote size={14} />
            <span>{t('NOTIZEN', 'NOTES')}</span>
          </button>
          <button
            type="button"
            className="hud-btn icon-only"
            onClick={handleResetNotes}
            title={t('Verschobene Zettel & Klappen aufräumen', 'Reset dragged notes & panels')}
          >
            <LayoutGrid size={15} />
          </button>
          <button type="button" className="hud-btn hint-btn" onClick={() => setShowHints(true)}>
            <Lightbulb size={14} />
            <span>{t('TIPPS', 'HINTS')}</span>
          </button>
          <button
            type="button"
            className="hud-btn hud-lang-btn"
            onClick={toggleLang}
            title={t('Sprache wechseln (DE / EN)', 'Switch language (EN / DE)')}
          >
            {lang.toUpperCase()}
          </button>
          <button
            type="button"
            className={`hud-btn icon-only ${ambientOn ? 'is-toggled' : ''}`}
            onClick={toggleAmbient}
            title={
              ambientOn
                ? t('Hintergrund-Ambiente ausschalten', 'Turn off ambient audio')
                : t('Hintergrund-Ambiente einschalten', 'Turn on ambient audio')
            }
          >
            <Radio size={15} />
          </button>
          <button
            type="button"
            className="hud-btn icon-only"
            onClick={toggleMute}
            title={muted ? t('Ton einschalten', 'Unmute audio') : t('Stumm schalten', 'Mute audio')}
          >
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
          <button
            type="button"
            className="hud-btn icon-only"
            onClick={handleLeaveLobby}
            title={t('Zur Lobby', 'Back to Lobby')}
          >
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
            <Suspense
              fallback={
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--font-mono)',
                    color: '#94a3b8',
                    letterSpacing: '0.16em',
                  }}
                >
                  {t('LADE RAUM-SYSTEME…', 'LOADING ROOM SYSTEMS…')}
                </div>
              }
            >
              {scenario === 'express' && isExpressState(state) ? (
                role === 'p1' ? (
                  <Player1Express state={state} isSolo={mode === 'solo'} dispatch={(a) => dispatch(a)} />
                ) : (
                  <Player2Express state={state} isSolo={mode === 'solo'} dispatch={(a) => dispatch(a)} />
                )
              ) : scenario === 'sternwarte' && isObservatoryState(state) ? (
                role === 'p1' ? (
                  <Player1Observatory state={state} isSolo={mode === 'solo'} dispatch={(a) => dispatch(a)} />
                ) : (
                  <Player2Observatory state={state} isSolo={mode === 'solo'} dispatch={(a) => dispatch(a)} />
                )
              ) : scenario === 'orbital' && isOrbitalState(state) ? (
                role === 'p1' ? (
                  <Player1Orbital state={state} isSolo={mode === 'solo'} dispatch={(a) => dispatch(a)} />
                ) : (
                  <Player2Orbital state={state} isSolo={mode === 'solo'} dispatch={(a) => dispatch(a)} />
                )
              ) : scenario === 'abyss' && isAbyssState(state) ? (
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
                    modalOpen={anyModalOpen}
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
              ) : !isChronosState(state) &&
                !isLab13State(state) &&
                !isNocturneState(state) &&
                !isAbyssState(state) &&
                !isExpressState(state) &&
                !isObservatoryState(state) &&
                !isOrbitalState(state) ? (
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
            </Suspense>
          </div>
        </div>
      </main>

      {awaitingHostSync && (
        <div className="modal-backdrop">
          <div className="modal-panel clean-intro-modal">
            <div className="clean-intro-icon">
              {connStatus === 'timeout' || connStatus === 'error' ? <WifiOff size={22} /> : <Wifi size={22} />}
            </div>
            <h2 className="clean-intro-title">
              {connStatus === 'timeout'
                ? t('Raum nicht gefunden', 'Room Not Found')
                : t(`Verbinde mit Raum ${roomCode}…`, `Connecting to Room ${roomCode}…`)}
            </h2>
            <p className="clean-intro-story">
              {connDetail ||
                t(
                  'Raum und freie Spielerrolle werden automatisch vom Host geladen.',
                  'Loading room and assigned player role from host automatically.'
                )}
            </p>
            <div className="dock-actions-row" style={{ width: '100%', justifyContent: 'center' }}>
              {(connStatus === 'timeout' || connStatus === 'error') && (
                <button
                  type="button"
                  className="clean-btn btn-primary"
                  onClick={() => syncRef.current?.retryConnect()}
                >
                  <RotateCcw size={15} />
                  <span>{t('Erneut versuchen', 'Retry')}</span>
                </button>
              )}
              <button type="button" className="clean-btn btn-ghost" onClick={handleLeaveLobby}>
                <LogOut size={15} />
                <span>{t('Zur Lobby', 'Back to Lobby')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {!awaitingHostSync && showIntro && (
        <IntroBriefing
          scenario={scenario}
          role={role}
          isSolo={mode === 'solo'}
          canSwitchRole={mode === 'solo' || isHost}
          onSelectRole={(nextRole) => {
            if (nextRole !== role) {
              roleRef.current = nextRole;
              setRole(nextRole);
              bunkerAudio.playSwitch(true);
              if (mode === 'online' && isHost) {
                syncRef.current?.broadcastFullState(stateRef.current);
              }
            }
          }}
          onBegin={() => {
            if (mode === 'solo' && !timerArmedRef.current) {
              timerArmedRef.current = true;
              const stamped = { ...stateRef.current, startedAt: Date.now() } as AnyGameState;
              stateRef.current = stamped;
              setState(stamped);
            }
            setShowIntro(false);
            bunkerAudio.playSwitch(true);
          }}
        />
      )}

      {showScratchpad && (
        <Scratchpad
          storageKey={`sektor07-notes-${scenario}-${roomCode}-${role}`}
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
          onUnlockHint={(phaseNum, targetTier) =>
            dispatch({ type: 'UNLOCK_HINT', phase: phaseNum, targetTier, by: role } as AnyGameAction)
          }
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
                aria-label={t('Schließen', 'Close')}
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
