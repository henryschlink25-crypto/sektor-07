import {
  ABYSS_SYNC_ONLINE_MS,
  ABYSS_SYNC_SOLO_MS,
  SONAR_MAP,
  TARGET_KIEL,
  TARGET_LOG_SAFE,
  TARGET_MANOMETERS,
  TARGET_META_CODE,
  TARGET_PIGPEN_WORD,
  TARGET_PORT_WEIGHT,
  TARGET_STARBOARD_WEIGHT,
  TRIM_WEIGHTS,
} from './constants';
import { AbyssAction, AbyssState, PlayerRole } from './types';

export function createAbyssInitialState(): AbyssState {
  return {
    scenario: 'abyss',
    phase: 1,

    valves: [1, 1, 1, 1],
    p1ValvesSolved: false,
    valvesErrorAt: null,
    valvesTimerStartedAt: null,
    valvesTimedOutAt: null,

    logicSwitches: [false, false, false, false, false, false],
    lastGateFeedback: null,
    p2ReactorSolved: false,
    reactorErrorAt: null,

    logSafeInput: '',
    p3LogSafeSolved: false,
    logSafeErrorAt: null,

    cardanLocation: 'locked',
    cardanRotation: 0,
    kielInput: '',
    p4CardanSolved: false,
    kielErrorAt: null,

    pigpenInput: '',
    p5PigpenSolved: false,
    pigpenErrorAt: null,

    subPos: { x: 0, y: 4 }, // A5
    buoysCollected: 0,
    sonarHitAt: null,
    p6SonarSolved: false,
    sonarTimerStartedAt: null,
    sonarTimedOutAt: null,

    trimSides: ['port', 'port', 'port', 'starboard', 'starboard', 'starboard', 'starboard'],
    p7TrimSolved: false,
    trimErrorAt: null,

    metaCodeInput: '',
    p8MetaCodeSolved: false,
    metaCodeErrorAt: null,
    finalSurfacePressedAt: { p1: null, p2: null },

    startedAt: Date.now(),
    escapedAt: null,
    hintsUsed: 0,
    unlockedHintTier: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 },
    lastPartnerActionAt: null,
    lastPartnerRole: null,
  };
}

export function getManometerReadings(valves: [number, number, number, number]) {
  const [v1, v2, v3, v4] = valves;
  return {
    m1: 2 * v1 + v2,
    m2: v2 + 2 * v3,
    m3: v1 + v3 + 2 * v4,
  };
}

export function evaluateLogicGates(sw: [boolean, boolean, boolean, boolean, boolean, boolean]): [boolean, boolean, boolean, boolean] {
  const [a, b, c, d, e, f] = sw;
  const q1 = a && !b;
  const q2 = b !== c;
  const q3 = (c && d) !== e;
  const q4 = !d && !f;
  return [q1, q2, q3, q4];
}

export function getTrimTotals(sides: AbyssState['trimSides']) {
  let port = 0;
  let starboard = 0;
  TRIM_WEIGHTS.forEach((w, i) => {
    if (sides[i] === 'port') port += w;
    else starboard += w;
  });
  return { port, starboard };
}

export function allSevenSystemsSolved(s: AbyssState): boolean {
  return (
    s.p1ValvesSolved &&
    s.p2ReactorSolved &&
    s.p3LogSafeSolved &&
    s.p4CardanSolved &&
    s.p5PigpenSolved &&
    s.p6SonarSolved &&
    s.p7TrimSolved
  );
}

export function countSolvedSystems(s: AbyssState): number {
  return [
    s.p1ValvesSolved,
    s.p2ReactorSolved,
    s.p3LogSafeSolved,
    s.p4CardanSolved,
    s.p5PigpenSolved,
    s.p6SonarSolved,
    s.p7TrimSolved,
    s.p8MetaCodeSolved,
  ].filter(Boolean).length;
}

export function applyAbyssAction(state: AbyssState, action: AbyssAction): AbyssState {
  const now = Date.now();

  if (action.type === 'SYNC_FULL_STATE') return action.state;
  if (action.type === 'RESET_GAME') return createAbyssInitialState();

  const withActivity = (next: AbyssState, by: PlayerRole): AbyssState => {
    const solved = countSolvedSystems(next);
    const derivedPhase: AbyssState['phase'] =
      next.phase === 'escaped' ? 'escaped' : solved >= 6 ? 4 : solved >= 4 ? 3 : solved >= 2 ? 2 : 1;
    return {
      ...next,
      phase: derivedPhase,
      lastPartnerActionAt: now,
      lastPartnerRole: by,
    };
  };

  switch (action.type) {
    case 'STEP_VALVE': {
      if (state.p1ValvesSolved) return state;
      const next = [...state.valves] as [number, number, number, number];
      next[action.index] = Math.max(0, Math.min(5, next[action.index] + action.delta));
      return withActivity(
        {
          ...state,
          valves: next,
          valvesErrorAt: null,
          valvesTimerStartedAt: state.valvesTimerStartedAt ?? now,
        },
        action.by
      );
    }

    case 'SUBMIT_VALVES': {
      if (state.p1ValvesSolved) return state;
      const { m1, m2, m3 } = getManometerReadings(state.valves);
      const allPositive = state.valves.every((v) => v >= 1 && v <= 5);
      const allDistinct = new Set(state.valves).size === 4;
      const ok =
        allPositive &&
        allDistinct &&
        m1 === TARGET_MANOMETERS.m1 &&
        m2 === TARGET_MANOMETERS.m2 &&
        m3 === TARGET_MANOMETERS.m3;
      if (ok) {
        return withActivity(
          {
            ...state,
            p1ValvesSolved: true,
            valvesErrorAt: null,
            valvesTimerStartedAt: null,
            cardanLocation: 'p2',
          },
          action.by
        );
      }
      return withActivity({ ...state, valvesErrorAt: now }, action.by);
    }

    case 'TIMEOUT_VALVES': {
      if (state.p1ValvesSolved || state.valvesTimerStartedAt === null) return state;
      return {
        ...state,
        valves: [1, 1, 1, 1],
        valvesTimerStartedAt: null,
        valvesTimedOutAt: now,
        valvesErrorAt: now,
      };
    }

    case 'TOGGLE_LOGIC_SW': {
      if (state.p2ReactorSolved) return state;
      const next = [...state.logicSwitches] as AbyssState['logicSwitches'];
      next[action.index] = !next[action.index];
      return withActivity({ ...state, logicSwitches: next, reactorErrorAt: null }, action.by);
    }

    case 'SUBMIT_REACTOR': {
      if (state.p2ReactorSolved) return state;
      const gates = evaluateLogicGates(state.logicSwitches);
      const activeCount = state.logicSwitches.filter(Boolean).length;
      const ok = gates.every(Boolean) && activeCount === 3;
      if (ok) {
        return withActivity(
          {
            ...state,
            lastGateFeedback: gates,
            p2ReactorSolved: true,
            reactorErrorAt: null,
          },
          action.by
        );
      }
      return withActivity(
        {
          ...state,
          lastGateFeedback: gates,
          reactorErrorAt: now,
        },
        action.by
      );
    }

    case 'PRESS_LOG_DIGIT': {
      if (state.p3LogSafeSolved || state.logSafeInput.length >= 4) return state;
      return withActivity({ ...state, logSafeInput: state.logSafeInput + action.digit, logSafeErrorAt: null }, action.by);
    }

    case 'BACKSPACE_LOG': {
      if (state.p3LogSafeSolved || state.logSafeInput.length === 0) return state;
      return withActivity({ ...state, logSafeInput: state.logSafeInput.slice(0, -1), logSafeErrorAt: null }, action.by);
    }

    case 'CLEAR_LOG': {
      if (state.p3LogSafeSolved) return state;
      return withActivity({ ...state, logSafeInput: '', logSafeErrorAt: null }, action.by);
    }

    case 'SUBMIT_LOG_SAFE': {
      if (state.p3LogSafeSolved) return state;
      if (state.logSafeInput === TARGET_LOG_SAFE) {
        return withActivity({ ...state, p3LogSafeSolved: true, logSafeErrorAt: null }, action.by);
      }
      return withActivity({ ...state, logSafeInput: '', logSafeErrorAt: now }, action.by);
    }

    case 'SEND_CARDAN': {
      if (state.cardanLocation !== action.from) return state;
      return withActivity(
        { ...state, cardanLocation: action.from === 'p1' ? 'p2' : 'p1' },
        action.from
      );
    }

    case 'ROTATE_CARDAN': {
      if (state.cardanLocation !== 'p1') return state;
      const nextRot = ((state.cardanRotation + 90) % 360) as 0 | 90 | 180 | 270;
      return withActivity({ ...state, cardanRotation: nextRot }, action.by);
    }

    case 'PRESS_KIEL_CHAR': {
      if (state.p4CardanSolved || state.kielInput.length >= 4) return state;
      return withActivity({ ...state, kielInput: state.kielInput + action.char, kielErrorAt: null }, action.by);
    }

    case 'BACKSPACE_KIEL': {
      if (state.p4CardanSolved || state.kielInput.length === 0) return state;
      return withActivity({ ...state, kielInput: state.kielInput.slice(0, -1), kielErrorAt: null }, action.by);
    }

    case 'CLEAR_KIEL': {
      if (state.p4CardanSolved) return state;
      return withActivity({ ...state, kielInput: '', kielErrorAt: null }, action.by);
    }

    case 'SUBMIT_KIEL': {
      if (state.p4CardanSolved) return state;
      if (state.kielInput === TARGET_KIEL) {
        return withActivity({ ...state, p4CardanSolved: true, kielErrorAt: null }, action.by);
      }
      return withActivity({ ...state, kielInput: '', kielErrorAt: now }, action.by);
    }

    case 'PRESS_PIGPEN_CHAR': {
      if (state.p5PigpenSolved || state.pigpenInput.length >= 5) return state;
      return withActivity({ ...state, pigpenInput: state.pigpenInput + action.char, pigpenErrorAt: null }, action.by);
    }

    case 'BACKSPACE_PIGPEN': {
      if (state.p5PigpenSolved || state.pigpenInput.length === 0) return state;
      return withActivity({ ...state, pigpenInput: state.pigpenInput.slice(0, -1), pigpenErrorAt: null }, action.by);
    }

    case 'CLEAR_PIGPEN': {
      if (state.p5PigpenSolved) return state;
      return withActivity({ ...state, pigpenInput: '', pigpenErrorAt: null }, action.by);
    }

    case 'SUBMIT_PIGPEN': {
      if (state.p5PigpenSolved) return state;
      if (state.pigpenInput === TARGET_PIGPEN_WORD) {
        return withActivity({ ...state, p5PigpenSolved: true, pigpenErrorAt: null }, action.by);
      }
      return withActivity({ ...state, pigpenInput: '', pigpenErrorAt: now }, action.by);
    }

    case 'STEER_SUB': {
      if (!state.p2ReactorSolved || !state.p5PigpenSolved || state.p6SonarSolved) return state;
      const nx = state.subPos.x + action.dx;
      const ny = state.subPos.y + action.dy;
      if (nx < 0 || nx > 4 || ny < 0 || ny > 4) return state;

      const cell = SONAR_MAP[ny][nx];
      if (cell === 'reef') {
        return withActivity(
          {
            ...state,
            subPos: { x: 0, y: 4 },
            buoysCollected: 0,
            sonarHitAt: now,
            sonarTimerStartedAt: null,
          },
          action.by
        );
      }

      let nextBuoys = state.buoysCollected;
      if (cell === 'b1' && nextBuoys === 0) nextBuoys = 1;
      else if (cell === 'b2' && nextBuoys === 1) nextBuoys = 2;
      else if (cell === 'b3' && nextBuoys === 2) nextBuoys = 3;

      const won = cell === 'goal' && nextBuoys === 3;
      return withActivity(
        {
          ...state,
          subPos: { x: nx, y: ny },
          buoysCollected: nextBuoys,
          sonarHitAt: null,
          p6SonarSolved: won,
          sonarTimerStartedAt: won ? null : (state.sonarTimerStartedAt ?? now),
        },
        action.by
      );
    }

    case 'RESET_SUB': {
      if (state.p6SonarSolved) return state;
      return withActivity({ ...state, subPos: { x: 0, y: 4 }, buoysCollected: 0, sonarHitAt: null }, action.by);
    }

    case 'TIMEOUT_SONAR': {
      if (state.p6SonarSolved || state.sonarTimerStartedAt === null) return state;
      return {
        ...state,
        subPos: { x: 0, y: 4 },
        buoysCollected: 0,
        sonarTimerStartedAt: null,
        sonarTimedOutAt: now,
        sonarHitAt: now,
      };
    }

    case 'TOGGLE_TRIM_MODULE': {
      if (state.p7TrimSolved) return state;
      const next = [...state.trimSides];
      next[action.index] = next[action.index] === 'port' ? 'starboard' : 'port';
      return withActivity({ ...state, trimSides: next, trimErrorAt: null }, action.by);
    }

    case 'SUBMIT_TRIM': {
      if (state.p7TrimSolved) return state;
      const { port, starboard } = getTrimTotals(state.trimSides);
      // Module index 5 = 9t, index 6 = 11t -> must be on opposite sides!
      const separated = state.trimSides[5] !== state.trimSides[6];
      if (port === TARGET_PORT_WEIGHT && starboard === TARGET_STARBOARD_WEIGHT && separated) {
        return withActivity({ ...state, p7TrimSolved: true, trimErrorAt: null }, action.by);
      }
      return withActivity({ ...state, trimErrorAt: now }, action.by);
    }

    case 'PRESS_META_DIGIT': {
      if (!allSevenSystemsSolved(state) || state.p8MetaCodeSolved || state.metaCodeInput.length >= 6) return state;
      return withActivity({ ...state, metaCodeInput: state.metaCodeInput + action.digit, metaCodeErrorAt: null }, action.by);
    }

    case 'BACKSPACE_META': {
      if (state.p8MetaCodeSolved || state.metaCodeInput.length === 0) return state;
      return withActivity({ ...state, metaCodeInput: state.metaCodeInput.slice(0, -1), metaCodeErrorAt: null }, action.by);
    }

    case 'CLEAR_META': {
      if (state.p8MetaCodeSolved) return state;
      return withActivity({ ...state, metaCodeInput: '', metaCodeErrorAt: null }, action.by);
    }

    case 'SUBMIT_META': {
      if (!allSevenSystemsSolved(state) || state.p8MetaCodeSolved) return state;
      if (state.metaCodeInput === TARGET_META_CODE) {
        return withActivity({ ...state, p8MetaCodeSolved: true, metaCodeErrorAt: null }, action.by);
      }
      return withActivity({ ...state, metaCodeInput: '', metaCodeErrorAt: now }, action.by);
    }

    case 'PRESS_FINAL_SURFACE': {
      if (!state.p8MetaCodeSolved || state.phase === 'escaped') return state;
      const windowMs = action.isSolo ? ABYSS_SYNC_SOLO_MS : ABYSS_SYNC_ONLINE_MS;
      const otherRole: PlayerRole = action.role === 'p1' ? 'p2' : 'p1';
      const otherTime = state.finalSurfacePressedAt[otherRole];

      const nextPressed = {
        ...state.finalSurfacePressedAt,
        [action.role]: now,
      };

      const canDecide = action.isSolo || action.authoritativelyEvaluated !== false;
      const isSynced = canDecide && otherTime !== null && Math.abs(now - otherTime) <= windowMs;

      return {
        ...state,
        finalSurfacePressedAt: nextPressed,
        phase: isSynced ? 'escaped' : state.phase,
        escapedAt: isSynced ? now : state.escapedAt,
        lastPartnerActionAt: now,
        lastPartnerRole: action.role,
      };
    }

    case 'UNLOCK_HINT': {
      const cur = state.unlockedHintTier[action.phase] ?? 0;
      const nextTier = Math.min(3, action.targetTier ?? cur + 1);
      if (cur >= nextTier) return state;
      return {
        ...state,
        hintsUsed: state.hintsUsed + (nextTier - cur),
        unlockedHintTier: {
          ...state.unlockedHintTier,
          [action.phase]: nextTier,
        },
        lastPartnerActionAt: now,
        lastPartnerRole: action.by,
      };
    }

    default:
      return state;
  }
}
