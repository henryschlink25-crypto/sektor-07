import {
  CHRONOS_SYNC_ONLINE_MS,
  CHRONOS_SYNC_SOLO_MS,
  CHRONOS_TARGET_CODE,
  CLOCK_BELLS,
  MAZE_LAYOUT,
  TARGET_COMBO,
} from './constants';
import { ChronosAction, ChronosState, PlayerRole } from './types';

export function createChronosInitialState(): ChronosState {
  return {
    scenario: 'chronos',
    phase: 1,

    comboDigits: [0, 0, 0, 0],
    lastCheckedCorrectCount: null,
    comboSolved: false,
    comboErrorAt: null,

    clockHour: 12,
    clockMinIdx: 0,
    lockedBells: [false, false, false],
    bellErrorAt: null,

    mazePos: { x: 0, y: 0 },
    collectedSeals: 0,
    mazeTrapAt: null,
    mazeSolved: false,

    codeInput: '',
    codeSolved: false,
    codeErrorAt: null,
    finalKeyTurnedAt: {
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

export function getActiveBellIndex(lockedBells: [boolean, boolean, boolean]): number | null {
  const idx = lockedBells.findIndex((b) => !b);
  return idx === -1 ? null : idx;
}

export function getGearAngles(state: ChronosState): {
  hourAngle: number;
  minAngle: number;
  hourAligned: boolean;
  minAligned: boolean;
  bothAligned: boolean;
} {
  const activeIdx = getActiveBellIndex(state.lockedBells);
  if (activeIdx === null) {
    return { hourAngle: 0, minAngle: 0, hourAligned: true, minAligned: true, bothAligned: true };
  }
  const target = CLOCK_BELLS[activeIdx];
  const hourDiff = (state.clockHour - target.targetHour + 12) % 12;
  const minDiff = (state.clockMinIdx - target.targetMinIdx + 4) % 4;
  const hourAligned = hourDiff === 0;
  const minAligned = minDiff === 0;
  return {
    hourAngle: hourDiff * 30,
    minAngle: minDiff * 90,
    hourAligned,
    minAligned,
    bothAligned: hourAligned && minAligned,
  };
}

export function applyChronosAction(state: ChronosState, action: ChronosAction): ChronosState {
  const now = Date.now();

  if (action.type === 'SYNC_FULL_STATE') {
    return action.state;
  }

  if (action.type === 'RESET_GAME') {
    return createChronosInitialState();
  }

  const withActivity = (next: ChronosState, by: PlayerRole): ChronosState => ({
    ...next,
    lastPartnerActionAt: now,
    lastPartnerRole: by,
  });

  switch (action.type) {
    case 'STEP_COMBO_DIGIT': {
      if (state.comboSolved) return state;
      const nextDigits = [...state.comboDigits] as [number, number, number, number];
      nextDigits[action.index] = (nextDigits[action.index] + action.delta + 10) % 10;
      return withActivity(
        {
          ...state,
          comboDigits: nextDigits,
          comboErrorAt: null,
        },
        action.by
      );
    }

    case 'SUBMIT_COMBO': {
      if (state.comboSolved) return state;
      let correctCount = 0;
      for (let i = 0; i < 4; i++) {
        if (state.comboDigits[i] === TARGET_COMBO[i]) correctCount++;
      }
      if (correctCount === 4) {
        return withActivity(
          {
            ...state,
            lastCheckedCorrectCount: 4,
            comboSolved: true,
            comboErrorAt: null,
            phase: state.phase === 1 ? 2 : state.phase,
          },
          action.by
        );
      }
      return withActivity(
        {
          ...state,
          lastCheckedCorrectCount: correctCount,
          comboErrorAt: now,
        },
        action.by
      );
    }

    case 'ADJUST_CLOCK_HOUR': {
      if (!state.comboSolved || state.lockedBells.every(Boolean)) return state;
      const nextHour = ((state.clockHour - 1 + action.delta + 12) % 12) + 1;
      return withActivity(
        {
          ...state,
          clockHour: nextHour,
          bellErrorAt: null,
        },
        action.by
      );
    }

    case 'ADJUST_CLOCK_MIN': {
      if (!state.comboSolved || state.lockedBells.every(Boolean)) return state;
      const nextMin = (state.clockMinIdx + action.delta + 4) % 4;
      return withActivity(
        {
          ...state,
          clockMinIdx: nextMin,
          bellErrorAt: null,
        },
        action.by
      );
    }

    case 'LOCK_BELL': {
      if (!state.comboSolved) return state;
      const activeIdx = getActiveBellIndex(state.lockedBells);
      if (activeIdx === null) return state;
      const { bothAligned } = getGearAngles(state);
      if (bothAligned) {
        const nextBells = [...state.lockedBells] as [boolean, boolean, boolean];
        nextBells[activeIdx] = true;
        const allLocked = nextBells.every(Boolean);
        return withActivity(
          {
            ...state,
            lockedBells: nextBells,
            bellErrorAt: null,
            phase: allLocked && state.phase === 2 ? 3 : state.phase,
          },
          action.by
        );
      }
      return withActivity(
        {
          ...state,
          bellErrorAt: now,
        },
        action.by
      );
    }

    case 'MOVE_MAZE': {
      if (!state.lockedBells.every(Boolean) || state.mazeSolved) return state;
      const { x, y } = action;
      if (x < 0 || x > 3 || y < 0 || y > 3) return state;
      // Must be orthogonally adjacent (Manhattan distance === 1)
      const dist = Math.abs(x - state.mazePos.x) + Math.abs(y - state.mazePos.y);
      if (dist !== 1) return state;

      const cell = MAZE_LAYOUT[y][x];
      if (cell === 'trap') {
        return withActivity(
          {
            ...state,
            mazePos: { x: 0, y: 0 },
            collectedSeals: 0,
            mazeTrapAt: now,
          },
          action.by
        );
      }

      let nextSeals = state.collectedSeals;
      if (cell === 'sun' && nextSeals === 0) nextSeals = 1;
      else if (cell === 'moon' && nextSeals === 1) nextSeals = 2;
      else if (cell === 'star' && nextSeals === 2) nextSeals = 3;

      const reachedGoal = cell === 'goal' && nextSeals === 3;
      return withActivity(
        {
          ...state,
          mazePos: { x, y },
          collectedSeals: nextSeals,
          mazeTrapAt: null,
          mazeSolved: reachedGoal,
          phase: reachedGoal ? 4 : state.phase,
        },
        action.by
      );
    }

    case 'PRESS_CODE_KEY': {
      if (!state.mazeSolved || state.codeSolved) return state;
      if (state.codeInput.length >= 6) return state;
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
      if (!state.mazeSolved || state.codeSolved || state.codeInput.length === 0) return state;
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
      if (!state.mazeSolved || state.codeSolved) return state;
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
      if (!state.mazeSolved || state.codeSolved) return state;
      if (state.codeInput === CHRONOS_TARGET_CODE) {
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

    case 'TURN_FINAL_KEY': {
      if (!state.codeSolved || state.phase === 'escaped') return state;
      const windowMs = action.isSolo ? CHRONOS_SYNC_SOLO_MS : CHRONOS_SYNC_ONLINE_MS;
      const otherRole: PlayerRole = action.role === 'p1' ? 'p2' : 'p1';
      const otherTime = state.finalKeyTurnedAt[otherRole];

      const nextTurned = {
        ...state.finalKeyTurnedAt,
        [action.role]: now,
      };

      const canDecide = action.isSolo || action.authoritativelyEvaluated !== false;
      const isSynced = canDecide && otherTime !== null && Math.abs(now - otherTime) <= windowMs;

      return withActivity(
        {
          ...state,
          finalKeyTurnedAt: nextTurned,
          phase: isSynced ? 'escaped' : state.phase,
          escapedAt: isSynced ? now : state.escapedAt,
        },
        action.role
      );
    }

    case 'UNLOCK_HINT': {
      const cur = state.unlockedHintTier[action.phase] ?? 0;
      const nextTier = Math.min(3, action.targetTier ?? cur + 1);
      if (cur >= nextTier) return state;
      return withActivity(
        {
          ...state,
          hintsUsed: state.hintsUsed + (nextTier - cur),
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
