import { HintSet } from '../game/types';
import { CarId, ExpressAction, ExpressState, PassengerId, PlayerRole } from './types';

// =========================================================
// EXPRESS 1928 — ORIENT NIGHT TRAIN CONSTANTS & TARGETS
// =========================================================

export const INITIAL_CARS: CarId[] = ['TRESOR', 'SPEISE', 'LOK', 'SCHLAF', 'POST'];
export const TARGET_CARS: CarId[] = ['LOK', 'POST', 'SPEISE', 'SCHLAF', 'TRESOR'];

export const CAR_META: Record<
  CarId,
  { de: string; en: string; shortDe: string; shortEn: string; weight: string; icon: string }
> = {
  LOK: { de: 'Dampflok', en: 'Engine', shortDe: 'LOK', shortEn: 'ENG', weight: '92 t', icon: '🚂' },
  POST: { de: 'Postwagen', en: 'Mail Car', shortDe: 'POST', shortEn: 'MAIL', weight: '38 t', icon: '✉️' },
  SPEISE: { de: 'Speisewagen', en: 'Dining Car', shortDe: 'SPEISE', shortEn: 'DINE', weight: '46 t', icon: '🍽️' },
  SCHLAF: { de: 'Schlafwagen', en: 'Sleeper Car', shortDe: 'SCHLAF', shortEn: 'SLEEP', weight: '51 t', icon: '🛏️' },
  TRESOR: { de: 'Tresorwagen', en: 'Vault Car', shortDe: 'TRESOR', shortEn: 'VAULT', weight: '64 t', icon: '🔒' },
};

export const BOILER_TARGETS = {
  pressure: 14, // bar
  water: 60,    // %
  temp: 150,    // °C
} as const;

export const INITIAL_PASSENGERS: PassengerId[] = ['Bankier', 'Arzt', 'Gräfin', 'Diplomat', 'Spion'];
export const TARGET_PASSENGERS: PassengerId[] = ['Diplomat', 'Spion', 'Arzt', 'Gräfin', 'Bankier'];

export const PASSENGER_LABELS: Record<PassengerId, { de: string; en: string; icon: string }> = {
  Diplomat: { de: 'Diplomat', en: 'Diplomat', icon: '🎩' },
  Spion: { de: 'Spion', en: 'Spy', icon: '🕵️' },
  Arzt: { de: 'Arzt', en: 'Doctor', icon: '🩺' },
  Gräfin: { de: 'Gräfin', en: 'Countess', icon: '👑' },
  Bankier: { de: 'Bankier', en: 'Banker', icon: '💼' },
};

export const TARGET_CLOCK_HOUR = 21;
export const TARGET_CLOCK_MINUTE = 35;

export const TARGET_TELEGRAPH_WORD = 'BERN';

export const MORSE_ALPHABET: Array<{ char: string; code: string }> = [
  { char: 'A', code: '.-' },
  { char: 'B', code: '-...' },
  { char: 'C', code: '-.-.' },
  { char: 'D', code: '-..' },
  { char: 'E', code: '.' },
  { char: 'F', code: '..-.' },
  { char: 'G', code: '--.' },
  { char: 'H', code: '....' },
  { char: 'I', code: '..' },
  { char: 'J', code: '.---' },
  { char: 'K', code: '-.-' },
  { char: 'L', code: '.-..' },
  { char: 'M', code: '--' },
  { char: 'N', code: '-.' },
  { char: 'O', code: '---' },
  { char: 'P', code: '.--.' },
  { char: 'Q', code: '--.-' },
  { char: 'R', code: '.-.' },
  { char: 'S', code: '...' },
  { char: 'T', code: '-' },
  { char: 'U', code: '..-' },
  { char: 'V', code: '...-' },
  { char: 'W', code: '.--' },
  { char: 'X', code: '-..-' },
  { char: 'Y', code: '-.--' },
  { char: 'Z', code: '--..' },
];

export const TARGET_META_LEFT = '332';
export const TARGET_META_RIGHT = '812';

const EXPRESS_SYNC_ONLINE_MS = 2500;
const EXPRESS_SYNC_SOLO_MS = 8000;
const MAX_TAPE_LEN = 48;

// =========================================================
// PURE STATE & EVALUATION HELPERS
// =========================================================

export function createExpressInitialState(): ExpressState {
  return {
    scenario: 'express',
    phase: 1,

    cars: [...INITIAL_CARS],
    sys1Solved: false,
    sys1TimerStartedAt: null,
    sys1TimedOutAt: null,

    coal: 2,
    vent: 0,
    waterPump: 2,
    steamValve: 1,
    sys2Solved: false,
    sys2ErrorAt: null,
    sys2TimerStartedAt: null,
    sys2TimedOutAt: null,

    passengers: [...INITIAL_PASSENGERS],
    sys3Solved: false,
    sys3ErrorAt: null,

    clockHour: 12,
    clockMinute: 0,
    sys4Solved: false,
    sys4ErrorAt: null,

    telegraphTape: '',
    telegraphLastPulseAt: null,
    telegraphInput: '',
    sys5Solved: false,
    sys5ErrorAt: null,
    sys5TimerStartedAt: null,
    sys5TimedOutAt: null,

    metaLeftInput: '',
    metaLeftSolved: false,
    metaLeftErrorAt: null,
    metaRightInput: '',
    metaRightSolved: false,
    metaRightErrorAt: null,
    sys6Solved: false,
    finalPressedAt: { p1: null, p2: null },

    startedAt: Date.now(),
    escapedAt: null,
    hintsUsed: 0,
    unlockedHintTier: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
    lastPartnerActionAt: null,
    lastPartnerRole: null,
  };
}

export function getBoilerReadings(state: Pick<ExpressState, 'coal' | 'vent' | 'waterPump' | 'steamValve'>) {
  const pressure = 2 * state.coal - 2 * state.vent + 2 * state.steamValve;
  const water = state.waterPump * 10 - state.coal * 5 + 35;
  const temp = state.coal * 20 + state.steamValve * 20 - state.vent * 10;
  return { pressure, water, temp };
}

export function allFiveExpressSolved(s: ExpressState): boolean {
  return s.sys1Solved && s.sys2Solved && s.sys3Solved && s.sys4Solved && s.sys5Solved;
}

export function countExpressSolved(s: ExpressState): number {
  return [
    s.sys1Solved,
    s.sys2Solved,
    s.sys3Solved,
    s.sys4Solved,
    s.sys5Solved,
    s.sys6Solved,
  ].filter(Boolean).length;
}

function carsMatchTarget(cars: CarId[]): boolean {
  return cars.length === TARGET_CARS.length && cars.every((c, i) => c === TARGET_CARS[i]);
}

function passengersMatchTarget(passengers: PassengerId[]): boolean {
  return (
    passengers.length === TARGET_PASSENGERS.length &&
    passengers.every((p, i) => p === TARGET_PASSENGERS[i])
  );
}

// =========================================================
// REDUCER
// =========================================================

export function applyExpressAction(state: ExpressState, action: ExpressAction): ExpressState {
  const now = Date.now();

  if (action.type === 'SYNC_FULL_STATE') return action.state;
  if (action.type === 'RESET_GAME') return createExpressInitialState();

  const withActivity = (next: ExpressState, by: PlayerRole): ExpressState => {
    const solved = countExpressSolved(next);
    const derivedPhase: ExpressState['phase'] =
      next.phase === 'escaped'
        ? 'escaped'
        : solved >= 5
          ? 4
          : solved >= 3
            ? 3
            : solved >= 1
              ? 2
              : 1;
    return {
      ...next,
      phase: derivedPhase,
      lastPartnerActionAt: now,
      lastPartnerRole: by,
    };
  };

  switch (action.type) {
    // ---------------------------------------------------------
    // SYSTEM 1: SPLIT WAGGON SHUNTING
    // ---------------------------------------------------------
    case 'SWAP_CARS': {
      if (state.sys1Solved) return state;
      const idx = action.pairIndex;
      // Enforce true 50/50 split: P1 only swaps (0↔1) or (2↔3); P2 only swaps (1↔2) or (3↔4)
      if (action.by === 'p1' && idx !== 0 && idx !== 2) return state;
      if (action.by === 'p2' && idx !== 1 && idx !== 3) return state;

      const nextCars = [...state.cars];
      const tmp = nextCars[idx];
      nextCars[idx] = nextCars[idx + 1];
      nextCars[idx + 1] = tmp;

      const solved = carsMatchTarget(nextCars);
      return withActivity(
        {
          ...state,
          cars: nextCars,
          sys1Solved: solved,
          sys1TimerStartedAt: solved ? null : state.sys1TimerStartedAt ?? now,
        },
        action.by
      );
    }

    // ---------------------------------------------------------
    // SYSTEM 2: DUAL-VALVE LIVE STEAM BOILER
    // ---------------------------------------------------------
    case 'STEP_BOILER': {
      if (state.sys2Solved) return state;
      // Enforce 50/50 control ownership
      if (action.by === 'p1' && action.control !== 'coal' && action.control !== 'vent') return state;
      if (action.by === 'p2' && action.control !== 'waterPump' && action.control !== 'steamValve') return state;

      const bounds: Record<typeof action.control, [number, number]> = {
        coal: [1, 6],
        vent: [0, 4],
        waterPump: [1, 6],
        steamValve: [1, 5],
      };
      const [min, max] = bounds[action.control];
      const nextVal = Math.max(min, Math.min(max, state[action.control] + action.delta));
      if (nextVal === state[action.control]) return state;

      return withActivity(
        {
          ...state,
          [action.control]: nextVal,
          sys2ErrorAt: null,
          sys2TimerStartedAt: state.sys2TimerStartedAt ?? now,
        },
        action.by
      );
    }

    case 'SUBMIT_BOILER': {
      if (state.sys2Solved) return state;
      const inRange =
        state.coal >= 1 &&
        state.coal <= 6 &&
        state.vent >= 0 &&
        state.vent <= 4 &&
        state.waterPump >= 1 &&
        state.waterPump <= 6 &&
        state.steamValve >= 1 &&
        state.steamValve <= 5;
      const { pressure, water, temp } = getBoilerReadings(state);
      const ok =
        inRange &&
        pressure === BOILER_TARGETS.pressure &&
        water === BOILER_TARGETS.water &&
        temp === BOILER_TARGETS.temp;

      if (ok) {
        return withActivity(
          { ...state, sys2Solved: true, sys2ErrorAt: null, sys2TimerStartedAt: null },
          action.by
        );
      }
      return withActivity({ ...state, sys2ErrorAt: now }, action.by);
    }

    // ---------------------------------------------------------
    // SYSTEM 3: SHARED-CORRIDOR 5-PASSENGER SWAP
    // ---------------------------------------------------------
    case 'SWAP_PASSENGERS': {
      if (state.sys3Solved) return state;
      const idx = action.pairIndex;
      // P1 swaps inside compartments 1-3 (0↔1, 1↔2); P2 swaps inside compartments 3-5 (2↔3, 3↔4)
      if (action.by === 'p1' && idx !== 0 && idx !== 1) return state;
      if (action.by === 'p2' && idx !== 2 && idx !== 3) return state;

      const nextPax = [...state.passengers];
      const tmp = nextPax[idx];
      nextPax[idx] = nextPax[idx + 1];
      nextPax[idx + 1] = tmp;

      return withActivity(
        {
          ...state,
          passengers: nextPax,
          sys3ErrorAt: null,
        },
        action.by
      );
    }

    case 'SUBMIT_PASSENGERS': {
      if (state.sys3Solved) return state;
      if (passengersMatchTarget(state.passengers)) {
        return withActivity({ ...state, sys3Solved: true, sys3ErrorAt: null }, action.by);
      }
      return withActivity({ ...state, sys3ErrorAt: now }, action.by);
    }

    // ---------------------------------------------------------
    // SYSTEM 4: SPLIT TIMETABLE BRASS CLOCK
    // ---------------------------------------------------------
    case 'STEP_CLOCK_HOUR': {
      if (state.sys4Solved || action.by !== 'p1') return state;
      const nextHour = (state.clockHour + action.delta + 24) % 24;
      return withActivity({ ...state, clockHour: nextHour, sys4ErrorAt: null }, action.by);
    }

    case 'STEP_CLOCK_MINUTE': {
      if (state.sys4Solved || action.by !== 'p2') return state;
      const nextMinute = (state.clockMinute + action.delta + 60) % 60;
      return withActivity({ ...state, clockMinute: nextMinute, sys4ErrorAt: null }, action.by);
    }

    case 'SUBMIT_CLOCK': {
      if (state.sys4Solved) return state;
      if (state.clockHour === TARGET_CLOCK_HOUR && state.clockMinute === TARGET_CLOCK_MINUTE) {
        return withActivity({ ...state, sys4Solved: true, sys4ErrorAt: null }, action.by);
      }
      return withActivity({ ...state, sys4ErrorAt: now }, action.by);
    }

    // ---------------------------------------------------------
    // SYSTEM 5: LIVE TELEGRAPH TICKER TAPE
    // ---------------------------------------------------------
    case 'APPEND_TELEGRAPH': {
      if (state.sys5Solved || action.by !== 'p1') return state;
      const clean = action.symbol.replace(/[^.\-/ ]/g, '');
      if (!clean) return state;
      const combined = (state.telegraphTape + clean).slice(-MAX_TAPE_LEN);
      return withActivity(
        {
          ...state,
          telegraphTape: combined,
          telegraphLastPulseAt: now,
          sys5TimerStartedAt: state.sys5TimerStartedAt ?? now,
        },
        action.by
      );
    }

    case 'CLEAR_TELEGRAPH_TAPE': {
      if (state.sys5Solved) return state;
      return withActivity(
        {
          ...state,
          telegraphTape: '',
          telegraphLastPulseAt: null,
        },
        action.by
      );
    }

    case 'PRESS_TELEGRAPH_CHAR': {
      if (state.sys5Solved || action.by !== 'p2') return state;
      if (state.telegraphInput.length >= TARGET_TELEGRAPH_WORD.length) return state;
      const ch = action.char.toUpperCase().slice(0, 1);
      if (!/^[A-Z]$/.test(ch)) return state;
      return withActivity(
        {
          ...state,
          telegraphInput: state.telegraphInput + ch,
          sys5ErrorAt: null,
        },
        action.by
      );
    }

    case 'BACKSPACE_TELEGRAPH': {
      if (state.sys5Solved || action.by !== 'p2' || state.telegraphInput.length === 0) return state;
      return withActivity(
        {
          ...state,
          telegraphInput: state.telegraphInput.slice(0, -1),
          sys5ErrorAt: null,
        },
        action.by
      );
    }

    case 'CLEAR_TELEGRAPH_INPUT': {
      if (state.sys5Solved || action.by !== 'p2') return state;
      return withActivity(
        {
          ...state,
          telegraphInput: '',
          sys5ErrorAt: null,
        },
        action.by
      );
    }

    case 'SUBMIT_TELEGRAPH': {
      if (state.sys5Solved || action.by !== 'p2') return state;
      if (state.telegraphInput.toUpperCase() === TARGET_TELEGRAPH_WORD) {
        return withActivity(
          { ...state, sys5Solved: true, sys5ErrorAt: null, sys5TimerStartedAt: null },
          action.by
        );
      }
      return withActivity({ ...state, telegraphInput: '', sys5ErrorAt: now }, action.by);
    }

    // ---------------------------------------------------------
    // SYSTEM 6: SPLIT 6-DIGIT EMERGENCY BRAKE + DUAL SYNC LEVER
    // ---------------------------------------------------------
    case 'PRESS_META_DIGIT': {
      if (!allFiveExpressSolved(state)) return state;
      if (!/^[0-9]$/.test(action.digit)) return state;

      if (action.side === 'left') {
        if (action.by !== 'p1' || state.metaLeftSolved || state.metaLeftInput.length >= 3) return state;
        return withActivity(
          { ...state, metaLeftInput: state.metaLeftInput + action.digit, metaLeftErrorAt: null },
          action.by
        );
      } else {
        if (action.by !== 'p2' || state.metaRightSolved || state.metaRightInput.length >= 3) return state;
        return withActivity(
          { ...state, metaRightInput: state.metaRightInput + action.digit, metaRightErrorAt: null },
          action.by
        );
      }
    }

    case 'BACKSPACE_META': {
      if (!allFiveExpressSolved(state)) return state;
      if (action.side === 'left') {
        if (action.by !== 'p1' || state.metaLeftSolved || state.metaLeftInput.length === 0) return state;
        return withActivity(
          { ...state, metaLeftInput: state.metaLeftInput.slice(0, -1), metaLeftErrorAt: null },
          action.by
        );
      } else {
        if (action.by !== 'p2' || state.metaRightSolved || state.metaRightInput.length === 0) return state;
        return withActivity(
          { ...state, metaRightInput: state.metaRightInput.slice(0, -1), metaRightErrorAt: null },
          action.by
        );
      }
    }

    case 'CLEAR_META': {
      if (!allFiveExpressSolved(state)) return state;
      if (action.side === 'left') {
        if (action.by !== 'p1' || state.metaLeftSolved) return state;
        return withActivity({ ...state, metaLeftInput: '', metaLeftErrorAt: null }, action.by);
      } else {
        if (action.by !== 'p2' || state.metaRightSolved) return state;
        return withActivity({ ...state, metaRightInput: '', metaRightErrorAt: null }, action.by);
      }
    }

    case 'SUBMIT_META_HALF': {
      if (!allFiveExpressSolved(state)) return state;
      if (action.side === 'left') {
        if (action.by !== 'p1' || state.metaLeftSolved) return state;
        if (state.metaLeftInput === TARGET_META_LEFT) {
          const bothDone = state.metaRightSolved;
          return withActivity(
            {
              ...state,
              metaLeftSolved: true,
              metaLeftErrorAt: null,
              sys6Solved: bothDone,
            },
            action.by
          );
        }
        return withActivity({ ...state, metaLeftInput: '', metaLeftErrorAt: now }, action.by);
      } else {
        if (action.by !== 'p2' || state.metaRightSolved) return state;
        if (state.metaRightInput === TARGET_META_RIGHT) {
          const bothDone = state.metaLeftSolved;
          return withActivity(
            {
              ...state,
              metaRightSolved: true,
              metaRightErrorAt: null,
              sys6Solved: bothDone,
            },
            action.by
          );
        }
        return withActivity({ ...state, metaRightInput: '', metaRightErrorAt: now }, action.by);
      }
    }

    case 'PRESS_EXPRESS_FINALE': {
      if (!state.sys6Solved || state.phase === 'escaped') return state;
      const windowMs = action.isSolo ? EXPRESS_SYNC_SOLO_MS : EXPRESS_SYNC_ONLINE_MS;
      const otherRole: PlayerRole = action.role === 'p1' ? 'p2' : 'p1';
      const otherTime = state.finalPressedAt[otherRole];

      const nextPressed = {
        ...state.finalPressedAt,
        [action.role]: now,
      };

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

    // ---------------------------------------------------------
    // TIMED RESET CHALLENGES (SYS 1, SYS 2, SYS 5)
    // ---------------------------------------------------------
    case 'TIMEOUT_EXPRESS_SYS': {
      if (action.sys === 1) {
        if (state.sys1Solved || state.sys1TimerStartedAt === null) return state;
        return {
          ...state,
          cars: [...INITIAL_CARS],
          sys1TimerStartedAt: null,
          sys1TimedOutAt: now,
        };
      }
      if (action.sys === 2) {
        if (state.sys2Solved || state.sys2TimerStartedAt === null) return state;
        return {
          ...state,
          coal: 2,
          vent: 0,
          waterPump: 2,
          steamValve: 1,
          sys2TimerStartedAt: null,
          sys2TimedOutAt: now,
          sys2ErrorAt: now,
        };
      }
      if (action.sys === 5) {
        if (state.sys5Solved || state.sys5TimerStartedAt === null) return state;
        return {
          ...state,
          telegraphTape: '',
          telegraphLastPulseAt: null,
          telegraphInput: '',
          sys5TimerStartedAt: null,
          sys5TimedOutAt: now,
          sys5ErrorAt: now,
        };
      }
      return state;
    }

    // ---------------------------------------------------------
    // IDEMPOTENT HINTS
    // ---------------------------------------------------------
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

// =========================================================
// BILINGUAL HINTS & TOPICS (DE & EN)
// =========================================================

export const EXPRESS_TOPICS_DE: string[] = [
  '1. Rangier-Weiche',
  '2. Doppel-Kessel',
  '3. Abteil-Tausch',
  '4. Stempeluhr',
  '5. Telegraph',
  '6. Notbremse',
];

export const EXPRESS_TOPICS_EN: string[] = [
  '1. Shunting Track',
  '2. Twin Boiler',
  '3. Cabin Swap',
  '4. Stamp Clock',
  '5. Telegraph',
  '6. Emergency Brake',
];

export const EXPRESS_HINTS_DE: Record<number, HintSet> = {
  1: {
    title: 'System 1: Rangier-Weiche (Waggons sortieren)',
    tiers: [
      'Der Gepäckwagen (Wand 1) kennt die Ziel-Reihenfolge der 5 Waggons. Schlafwagen tauscht nur (1↔2) & (3↔4), Gepäckwagen nur (2↔3) & (4↔5).',
      'Bringt zuerst LOK ganz nach links (S2 tauscht 2↔3, dann S1 tauscht 1↔2), danach POST auf Platz 2.',
      'Ziel-Reihenfolge: 1. LOK · 2. POST · 3. SPEISE · 4. SCHLAF · 5. TRESOR. Wechselt euch 7× ab → enthüllt ZUG = 19!',
    ],
  },
  2: {
    title: 'System 2: Doppel-Kessel (4 gekoppelte Regler)',
    tiers: [
      'S1 sieht den Druck-Sollwert (14 bar), S2 sieht Wasser (60%), beide sehen Temp (150°C). Stellt gemeinsam ein, bis alle 3 Zeiger grün sind.',
      'Aus Druck=14 und Temp=150 folgt immer: Ventil = 1 und Kohle + Dampfventil = 8. Für Wasser = 60% muss Kohle ungerade sein.',
      'Lösung: S1 setzt Kohle = 5, Ventil = 1 · S2 setzt Wasserpumpe = 5, Dampfventil = 3 (oder Kohle=3, Ventil=1, Pumpe=4, Dampf=5) → PRÜFEN!',
    ],
  },
  3: {
    title: 'System 3: Abteil-Tausch 1–5 (Gemeinsamer Gang)',
    tiers: [
      'Kombiniert die 3 Hinweise im Schlafwagen (Wand 3) mit den 2 Hinweisen im Gepäckwagen (Wand 3). Abteil 3 ist euer Übergabe-Gang!',
      '1=Diplomat, 3=Arzt → Gräfin neben Arzt, nicht neben Diplomat = 4 → Spion auf gerader Nummer = 2 → Bankier = 5.',
      'Ziel-Reihenfolge: 1. Diplomat · 2. Spion · 3. Arzt · 4. Gräfin · 5. Bankier. Schiebt Diplomat über Abteil 3 nach links & Bankier nach rechts → WAGON = 07!',
    ],
  },
  4: {
    title: 'System 4: Fahrplan-Stempeluhr',
    tiers: [
      'Berechnet im Schlafwagen (Wand 2) die Ankunft in Belgrad: Budapest 15:30 + 5h 55m Fahrt + 20 Min. Zollhalt.',
      '15:30 + 5h 55m = 21:25; + 20 Min. = 21:45. Das Telegramm im Gepäckwagen (Wand 2) zieht 10 Minuten ab → 21:35.',
      'Lösung: S1 dreht Stunde auf 21, S2 dreht Minute auf 35, dann STEMPELN drücken → enthüllt GLEIS = 14!',
    ],
  },
  5: {
    title: 'System 5: Telegraphen-Pingpong',
    tiers: [
      'Schlafwagen (Wand 3) sendet den geheimen Stationsnamen als Morse-Impulse (Punkt / Strich / Trenner) auf den Live-Lochstreifen im Gepäckwagen (Wand 2).',
      'Das gesendete Morse-Signal lautet: -... / . / .-. / -. — schlagt die 4 Buchstaben in der Morsetabelle im Gepäckwagen nach.',
      'Lösung im Gepäckwagen (Wand 2): B E R N eingeben und absenden!',
    ],
  },
  6: {
    title: 'System 6: Geteilter Notbremsen-Code & Synchron-Hebel',
    tiers: [
      'Löst zuerst alle 5 Systeme. Rechnet mit ZUG = 19, WAGON = 07 und GLEIS = 14 jeweils eure 3 Stellen auf Wand 2 aus.',
      'Links (S1): ZUG+GLEIS = 33, 1. Ziffer von WAGON×4 (28) = 2 → 332. Rechts (S2): 2. Ziffer von 28 = 8, ZUG−WAGON = 12 → 812.',
      'S1 verriegelt 3 3 2, S2 verriegelt 8 1 2 — danach beide innerhalb von 2,5 Sekunden die NOTBREMSE ziehen!',
    ],
  },
};

export const EXPRESS_HINTS_EN: Record<number, HintSet> = {
  1: {
    title: 'System 1: Split Waggon Shunting',
    tiers: [
      'Baggage Car (Wall 1) holds the target order of the 5 cars. Sleeper Car can only swap (1↔2) & (3↔4); Baggage Car only (2↔3) & (4↔5).',
      'Move Engine (LOK) to slot 1 first (P2 swaps 2↔3, P1 swaps 1↔2), then shuttle Mail (POST) to slot 2.',
      'Target order: 1. LOK (Engine) · 2. POST (Mail) · 3. SPEISE (Dining) · 4. SCHLAF (Sleeper) · 5. TRESOR (Vault) → reveals ZUG = 19!',
    ],
  },
  2: {
    title: 'System 2: Dual-Valve Live Steam Boiler',
    tiers: [
      'P1 sees Pressure target (14 bar), P2 sees Water target (60%), both see Temp target (150°C). Adjust together until all 3 gauges turn green.',
      'Pressure=14 and Temp=150 uniquely require Vent = 1 and Coal + Steam Valve = 8. Water = 60% requires Coal to be odd.',
      'Solution: P1 sets Coal = 5, Vent = 1 · P2 sets Water Pump = 5, Steam Valve = 3 (or Coal=3, Vent=1, Pump=4, Steam=5) → press CHECK!',
    ],
  },
  3: {
    title: 'System 3: Shared-Corridor Cabin Swap (1–5)',
    tiers: [
      'Combine Clues 1–3 in Sleeper Car (Wall 3) with Clues 4–5 in Baggage Car (Wall 3). Compartment 3 is your shared handoff corridor!',
      '1=Diplomat, 3=Doctor → Countess next to Doctor, not next to Diplomat = 4 → Spy in an even cabin = 2 → Banker = 5.',
      'Target order: 1. Diplomat · 2. Spy · 3. Doctor · 4. Countess · 5. Banker. Pass Diplomat left & Banker right through Cabin 3 → WAGON = 07!',
    ],
  },
  4: {
    title: 'System 4: Split Timetable Brass Clock',
    tiers: [
      'In Sleeper Car (Wall 2), calculate Belgrade arrival: Budapest 15:30 + 5h 55m travel + 20m customs.',
      '15:30 + 5h 55m = 21:25; + 20m = 21:45. The Conductor Telegram in Baggage Car (Wall 2) subtracts 10 minutes → 21:35.',
      'Solution: P1 sets Hour wheel to 21, P2 sets Minute wheel to 35, then either player presses STAMP → reveals GLEIS = 14!',
    ],
  },
  5: {
    title: 'System 5: Live Telegraph Ticker Tape',
    tiers: [
      'Sleeper Car (Wall 3) taps the secret station name in Morse onto the live scrolling paper ticker tape in Baggage Car (Wall 2).',
      'The transmitted Morse code is: -... / . / .-. / -. — decode those 4 letters with the vintage Morse table in Baggage Car.',
      'Solution in Baggage Car (Wall 2): enter B E R N and submit!',
    ],
  },
  6: {
    title: 'System 6: Split Emergency Brake Lock & Sync Lever',
    tiers: [
      'Solve Systems 1–5 first. Use ZUG = 19, WAGON = 07, and GLEIS = 14 to compute your own 3-digit half on Wall 2.',
      'Left (P1): ZUG+GLEIS = 33, 1st digit of WAGON×4 (28) = 2 → 332. Right (P2): 2nd digit of 28 = 8, ZUG−WAGON = 12 → 812.',
      'P1 locks 3 3 2, P2 locks 8 1 2 — then BOTH players pull the EMERGENCY BRAKE within 2.5 seconds!',
    ],
  },
};

export const EXPRESS_STAGE_CSS = `
.theme-express .ex-deco-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    radial-gradient(circle at 50% 18%, rgba(245, 158, 11, 0.14), transparent 52%),
    repeating-linear-gradient(
      90deg,
      rgba(251, 191, 36, 0.03) 0px,
      rgba(251, 191, 36, 0.03) 1px,
      transparent 1px,
      transparent 40px
    ),
    repeating-linear-gradient(
      0deg,
      rgba(251, 191, 36, 0.025) 0px,
      rgba(251, 191, 36, 0.025) 1px,
      transparent 1px,
      transparent 40px
    );
}
.theme-express .abyss-wall-nav {
  background: rgba(24, 11, 17, 0.94);
  border-color: #9e6d34;
}
.theme-express .wall-arrow-btn {
  background: #2b151c;
  border-color: #9e6d34;
  color: #fde68a;
}
.theme-express .edge-turn-btn {
  background: rgba(34, 16, 22, 0.88);
  border-color: #9e6d34;
  color: #fde68a;
}
.theme-express .edge-turn-btn:hover {
  background: rgba(146, 64, 14, 0.88);
  color: #fffbeb;
}

/* Shunting Rail Track */
.ex-track-wrap {
  flex: 1;
  padding: 8px 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 6px;
}
.ex-rail-line {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 10px 8px;
  background: linear-gradient(180deg, rgba(14, 7, 11, 0.82), rgba(26, 13, 18, 0.86));
  border: 1.5px solid #855a26;
  border-radius: 8px;
}
.ex-car-card {
  flex: 1;
  min-width: 0;
  background: linear-gradient(180deg, #331922 0%, #1d0e14 100%);
  border: 2px solid #b47b34;
  border-radius: 7px;
  padding: 10px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  position: relative;
  box-shadow: inset 0 1px 0 rgba(254, 243, 199, 0.16), 0 4px 10px rgba(0, 0, 0, 0.45);
}
.ex-car-card.is-match {
  border-color: #22c55e;
  box-shadow: 0 0 12px rgba(34, 197, 94, 0.28);
}
.ex-car-slot {
  position: absolute;
  top: 4px;
  left: 6px;
  font-family: var(--font-mono);
  font-size: 10px;
  color: #d97706;
}
.ex-car-icon {
  font-size: 24px;
  line-height: 1.1;
}
.ex-car-code {
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #fef3c7;
}
.ex-car-sub {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: #fcd34d;
}
.ex-swap-btn {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  border: 2px solid #f59e0b;
  background: linear-gradient(180deg, #d97706 0%, #92400e 100%);
  color: #fffbeb;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  flex-shrink: 0;
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.55);
  transition: transform 0.08s ease, filter 0.15s ease;
}
.ex-swap-btn:hover:not(:disabled) {
  filter: brightness(1.12);
}
.ex-swap-btn:active:not(:disabled) {
  transform: translateY(2px);
}
.ex-swap-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.ex-swap-locked {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  border: 1.5px dashed #6b4c35;
  background: rgba(15, 8, 12, 0.7);
  color: #9ca3af;
  font-family: var(--font-mono);
  font-size: 9.5px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  flex-shrink: 0;
  text-align: center;
}
.ex-manifest-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: rgba(14, 7, 11, 0.76);
  border: 1px solid #855a26;
  border-radius: 6px;
  padding: 7px 12px;
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: #fde68a;
}

/* Dual Steam Boiler */
.ex-boiler-grid {
  flex: 1;
  padding: 6px 16px 10px;
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  gap: 14px;
  align-items: stretch;
}
.ex-gauges-col {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
}
.ex-gauges-row {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.ex-gauge-card {
  background: linear-gradient(180deg, #1b0e14 0%, #10070b 100%);
  border: 1.5px solid #855a26;
  border-radius: 8px;
  padding: 7px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}
.ex-gauge-card.is-ok {
  border-color: #22c55e;
  box-shadow: 0 0 14px rgba(34, 197, 94, 0.25);
}
.ex-gauge-lbl {
  font-family: var(--font-display);
  font-size: 12px;
  letter-spacing: 0.08em;
  color: #fde68a;
}
.ex-gauge-dial {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: radial-gradient(circle at 38% 32%, #3a2029, #12080d);
  border: 4px solid #d97706;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.ex-gauge-card.is-ok .ex-gauge-dial {
  border-color: #22c55e;
}
.ex-gauge-dial strong {
  font-family: var(--font-mono);
  font-size: 24px;
  color: #fef3c7;
  line-height: 1;
}
.ex-gauge-dial small {
  font-family: var(--font-mono);
  font-size: 10px;
  color: #fbbf24;
}
.ex-gauge-target {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: #cbd5e1;
  text-align: center;
}
.ex-gauge-target strong {
  color: #4ade80;
}
.ex-controls-col {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
}
.ex-ctrl-pair {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}
.ex-valve-box {
  background: rgba(16, 8, 12, 0.78);
  border: 1.5px solid #b47b34;
  border-radius: 8px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.ex-valve-box strong {
  font-family: var(--font-display);
  font-size: 13px;
  color: #fde68a;
  letter-spacing: 0.06em;
}
.ex-valve-box small {
  font-family: var(--font-mono);
  font-size: 10px;
  color: #94a3b8;
}
.ex-step-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.ex-step-btn {
  width: 36px;
  height: 36px;
  border-radius: 6px;
  border: 1.5px solid #d97706;
  background: linear-gradient(180deg, #451f2b, #261017);
  color: #fef3c7;
  font-family: var(--font-mono);
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ex-step-btn:hover:not(:disabled) {
  background: #92400e;
}
.ex-step-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.ex-step-val {
  min-width: 32px;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 26px;
  font-weight: 700;
  color: #fde047;
}
.ex-partner-readout {
  background: rgba(12, 6, 9, 0.72);
  border: 1px dashed #785028;
  border-radius: 6px;
  padding: 7px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 11px;
  color: #cbd5e1;
}
.ex-partner-readout b {
  color: #fcd34d;
}

/* Cabin Swap (System 3) */
.ex-cabin-wrap {
  flex: 1;
  padding: 10px 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
}
.ex-cabin-row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.ex-cabin-card {
  flex: 1;
  background: linear-gradient(180deg, #2e1620 0%, #190c11 100%);
  border: 2px solid #9e6d34;
  border-radius: 8px;
  padding: 10px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  position: relative;
}
.ex-cabin-card.is-corridor {
  border-color: #fbbf24;
  background: linear-gradient(180deg, #422014 0%, #24110b 100%);
  box-shadow: 0 0 16px rgba(251, 191, 36, 0.25);
}
.ex-cabin-card.is-solved {
  border-color: #22c55e;
}
.ex-cabin-num {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: #fcd34d;
}
.ex-corridor-tag {
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 700;
  color: #1c1002;
  background: #fbbf24;
  padding: 1px 6px;
  border-radius: 999px;
  letter-spacing: 0.06em;
}
.ex-cabin-icon {
  font-size: 24px;
}
.ex-cabin-name {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 700;
  color: #fef3c7;
}
.ex-clues-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: rgba(14, 7, 11, 0.78);
  border: 1px solid #855a26;
  border-radius: 6px;
  padding: 8px 12px;
}
.ex-clues-list {
  margin: 0;
  padding-left: 18px;
  font-family: var(--font-type);
  font-size: 12.5px;
  color: #f1f5f9;
  line-height: 1.4;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

/* Brass Clock (System 4) */
.ex-clock-face {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: radial-gradient(circle at 50% 35%, #2d161e, #12080c);
  border: 2px solid #b47b34;
  border-radius: 10px;
  padding: 12px 16px;
}
.ex-clock-wheel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-width: 82px;
}
.ex-clock-digits {
  width: 78px;
  height: 54px;
  background: #0d0609;
  border: 2px solid #d97706;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 32px;
  font-weight: 700;
  color: #fde047;
  box-shadow: inset 0 0 12px rgba(0, 0, 0, 0.8);
}
.ex-clock-digits.is-partner {
  border-color: #6b4c35;
  color: #cbd5e1;
}
.ex-clock-digits.is-solved {
  border-color: #22c55e;
  color: #4ade80;
}
.ex-clock-colon {
  font-family: var(--font-mono);
  font-size: 32px;
  font-weight: 700;
  color: #f59e0b;
}
.ex-clock-btn {
  width: 78px;
  height: 24px;
  border-radius: 4px;
  border: 1px solid #b47b34;
  background: #331922;
  color: #fde68a;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ex-clock-btn:hover:not(:disabled) {
  background: #92400e;
}
.ex-clock-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

/* Telegraph & Ticker Tape (System 5) */
.ex-ticker-strip {
  background: linear-gradient(180deg, #f8edd1 0%, #ead8ad 100%);
  border: 2px solid #a16207;
  border-radius: 5px;
  padding: 8px 12px;
  font-family: var(--font-mono);
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #1c1006;
  min-height: 42px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  overflow: hidden;
  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.2);
}
.ex-ticker-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: clip;
  direction: rtl;
  unicode-bidi: plaintext;
  flex: 1;
}
.ex-morse-mini-grid {
  display: grid;
  grid-template-columns: repeat(9, 1fr);
  gap: 4px;
}
.ex-morse-chip {
  background: rgba(15, 7, 11, 0.8);
  border: 1px solid #7c5024;
  border-radius: 4px;
  padding: 3px 4px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 10px;
}
.ex-morse-chip strong {
  color: #fde047;
}
.ex-morse-chip span {
  color: #e2e8f0;
}
.ex-az-compact-row {
  display: flex;
  justify-content: center;
  gap: 4px;
}
.ex-az-key {
  min-width: 44px;
  height: 29px;
  background: linear-gradient(180deg, #3a1d27, #221016);
  border: 1px solid #a1682a;
  border-radius: 4px;
  color: #fef3c7;
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
.ex-az-key:hover:not(:disabled) {
  background: #92400e;
}
.ex-az-key:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* Split Emergency Brake Lock (System 6) */
.ex-split-code-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.ex-code-digit {
  width: 42px;
  height: 44px;
  background: #0d0609;
  border: 1.5px solid #9e6d34;
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 22px;
  font-weight: 700;
  color: #fde047;
}
.ex-code-digit.is-partner {
  border-style: dashed;
  border-color: #6b4c35;
  color: #94a3b8;
}
.ex-code-digit.is-locked {
  border-color: #22c55e;
  border-style: solid;
  color: #4ade80;
  background: rgba(20, 83, 45, 0.25);
}
.ex-code-sep {
  font-family: var(--font-mono);
  font-size: 20px;
  color: #b47b34;
  padding: 0 4px;
}
.ex-numpad-row {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 4px;
}
.ex-num-key {
  height: 32px;
  background: linear-gradient(180deg, #3a1d27, #221016);
  border: 1px solid #a1682a;
  border-radius: 4px;
  color: #fef3c7;
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}
.ex-num-key:hover:not(:disabled) {
  background: #92400e;
}
.ex-num-key:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* SyncFinaleButton container styling inside Express 1928 */
.ex-finale-slot {
  position: absolute;
  z-index: 8;
}
.ex-finale-slot .surface-panel {
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, #27171d 0%, #190f13 100%);
  border: 1.5px solid #9e6d34;
  border-radius: 8px;
  box-shadow: 0 12px 26px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(254, 243, 199, 0.12);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.ex-finale-slot .surface-panel.is-unlocked {
  border-color: #fbbf24;
  box-shadow: 0 0 26px rgba(251, 191, 36, 0.35);
}
.ex-finale-slot .surface-body {
  flex: 1;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.ex-finale-slot .surface-locked {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  text-align: center;
}
.ex-finale-slot .surface-locked strong {
  font-family: var(--font-display);
  font-size: 16px;
  letter-spacing: 0.1em;
  color: #fde68a;
}
.ex-finale-slot .surface-locked span {
  font-family: var(--font-mono);
  font-size: 12px;
  color: #cbd5e1;
}
.ex-finale-slot .surface-trigger-btn {
  min-width: 220px;
  padding: 14px 24px;
  border-radius: 10px;
  border: 3px solid #7f1d1d;
  background: linear-gradient(180deg, #dc2626 0%, #991b1b 100%);
  color: #fffbeb;
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 0.1em;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  box-shadow: 0 6px 0 #450a0a, 0 0 24px rgba(220, 38, 38, 0.55);
  transition: transform 0.08s ease, box-shadow 0.15s ease;
}
.ex-finale-slot .surface-trigger-btn small {
  font-size: 13px;
  letter-spacing: 0.16em;
  color: #fde68a;
}
.ex-finale-slot .surface-trigger-btn:active {
  transform: translateY(3px);
  box-shadow: 0 2px 0 #450a0a;
}
.ex-finale-slot .surface-trigger-btn.is-pressed,
.ex-finale-slot .surface-trigger-btn.partner-ready {
  border-color: #4ade80;
  background: linear-gradient(180deg, #16a34a 0%, #15803d 100%);
  box-shadow: 0 6px 0 #052e16, 0 0 28px rgba(74, 222, 128, 0.75);
}
.ex-finale-slot .surface-status-txt {
  font-family: var(--font-mono);
  font-size: 12px;
  color: #fde68a;
  text-align: center;
}
`;

