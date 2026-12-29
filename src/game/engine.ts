import {
  LAMPS,
  RADIO_CHANNELS,
  SYNC_WINDOW_ONLINE_MS,
  SYNC_WINDOW_SOLO_MS,
  TARGET_CABLES,
  TARGET_CODE,
  TARGET_SWITCHES,
} from './constants';
import { CableColor, GameAction, GameState } from './types';

export function createInitialState(): GameState {
  return {
    phase: 1,
    switches: [false, false, false, false, false],
    powerRestored: false,
    powerErrorAt: null,

    radioFreq: 100.0,
    lockedChannels: [false, false, false],
    lockErrorAt: null,

    cables: {
      red: null,
      blue: null,
      yellow: null,
      green: null,
    },
    patchSolved: false,

    codeInput: '',
    codeSolved: false,
    codeErrorAt: null,
    finalButtonPressedAt: {
      p1: null,
      p2: null,
    },

    startedAt: Date.now(),
    escapedAt: null,
    hintsUsed: 0,
    unlockedHintTier: { 1: 0, 2: 0, 3: 0, 4: 0 },
    lastPartnerActionAt: null,
    lastPartnerRole: null,
  };
}

export function getLampStates(switches: [boolean, boolean, boolean, boolean, boolean]): Record<string, boolean> {
  const result: Record<string, boolean> = {};
  for (const lamp of LAMPS) {
    result[lamp.id] = switches[lamp.controlledBySwitchIndex];
  }
  return result;
}

export function getSignalStrength(freq: number, lockedChannels: [boolean, boolean, boolean]): {
  strength: number;
  matchingChannelIndex: number | null;
  nearAlreadyLocked: boolean;
} {
  let bestStrength = 4;
  let matchingChannelIndex: number | null = null;
  let nearAlreadyLocked = false;

  RADIO_CHANNELS.forEach((ch, idx) => {
    const dist = Math.abs(freq - ch.targetFreq);
    if (lockedChannels[idx]) {
      if (dist <= 0.5) nearAlreadyLocked = true;
      return;
    }
    const s = Math.round(100 * Math.exp(-(dist * dist) / 14));
    if (s > bestStrength) {
      bestStrength = s;
    }
    if (dist <= 0.5) {
      matchingChannelIndex = idx;
      bestStrength = dist === 0 ? 100 : 95;
    }
  });

  return { strength: Math.max(4, Math.min(100, bestStrength)), matchingChannelIndex, nearAlreadyLocked };
}

export function isCableCorrect(cables: GameState['cables'], color: CableColor): boolean {
  const current = cables[color];
  if (!current) return false;
  const target = TARGET_CABLES[color];
  return current.from === target.from && current.to === target.to;
}

export function isFirstThreeCablesCorrect(cables: GameState['cables']): boolean {
  return (
    isCableCorrect(cables, 'red') &&
    isCableCorrect(cables, 'blue') &&
    isCableCorrect(cables, 'yellow')
  );
}

export function isAllFourCablesCorrect(cables: GameState['cables']): boolean {
  return isFirstThreeCablesCorrect(cables) && isCableCorrect(cables, 'green');
}

export function applyAction(state: GameState, action: GameAction): GameState {
  const now = Date.now();

  if (action.type === 'SYNC_FULL_STATE') {
    return action.state;
  }

  if (action.type === 'RESET_GAME') {
    return createInitialState();
  }

  const withActivity = (next: GameState, by: 'p1' | 'p2'): GameState => ({
    ...next,
    lastPartnerActionAt: now,
    lastPartnerRole: by,
  });

  switch (action.type) {
    case 'TOGGLE_SWITCH': {
      if (state.powerRestored) return state;
      const nextSwitches = [...state.switches] as [boolean, boolean, boolean, boolean, boolean];
      nextSwitches[action.index] = !nextSwitches[action.index];
      return withActivity(
        {
          ...state,
          switches: nextSwitches,
          powerErrorAt: null,
        },
        action.by
      );
    }

    case 'SUBMIT_POWER': {
      if (state.powerRestored) return state;
      const matches = state.switches.every((val, i) => val === TARGET_SWITCHES[i]);
      if (matches) {
        return withActivity(
          {
            ...state,
            powerRestored: true,
            powerErrorAt: null,
            phase: state.phase === 1 ? 2 : state.phase,
          },
          action.by
        );
      }
      return withActivity(
        {
          ...state,
          powerErrorAt: now,
        },
        action.by
      );
    }

    case 'SET_RADIO_FREQ': {
      if (!state.powerRestored) return state;
      const clamped = Math.round(Math.max(100, Math.min(150, action.freq)) * 2) / 2;
      return withActivity(
        {
          ...state,
          radioFreq: clamped,
          lockErrorAt: null,
        },
        action.by
      );
    }

    case 'LOCK_CHANNEL': {
      if (!state.powerRestored) return state;
      const { matchingChannelIndex } = getSignalStrength(state.radioFreq, state.lockedChannels);
      if (matchingChannelIndex !== null) {
        const nextLocked = [...state.lockedChannels] as [boolean, boolean, boolean];
        nextLocked[matchingChannelIndex] = true;
        const allLocked = nextLocked.every(Boolean);
        return withActivity(
          {
            ...state,
            radioFreq: RADIO_CHANNELS[matchingChannelIndex].targetFreq,
            lockedChannels: nextLocked,
            lockErrorAt: null,
            phase: allLocked && state.phase === 2 ? 3 : state.phase,
          },
          action.by
        );
      }
      return withActivity(
        {
          ...state,
          lockErrorAt: now,
        },
        action.by
      );
    }

    case 'CONNECT_CABLE': {
      if (!state.powerRestored || !state.lockedChannels.every(Boolean) || state.patchSolved) return state;
      // Remove any existing cable using either the same `from` or `to` jack
      const nextCables = { ...state.cables };
      (Object.keys(nextCables) as CableColor[]).forEach((col) => {
        const conn = nextCables[col];
        if (conn && (conn.from === action.from || conn.to === action.to)) {
          nextCables[col] = null;
        }
      });
      nextCables[action.color] = { from: action.from, to: action.to };

      const solved = isAllFourCablesCorrect(nextCables);
      return withActivity(
        {
          ...state,
          cables: nextCables,
          patchSolved: solved,
          phase: solved ? 4 : state.phase,
        },
        action.by
      );
    }

    case 'DISCONNECT_CABLE': {
      if (!state.powerRestored || !state.lockedChannels.every(Boolean) || state.patchSolved) return state;
      return withActivity(
        {
          ...state,
          cables: {
            ...state.cables,
            [action.color]: null,
          },
        },
        action.by
      );
    }

    case 'PRESS_CODE_KEY': {
      if (!state.patchSolved || state.codeSolved) return state;
      if (state.codeInput.length >= 5) return state;
      return withActivity(
        {
          ...state,
          codeInput: state.codeInput + action.char,
          codeErrorAt: null,
        },
        action.by
      );
    }

    case 'BACKSPACE_CODE': {
      if (!state.patchSolved || state.codeSolved || state.codeInput.length === 0) return state;
      return withActivity(
        {
          ...state,
          codeInput: state.codeInput.slice(0, -1),
          codeErrorAt: null,
        },
        action.by
      );
    }

    case 'CLEAR_CODE': {
      if (!state.patchSolved || state.codeSolved) return state;
      return withActivity(
        {
          ...state,
          codeInput: '',
          codeErrorAt: null,
        },
        action.by
      );
    }

    case 'SUBMIT_CODE': {
      if (!state.patchSolved || state.codeSolved) return state;
      if (state.codeInput === TARGET_CODE) {
        return withActivity(
          {
            ...state,
            codeSolved: true,
            codeErrorAt: null,
          },
          action.by
        );
      }
      return withActivity(
        {
          ...state,
          codeInput: '',
          codeErrorAt: now,
        },
        action.by
      );
    }

    case 'PRESS_FINAL_BUTTON': {
      if (!state.codeSolved || state.phase === 'escaped') return state;
      const windowMs = action.isSolo ? SYNC_WINDOW_SOLO_MS : SYNC_WINDOW_ONLINE_MS;
      const otherRole = action.role === 'p1' ? 'p2' : 'p1';
      const otherTime = state.finalButtonPressedAt[otherRole];

      const nextPressed = {
        ...state.finalButtonPressedAt,
        [action.role]: now,
      };

      // In online mode, only the host (authoritativelyEvaluated !== false) decides victory to prevent split-brain
      const canDecideEscape = action.isSolo || action.authoritativelyEvaluated !== false;
      const isSynced =
        canDecideEscape && otherTime !== null && Math.abs(now - otherTime) <= windowMs;

      return withActivity(
        {
          ...state,
          finalButtonPressedAt: nextPressed,
          phase: isSynced ? 'escaped' : state.phase,
          escapedAt: isSynced ? now : state.escapedAt,
        },
        action.role
      );
    }

    case 'UNLOCK_HINT': {
      const currentTier = state.unlockedHintTier[action.phase] ?? 0;
      const nextTier = Math.min(3, action.targetTier ?? currentTier + 1);
      if (currentTier >= nextTier) return state;
      return withActivity(
        {
          ...state,
          hintsUsed: state.hintsUsed + (nextTier - currentTier),
          unlockedHintTier: {
            ...state.unlockedHintTier,
            [action.phase]: nextTier,
          },
        },
        action.by
      );
    }

    default:
      return state;
  }
}
