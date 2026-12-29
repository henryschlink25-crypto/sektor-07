import {
  NOCTURNE_SAFE_CODE,
  NOCTURNE_SYNC_ONLINE_MS,
  NOCTURNE_SYNC_SOLO_MS,
  NOCTURNE_TARGET_GLYPHS,
  NOCTURNE_TARGET_MATRIX,
  NOCTURNE_TARGET_WORD,
  GLYPH_ORDER,
} from './constants';
import { NocturneAction, NocturneState, PlayerRole } from './types';

export function createNocturneInitialState(): NocturneState {
  return {
    scenario: 'nocturne',
    phase: 1,

    safeInput: '',
    seal1Solved: false,
    safeErrorAt: null,

    glyphSlots: ['sun', 'sun', 'sun', 'sun'],
    seal2Solved: false,
    glyphErrorAt: null,

    matrixCells: Array(9).fill(false),
    seal3Solved: false,
    matrixErrorAt: null,

    cipherWheelShift: 0,
    wordInput: '',
    seal4Solved: false,
    wordErrorAt: null,

    finalDoorPressedAt: {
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

export function allSealsOpen(s: NocturneState): boolean {
  return s.seal1Solved && s.seal2Solved && s.seal3Solved && s.seal4Solved;
}

function nextUnsolvedSealPhase(s: NocturneState): 1 | 2 | 3 | 4 {
  if (!s.seal1Solved) return 1;
  if (!s.seal2Solved) return 2;
  if (!s.seal3Solved) return 3;
  return 4;
}

export function applyNocturneAction(state: NocturneState, action: NocturneAction): NocturneState {
  const now = Date.now();

  if (action.type === 'SYNC_FULL_STATE') {
    return action.state;
  }

  if (action.type === 'RESET_GAME') {
    return createNocturneInitialState();
  }

  const withActivity = (next: NocturneState, by: PlayerRole): NocturneState => ({
    ...next,
    phase: next.phase === 'escaped' ? 'escaped' : nextUnsolvedSealPhase(next),
    lastPartnerActionAt: now,
    lastPartnerRole: by,
  });

  switch (action.type) {
    case 'PRESS_SAFE_DIGIT': {
      if (state.seal1Solved || state.safeInput.length >= 5) return state;
      return withActivity(
        { ...state, safeInput: state.safeInput + action.digit, safeErrorAt: null },
        action.by
      );
    }

    case 'BACKSPACE_SAFE': {
      if (state.seal1Solved || state.safeInput.length === 0) return state;
      return withActivity(
        { ...state, safeInput: state.safeInput.slice(0, -1), safeErrorAt: null },
        action.by
      );
    }

    case 'CLEAR_SAFE': {
      if (state.seal1Solved) return state;
      return withActivity({ ...state, safeInput: '', safeErrorAt: null }, action.by);
    }

    case 'SUBMIT_SAFE': {
      if (state.seal1Solved) return state;
      if (state.safeInput === NOCTURNE_SAFE_CODE) {
        return withActivity({ ...state, seal1Solved: true, safeErrorAt: null }, action.by);
      }
      return withActivity({ ...state, safeInput: '', safeErrorAt: now }, action.by);
    }

    case 'CYCLE_GLYPH': {
      if (state.seal2Solved) return state;
      const currentIdx = GLYPH_ORDER.findIndex((g) => g.id === state.glyphSlots[action.slot]);
      const nextIdx = (currentIdx + action.delta + GLYPH_ORDER.length) % GLYPH_ORDER.length;
      const nextSlots = [...state.glyphSlots] as NocturneState['glyphSlots'];
      nextSlots[action.slot] = GLYPH_ORDER[nextIdx].id;
      return withActivity({ ...state, glyphSlots: nextSlots, glyphErrorAt: null }, action.by);
    }

    case 'SUBMIT_GLYPHS': {
      if (state.seal2Solved) return state;
      const ok = state.glyphSlots.every((g, i) => g === NOCTURNE_TARGET_GLYPHS[i]);
      if (ok) {
        return withActivity({ ...state, seal2Solved: true, glyphErrorAt: null }, action.by);
      }
      return withActivity({ ...state, glyphErrorAt: now }, action.by);
    }

    case 'TOGGLE_MATRIX_CELL': {
      if (state.seal3Solved) return state;
      const next = [...state.matrixCells];
      next[action.index] = !next[action.index];
      return withActivity({ ...state, matrixCells: next, matrixErrorAt: null }, action.by);
    }

    case 'SUBMIT_MATRIX': {
      if (state.seal3Solved) return state;
      const ok = state.matrixCells.every((val, i) => val === NOCTURNE_TARGET_MATRIX[i]);
      if (ok) {
        return withActivity({ ...state, seal3Solved: true, matrixErrorAt: null }, action.by);
      }
      return withActivity({ ...state, matrixErrorAt: now }, action.by);
    }

    case 'STEP_CAESAR_WHEEL': {
      const nextShift = (state.cipherWheelShift + action.delta + 26) % 26;
      return withActivity({ ...state, cipherWheelShift: nextShift }, action.by);
    }

    case 'PRESS_WORD_CHAR': {
      if (state.seal4Solved || state.wordInput.length >= 6) return state;
      return withActivity(
        { ...state, wordInput: state.wordInput + action.char, wordErrorAt: null },
        action.by
      );
    }

    case 'BACKSPACE_WORD': {
      if (state.seal4Solved || state.wordInput.length === 0) return state;
      return withActivity(
        { ...state, wordInput: state.wordInput.slice(0, -1), wordErrorAt: null },
        action.by
      );
    }

    case 'CLEAR_WORD': {
      if (state.seal4Solved) return state;
      return withActivity({ ...state, wordInput: '', wordErrorAt: null }, action.by);
    }

    case 'SUBMIT_WORD': {
      if (state.seal4Solved) return state;
      if (state.wordInput === NOCTURNE_TARGET_WORD) {
        return withActivity({ ...state, seal4Solved: true, wordErrorAt: null }, action.by);
      }
      return withActivity({ ...state, wordInput: '', wordErrorAt: now }, action.by);
    }

    case 'PRESS_FINAL_DOOR': {
      if (!allSealsOpen(state) || state.phase === 'escaped') return state;
      const windowMs = action.isSolo ? NOCTURNE_SYNC_SOLO_MS : NOCTURNE_SYNC_ONLINE_MS;
      const otherRole: PlayerRole = action.role === 'p1' ? 'p2' : 'p1';
      const otherTime = state.finalDoorPressedAt[otherRole];

      const nextPressed = {
        ...state.finalDoorPressedAt,
        [action.role]: now,
      };

      const canDecide = action.isSolo || action.authoritativelyEvaluated !== false;
      const isSynced = canDecide && otherTime !== null && Math.abs(now - otherTime) <= windowMs;

      return {
        ...state,
        finalDoorPressedAt: nextPressed,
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
