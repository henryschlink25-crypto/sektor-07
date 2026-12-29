import {
  LAB_SYNC_ONLINE_MS,
  LAB_SYNC_SOLO_MS,
  LAB_TARGET_CODE,
  LAB_TARGET_PIN,
  LAB_TARGET_REAGENTS,
  LAB_TARGET_SEQUENCE,
  LAB_TARGET_TEMP,
} from './constants';
import { Lab13Action, Lab13State, PlayerRole } from './types';

export function createLab13InitialState(): Lab13State {
  return {
    scenario: 'lab13',
    phase: 1,

    items: {
      badge: 'p1',
      polaroid: 'locked',
      keycard: 'locked',
      dossier: 'locked',
    },
    lastTransfer: null,

    pinInput: '',
    pinSolved: false,
    pinErrorAt: null,

    reagents: [10, 10, 10],
    temperature: 20,
    antidoteSolved: false,
    antidoteErrorAt: null,

    seqInput: [],
    sequenceSolved: false,
    sequenceErrorAt: null,

    codeInput: '',
    codeSolved: false,
    codeErrorAt: null,
    finalDeconPressedAt: {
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

export function applyLab13Action(state: Lab13State, action: Lab13Action): Lab13State {
  const now = Date.now();

  if (action.type === 'SYNC_FULL_STATE') {
    return action.state;
  }

  if (action.type === 'RESET_GAME') {
    return createLab13InitialState();
  }

  const withActivity = (next: Lab13State, by: PlayerRole): Lab13State => ({
    ...next,
    lastPartnerActionAt: now,
    lastPartnerRole: by,
  });

  switch (action.type) {
    case 'SEND_ITEM': {
      const currentLoc = state.items[action.item];
      if (currentLoc !== action.from) return state;
      const targetRole: PlayerRole = action.from === 'p1' ? 'p2' : 'p1';
      return withActivity(
        {
          ...state,
          items: {
            ...state.items,
            [action.item]: targetRole,
          },
          lastTransfer: {
            item: action.item,
            from: action.from,
            to: targetRole,
            at: now,
          },
        },
        action.from
      );
    }

    case 'INSERT_KEYCARD': {
      if (!state.antidoteSolved || state.items.keycard !== 'p1') return state;
      return withActivity(
        {
          ...state,
          items: {
            ...state.items,
            keycard: 'inserted',
          },
        },
        action.by
      );
    }

    case 'PRESS_PIN_DIGIT': {
      if (state.pinSolved || state.pinInput.length >= 4) return state;
      return withActivity(
        {
          ...state,
          pinInput: state.pinInput + action.digit,
          pinErrorAt: null,
        },
        action.by
      );
    }

    case 'BACKSPACE_PIN': {
      if (state.pinSolved || state.pinInput.length === 0) return state;
      return withActivity(
        {
          ...state,
          pinInput: state.pinInput.slice(0, -1),
          pinErrorAt: null,
        },
        action.by
      );
    }

    case 'CLEAR_PIN': {
      if (state.pinSolved) return state;
      return withActivity(
        {
          ...state,
          pinInput: '',
          pinErrorAt: null,
        },
        action.by
      );
    }

    case 'SUBMIT_PIN': {
      if (state.pinSolved) return state;
      if (state.pinInput === LAB_TARGET_PIN) {
        return withActivity(
          {
            ...state,
            pinSolved: true,
            pinErrorAt: null,
            phase: state.phase === 1 ? 2 : state.phase,
            items: {
              ...state.items,
              polaroid: 'p1',
            },
          },
          action.by
        );
      }
      return withActivity(
        {
          ...state,
          pinInput: '',
          pinErrorAt: now,
        },
        action.by
      );
    }

    case 'ADJUST_REAGENT': {
      if (!state.pinSolved || state.antidoteSolved) return state;
      const next = [...state.reagents] as [number, number, number];
      next[action.index] = Math.max(10, Math.min(90, next[action.index] + action.delta));
      return withActivity(
        {
          ...state,
          reagents: next,
          antidoteErrorAt: null,
        },
        action.by
      );
    }

    case 'ADJUST_TEMP': {
      if (!state.pinSolved || state.antidoteSolved) return state;
      const nextTemp = Math.max(10, Math.min(90, state.temperature + action.delta));
      return withActivity(
        {
          ...state,
          temperature: nextTemp,
          antidoteErrorAt: null,
        },
        action.by
      );
    }

    case 'SUBMIT_ANTIDOTE': {
      if (!state.pinSolved || state.antidoteSolved) return state;
      const reagentsOk = state.reagents.every((val, idx) => val === LAB_TARGET_REAGENTS[idx]);
      const tempOk = state.temperature === LAB_TARGET_TEMP;
      if (reagentsOk && tempOk) {
        return withActivity(
          {
            ...state,
            antidoteSolved: true,
            antidoteErrorAt: null,
            phase: state.phase === 2 ? 3 : state.phase,
            items: {
              ...state.items,
              keycard: 'p2',
            },
          },
          action.by
        );
      }
      return withActivity(
        {
          ...state,
          antidoteErrorAt: now,
        },
        action.by
      );
    }

    case 'PRESS_SEQ_SYMBOL': {
      if (!state.antidoteSolved || state.items.keycard !== 'inserted' || state.sequenceSolved) {
        return state;
      }
      if (state.seqInput.length >= 4) return state;
      return withActivity(
        {
          ...state,
          seqInput: [...state.seqInput, action.symbol],
          sequenceErrorAt: null,
        },
        action.by
      );
    }

    case 'CLEAR_SEQ': {
      if (state.sequenceSolved) return state;
      return withActivity(
        {
          ...state,
          seqInput: [],
          sequenceErrorAt: null,
        },
        action.by
      );
    }

    case 'SUBMIT_SEQ': {
      if (!state.antidoteSolved || state.items.keycard !== 'inserted' || state.sequenceSolved) {
        return state;
      }
      const match =
        state.seqInput.length === 4 &&
        state.seqInput.every((sym, idx) => sym === LAB_TARGET_SEQUENCE[idx]);
      if (match) {
        return withActivity(
          {
            ...state,
            sequenceSolved: true,
            sequenceErrorAt: null,
            phase: state.phase === 3 ? 4 : state.phase,
            items: {
              ...state.items,
              dossier: 'p1',
            },
          },
          action.by
        );
      }
      return withActivity(
        {
          ...state,
          seqInput: [],
          sequenceErrorAt: now,
        },
        action.by
      );
    }

    case 'PRESS_CODE_KEY': {
      if (!state.sequenceSolved || state.codeSolved || state.codeInput.length >= 5) return state;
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
      if (!state.sequenceSolved || state.codeSolved || state.codeInput.length === 0) return state;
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
      if (!state.sequenceSolved || state.codeSolved) return state;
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
      if (!state.sequenceSolved || state.codeSolved) return state;
      if (state.codeInput === LAB_TARGET_CODE) {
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

    case 'PRESS_FINAL_DECON': {
      if (!state.codeSolved || state.phase === 'escaped') return state;
      const windowMs = action.isSolo ? LAB_SYNC_SOLO_MS : LAB_SYNC_ONLINE_MS;
      const otherRole: PlayerRole = action.role === 'p1' ? 'p2' : 'p1';
      const otherTime = state.finalDeconPressedAt[otherRole];

      const nextPressed = {
        ...state.finalDeconPressedAt,
        [action.role]: now,
      };

      const canDecide = action.isSolo || action.authoritativelyEvaluated !== false;
      const isSynced = canDecide && otherTime !== null && Math.abs(now - otherTime) <= windowMs;

      return withActivity(
        {
          ...state,
          finalDeconPressedAt: nextPressed,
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
