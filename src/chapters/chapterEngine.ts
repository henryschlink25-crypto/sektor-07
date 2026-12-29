import { EXPRESS_CONFIG } from './express1928';
import { ORBITAL_CONFIG } from './orbital4';
import { STERNWARTE_CONFIG } from './sternwarteX';
import {
  ChapterAction,
  ChapterConfig,
  ChapterScenarioId,
  ChapterState,
  PlayerRole,
} from './chapterTypes';

export const CHAPTER_CONFIGS: Record<ChapterScenarioId, ChapterConfig> = {
  express: EXPRESS_CONFIG,
  sternwarte: STERNWARTE_CONFIG,
  orbital: ORBITAL_CONFIG,
};

const SYNC_ONLINE_MS = 2500;
const SYNC_SOLO_MS = 8000;

export function createChapterInitialState(id: ChapterScenarioId): ChapterState {
  const cfg = CHAPTER_CONFIGS[id];
  const swLen = cfg.sys2.kind === 'switches-lr' ? 5 : 6;
  const defSelect = cfg.sys3.kind === 'einstein-5' ? cfg.sys3.options[0] : '';
  return {
    scenario: id,
    phase: 1,

    sys1Digits: '',
    sys1Vals: [1, 1, 1, 1],
    sys1Solved: false,
    sys1ErrorAt: null,

    sys2Bools: Array(swLen).fill(false),
    sys2Solved: false,
    sys2ErrorAt: null,

    sys3Selects: [defSelect, defSelect, defSelect, defSelect, defSelect],
    sys3Digits: '',
    sys3Solved: false,
    sys3ErrorAt: null,

    sys4ItemLoc: 'locked',
    sys4Rotation: 0,
    sys4Word: '',
    sys4Solved: false,
    sys4ErrorAt: null,

    sys5Word: '',
    sys5Solved: false,
    sys5ErrorAt: null,

    navPos: { ...cfg.sys6.startPos },
    waypointsCollected: 0,
    navHitAt: null,
    sys6Solved: false,

    sys7Vals: [1, 1, 1, 1],
    sys7Sides: ['left', 'left', 'left', 'right', 'right', 'right', 'right'],
    sys7Solved: false,
    sys7ErrorAt: null,

    metaInput: '',
    sys8Solved: false,
    metaErrorAt: null,
    finalPressedAt: { p1: null, p2: null },

    startedAt: Date.now(),
    escapedAt: null,
    hintsUsed: 0,
    unlockedHintTier: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 },
    lastPartnerActionAt: null,
    lastPartnerRole: null,
  };
}

export function evalCoupledEquation(vals: [number, number, number, number]): [number, number, number] {
  const [v1, v2, v3, v4] = vals;
  return [2 * v1 + v2, v2 + 2 * v3, v1 + v3 + 2 * v4];
}

export function evalBinary6(bools: boolean[]): number {
  const weights = [32, 16, 8, 4, 2, 1];
  return bools.reduce((acc, on, i) => acc + (on ? weights[i] : 0), 0);
}

export function countChapterSolved(s: ChapterState): number {
  return [
    s.sys1Solved,
    s.sys2Solved,
    s.sys3Solved,
    s.sys4Solved,
    s.sys5Solved,
    s.sys6Solved,
    s.sys7Solved,
    s.sys8Solved,
  ].filter(Boolean).length;
}

export function allSevenChapterSolved(s: ChapterState): boolean {
  return (
    s.sys1Solved &&
    s.sys2Solved &&
    s.sys3Solved &&
    s.sys4Solved &&
    s.sys5Solved &&
    s.sys6Solved &&
    s.sys7Solved
  );
}

export function applyChapterAction(state: ChapterState, action: ChapterAction): ChapterState {
  const cfg = CHAPTER_CONFIGS[state.scenario];
  const now = Date.now();

  if (action.type === 'SYNC_FULL_STATE') return action.state;
  if (action.type === 'RESET_GAME') return createChapterInitialState(state.scenario);

  const withActivity = (next: ChapterState, by: PlayerRole): ChapterState => {
    const solved = countChapterSolved(next);
    const derivedPhase: ChapterState['phase'] =
      next.phase === 'escaped' ? 'escaped' : solved >= 6 ? 4 : solved >= 4 ? 3 : solved >= 2 ? 2 : 1;
    return {
      ...next,
      phase: derivedPhase,
      lastPartnerActionAt: now,
      lastPartnerRole: by,
    };
  };

  switch (action.type) {
    case 'SYS1_DIGIT': {
      if (state.sys1Solved || state.sys1Digits.length >= 4) return state;
      return withActivity({ ...state, sys1Digits: state.sys1Digits + action.digit, sys1ErrorAt: null }, action.by);
    }
    case 'SYS1_BS': {
      if (state.sys1Solved || state.sys1Digits.length === 0) return state;
      return withActivity({ ...state, sys1Digits: state.sys1Digits.slice(0, -1), sys1ErrorAt: null }, action.by);
    }
    case 'SYS1_STEP': {
      if (state.sys1Solved) return state;
      const next = [...state.sys1Vals] as [number, number, number, number];
      next[action.index] = Math.max(0, Math.min(5, next[action.index] + action.delta));
      return withActivity({ ...state, sys1Vals: next, sys1ErrorAt: null }, action.by);
    }
    case 'SYS1_SUBMIT': {
      if (state.sys1Solved) return state;
      let ok = false;
      if (cfg.sys1.kind === 'timetable') {
        ok = state.sys1Digits === cfg.sys1.targetCode;
      } else {
        const [g1, g2, g3] = evalCoupledEquation(state.sys1Vals);
        const pos = state.sys1Vals.every((v) => v >= 1 && v <= 5);
        const dist = new Set(state.sys1Vals).size === 4;
        ok =
          pos &&
          dist &&
          g1 === cfg.sys1.gauges[0].target &&
          g2 === cfg.sys1.gauges[1].target &&
          g3 === cfg.sys1.gauges[2].target;
      }
      if (ok) {
        return withActivity(
          { ...state, sys1Solved: true, sys1ErrorAt: null, sys4ItemLoc: 'p2' },
          action.by
        );
      }
      return withActivity(
        {
          ...state,
          sys1Digits: cfg.sys1.kind === 'timetable' ? '' : state.sys1Digits,
          sys1ErrorAt: now,
        },
        action.by
      );
    }

    case 'SYS2_TOGGLE': {
      if (state.sys2Solved) return state;
      const next = [...state.sys2Bools];
      next[action.index] = !next[action.index];
      return withActivity({ ...state, sys2Bools: next, sys2ErrorAt: null }, action.by);
    }
    case 'SYS2_SUBMIT': {
      if (state.sys2Solved) return state;
      let ok = false;
      if (cfg.sys2.kind === 'binary-6') {
        ok = evalBinary6(state.sys2Bools) === cfg.sys2.targetDecimal;
      } else {
        ok = cfg.sys2.target.every((val, i) => state.sys2Bools[i] === val);
      }
      if (ok) return withActivity({ ...state, sys2Solved: true, sys2ErrorAt: null }, action.by);
      return withActivity({ ...state, sys2ErrorAt: now }, action.by);
    }

    case 'SYS3_CYCLE': {
      if (state.sys3Solved || cfg.sys3.kind !== 'einstein-5') return state;
      const opts = cfg.sys3.options;
      const curIdx = Math.max(0, opts.indexOf(state.sys3Selects[action.slot]));
      const nextIdx = (curIdx + action.delta + opts.length) % opts.length;
      const next = [...state.sys3Selects] as ChapterState['sys3Selects'];
      next[action.slot] = opts[nextIdx];
      return withActivity({ ...state, sys3Selects: next, sys3ErrorAt: null }, action.by);
    }
    case 'SYS3_DIGIT': {
      if (state.sys3Solved || state.sys3Digits.length >= 4) return state;
      return withActivity({ ...state, sys3Digits: state.sys3Digits + action.digit, sys3ErrorAt: null }, action.by);
    }
    case 'SYS3_BS': {
      if (state.sys3Solved || state.sys3Digits.length === 0) return state;
      return withActivity({ ...state, sys3Digits: state.sys3Digits.slice(0, -1), sys3ErrorAt: null }, action.by);
    }
    case 'SYS3_SUBMIT': {
      if (state.sys3Solved) return state;
      let ok = false;
      if (cfg.sys3.kind === 'einstein-5') {
        ok = cfg.sys3.target.every((val, i) => state.sys3Selects[i] === val);
      } else {
        ok = state.sys3Digits === cfg.sys3.targetCode;
      }
      if (ok) return withActivity({ ...state, sys3Solved: true, sys3ErrorAt: null }, action.by);
      return withActivity(
        {
          ...state,
          sys3Digits: cfg.sys3.kind === 'pulse-safe' ? '' : state.sys3Digits,
          sys3ErrorAt: now,
        },
        action.by
      );
    }

    case 'SYS4_SEND': {
      if (state.sys4ItemLoc !== action.from) return state;
      return withActivity({ ...state, sys4ItemLoc: action.from === 'p1' ? 'p2' : 'p1' }, action.from);
    }
    case 'SYS4_ROTATE': {
      if (state.sys4ItemLoc !== 'p1') return state;
      const nextRot = ((state.sys4Rotation + 90) % 360) as 0 | 90 | 180 | 270;
      return withActivity({ ...state, sys4Rotation: nextRot }, action.by);
    }
    case 'SYS4_CHAR': {
      if (state.sys4Solved || state.sys4Word.length >= cfg.sys4.targetWord.length) return state;
      return withActivity({ ...state, sys4Word: state.sys4Word + action.char, sys4ErrorAt: null }, action.by);
    }
    case 'SYS4_BS': {
      if (state.sys4Solved || state.sys4Word.length === 0) return state;
      return withActivity({ ...state, sys4Word: state.sys4Word.slice(0, -1), sys4ErrorAt: null }, action.by);
    }
    case 'SYS4_SUBMIT': {
      if (state.sys4Solved) return state;
      if (state.sys4Word === cfg.sys4.targetWord) {
        return withActivity({ ...state, sys4Solved: true, sys4ErrorAt: null }, action.by);
      }
      return withActivity({ ...state, sys4Word: '', sys4ErrorAt: now }, action.by);
    }

    case 'SYS5_CHAR': {
      if (state.sys5Solved || state.sys5Word.length >= cfg.sys5.targetWord.length) return state;
      return withActivity({ ...state, sys5Word: state.sys5Word + action.char, sys5ErrorAt: null }, action.by);
    }
    case 'SYS5_BS': {
      if (state.sys5Solved || state.sys5Word.length === 0) return state;
      return withActivity({ ...state, sys5Word: state.sys5Word.slice(0, -1), sys5ErrorAt: null }, action.by);
    }
    case 'SYS5_SUBMIT': {
      if (state.sys5Solved) return state;
      if (state.sys5Word === cfg.sys5.targetWord) {
        return withActivity({ ...state, sys5Solved: true, sys5ErrorAt: null }, action.by);
      }
      return withActivity({ ...state, sys5Word: '', sys5ErrorAt: now }, action.by);
    }

    case 'SYS6_STEER': {
      const navActive =
        cfg.id === 'express'
          ? state.sys4Solved && state.sys5Solved
          : state.sys2Solved && state.sys5Solved;
      if (!navActive || state.sys6Solved) return state;
      const nx = state.navPos.x + action.dx;
      const ny = state.navPos.y + action.dy;
      if (nx < 0 || nx > 4 || ny < 0 || ny > 4) return state;

      const cell = cfg.sys6.map[ny][nx];
      if (cell === 'obstacle') {
        return withActivity(
          { ...state, navPos: { ...cfg.sys6.startPos }, waypointsCollected: 0, navHitAt: now },
          action.by
        );
      }
      let nextW = state.waypointsCollected;
      if (cell === 'w1' && nextW === 0) nextW = 1;
      else if (cell === 'w2' && nextW === 1) nextW = 2;
      else if (cell === 'w3' && nextW === 2) nextW = 3;

      const won = cell === 'goal' && nextW === 3;
      return withActivity(
        { ...state, navPos: { x: nx, y: ny }, waypointsCollected: nextW, navHitAt: null, sys6Solved: won },
        action.by
      );
    }
    case 'SYS6_RESET': {
      if (state.sys6Solved) return state;
      return withActivity(
        { ...state, navPos: { ...cfg.sys6.startPos }, waypointsCollected: 0, navHitAt: null },
        action.by
      );
    }

    case 'SYS7_STEP': {
      if (state.sys7Solved) return state;
      const next = [...state.sys7Vals] as [number, number, number, number];
      next[action.index] = Math.max(0, Math.min(5, next[action.index] + action.delta));
      return withActivity({ ...state, sys7Vals: next, sys7ErrorAt: null }, action.by);
    }
    case 'SYS7_TOGGLE': {
      if (state.sys7Solved) return state;
      const next = [...state.sys7Sides];
      next[action.index] = next[action.index] === 'left' ? 'right' : 'left';
      return withActivity({ ...state, sys7Sides: next, sys7ErrorAt: null }, action.by);
    }
    case 'SYS7_SUBMIT': {
      if (state.sys7Solved) return state;
      let ok = false;
      if (cfg.sys7.kind === 'boiler-eq') {
        const [g1, g2, g3] = evalCoupledEquation(state.sys7Vals);
        const pos = state.sys7Vals.every((v) => v >= 1 && v <= 5);
        const dist = new Set(state.sys7Vals).size === 4;
        ok =
          pos &&
          dist &&
          g1 === cfg.sys7.gauges[0].target &&
          g2 === cfg.sys7.gauges[1].target &&
          g3 === cfg.sys7.gauges[2].target;
      } else {
        let left = 0;
        let right = 0;
        cfg.sys7.weights.forEach((w, i) => {
          if (state.sys7Sides[i] === 'left') left += w;
          else right += w;
        });
        const [iA, iB] = cfg.sys7.separatedIndices;
        ok =
          left === cfg.sys7.targetLeft &&
          right === cfg.sys7.targetRight &&
          state.sys7Sides[iA] !== state.sys7Sides[iB];
      }
      if (ok) return withActivity({ ...state, sys7Solved: true, sys7ErrorAt: null }, action.by);
      return withActivity({ ...state, sys7ErrorAt: now }, action.by);
    }

    case 'META_DIGIT': {
      if (!allSevenChapterSolved(state) || state.sys8Solved || state.metaInput.length >= 6) return state;
      return withActivity({ ...state, metaInput: state.metaInput + action.digit, metaErrorAt: null }, action.by);
    }
    case 'META_BS': {
      if (state.sys8Solved || state.metaInput.length === 0) return state;
      return withActivity({ ...state, metaInput: state.metaInput.slice(0, -1), metaErrorAt: null }, action.by);
    }
    case 'META_SUBMIT': {
      if (!allSevenChapterSolved(state) || state.sys8Solved) return state;
      if (state.metaInput === cfg.sys8.targetMetaCode) {
        return withActivity({ ...state, sys8Solved: true, metaErrorAt: null }, action.by);
      }
      return withActivity({ ...state, metaInput: '', metaErrorAt: now }, action.by);
    }

    case 'PRESS_CHAPTER_FINALE': {
      if (!state.sys8Solved || state.phase === 'escaped') return state;
      const windowMs = action.isSolo ? SYNC_SOLO_MS : SYNC_ONLINE_MS;
      const other: PlayerRole = action.role === 'p1' ? 'p2' : 'p1';
      const otherTime = state.finalPressedAt[other];
      const nextPressed = { ...state.finalPressedAt, [action.role]: now };
      const canDecide = action.isSolo || action.authoritativelyEvaluated !== false;
      const isSynced = canDecide && otherTime !== null && Math.abs(now - otherTime) <= windowMs;
      return {
        ...state,
        finalPressedAt: nextPressed,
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
        unlockedHintTier: { ...state.unlockedHintTier, [action.phase]: nextTier },
        lastPartnerActionAt: now,
        lastPartnerRole: action.by,
      };
    }

    default:
      return state;
  }
}
