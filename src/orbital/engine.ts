import { HintSet } from '../game/types';
import {
  OrbitalAction,
  OrbitalState,
  PipeKind,
  PipeRotation,
  PlayerRole,
  PowerGridEval,
  WaveShape,
} from './types';

// ============================================================================
// CONSTANTS & PUZZLE SPECIFICATIONS
// ============================================================================

export const ORBITAL_SYNC_ONLINE_MS = 2500;
export const ORBITAL_SYNC_SOLO_MS = 8000;

// System 1: Target Carrier Wave
export const OSC_TARGET = {
  amp: 4,
  freq: 3,
  phase: 2 as 0 | 1 | 2 | 3, // 180°
  shape: 'sine' as WaveShape,
} as const;

// System 2: 6x6 Orbital Docking Grid (x: 0..5 = A..F, y: 0..5 = 1..6)
export const DOCK_COLS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
export const DOCK_ROWS = ['1', '2', '3', '4', '5', '6'] as const;
export const DOCK_START = { x: 0, y: 5 } as const; // A6
export const DOCK_GOAL = { x: 5, y: 0 } as const; // F1

// Visible ONLY on P1 (Command Bridge)
export const RED_MINES: readonly { x: number; y: number }[] = [
  { x: 1, y: 5 }, // B6
  { x: 3, y: 4 }, // D5
  { x: 0, y: 2 }, // A3
  { x: 2, y: 2 }, // C3
  { x: 4, y: 1 }, // E2
  { x: 4, y: 4 }, // E5
];

// Visible ONLY on P2 (Solar Deck)
export const AMBER_METEORS: readonly { x: number; y: number }[] = [
  { x: 0, y: 3 }, // A4
  { x: 2, y: 5 }, // C6
  { x: 3, y: 3 }, // D4
  { x: 4, y: 3 }, // E4
  { x: 3, y: 0 }, // D1
  { x: 1, y: 0 }, // B1
];

// System 3: 3x2 Bulkhead Power-Pipe Grids
// Index = r * 2 + c (r = 0..2, c = 0..1)
// Base ports at rot = 0:
//   'straight' -> W, E
//   'corner'   -> N, E
//   'tee'      -> N, E, S
export const P1_PIPE_KINDS: readonly PipeKind[] = [
  'corner',   // [0][0]: target rot 90  (E, S)
  'straight', // [0][1]: target rot 0   (W, E) -> Bulkhead Port 0
  'tee',      // [1][0]: target rot 180 (S, W, N) <- Reactor Bus W
  'straight', // [1][1]: decoy / auxiliary conduit
  'corner',   // [2][0]: target rot 0   (N, E)
  'straight', // [2][1]: target rot 0   (W, E) -> Bulkhead Port 2
];

export const P2_PIPE_KINDS: readonly PipeKind[] = [
  'straight', // [0][0]: target rot 0   (W, E) <- Bulkhead Port 0
  'straight', // [0][1]: target rot 0   (W, E) -> LIFE SUPPORT (East)
  'corner',   // [1][0]: target rot 90  (E, S)
  'corner',   // [1][1]: target rot 180 (S, W)
  'corner',   // [2][0]: target rot 270 (W, N) <- Bulkhead Port 2
  'corner',   // [2][1]: target rot 0   (N, E) -> COMMS (East)
];

export const INITIAL_P1_PIPES: [
  PipeRotation,
  PipeRotation,
  PipeRotation,
  PipeRotation,
  PipeRotation,
  PipeRotation,
] = [0, 90, 90, 0, 180, 90];

export const INITIAL_P2_PIPES: [
  PipeRotation,
  PipeRotation,
  PipeRotation,
  PipeRotation,
  PipeRotation,
  PipeRotation,
] = [90, 90, 0, 90, 90, 180];

// System 4: Oxygen Cascade
export const INITIAL_CHAMBERS: [number, number, number, number] = [80, 20, 20, 0];
export const TARGET_CHAMBER_KPA = 50;

// System 5: 6-Bit Binary Handshake
export const BINARY_WEIGHTS = [32, 16, 8, 4, 2, 1] as const;
export const TARGET_BINARY_VALUE = 45; // High: 40 (1-0-1), Low: 5 (1-0-1)

// System 6: Split Spectral Override Keys (Caesar -3)
export const P1_OVERRIDE_CIPHER_ON_P2 = 'RUE'; // Caesar -3 -> ORB
export const P1_OVERRIDE_TARGET = 'ORB';
export const P2_OVERRIDE_CIPHER_ON_P1 = 'LRQ'; // Caesar -3 -> ION
export const P2_OVERRIDE_TARGET = 'ION';

// ============================================================================
// PIPE PORT & BFS POWER-FLOW SOLVER
// ============================================================================

// Direction encoding: 0 = N, 1 = E, 2 = S, 3 = W
export type Dir = 0 | 1 | 2 | 3;

const BASE_PORTS: Record<PipeKind, readonly Dir[]> = {
  straight: [3, 1], // W, E
  corner: [0, 1],   // N, E
  tee: [0, 1, 2],   // N, E, S
};

export function getPipePorts(kind: PipeKind, rot: PipeRotation): Dir[] {
  const shift = (rot / 90) % 4;
  return BASE_PORTS[kind].map((d) => ((d + shift) % 4) as Dir);
}

function hasPort(kind: PipeKind, rot: PipeRotation, dir: Dir): boolean {
  return getPipePorts(kind, rot).includes(dir);
}

export function evalPowerGrid(
  p1Rotations: readonly PipeRotation[],
  p2Rotations: readonly PipeRotation[]
): PowerGridEval {
  const p1Powered = new Array<boolean>(6).fill(false);
  const p2Powered = new Array<boolean>(6).fill(false);
  const bulkheadPowered: [boolean, boolean, boolean] = [false, false, false];

  // 1. BFS on Deck A (P1: 3 rows x 2 cols), input enters [1][0] (idx 2) from West (3)
  const q1: number[] = [];
  if (hasPort(P1_PIPE_KINDS[2], p1Rotations[2], 3)) {
    p1Powered[2] = true;
    q1.push(2);
  }

  const dirs: readonly { d: Dir; opp: Dir; dr: number; dc: number }[] = [
    { d: 0, opp: 2, dr: -1, dc: 0 }, // N
    { d: 1, opp: 3, dr: 0, dc: 1 },  // E
    { d: 2, opp: 0, dr: 1, dc: 0 },  // S
    { d: 3, opp: 1, dr: 0, dc: -1 }, // W
  ];

  while (q1.length > 0) {
    const idx = q1.shift()!;
    const r = Math.floor(idx / 2);
    const c = idx % 2;
    const ports = getPipePorts(P1_PIPE_KINDS[idx], p1Rotations[idx]);

    for (const { d, opp, dr, dc } of dirs) {
      if (!ports.includes(d)) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr > 2 || nc < 0 || nc > 1) continue;
      const nIdx = nr * 2 + nc;
      if (!p1Powered[nIdx] && hasPort(P1_PIPE_KINDS[nIdx], p1Rotations[nIdx], opp)) {
        p1Powered[nIdx] = true;
        q1.push(nIdx);
      }
    }
  }

  // Check Bulkhead Ports (East edge of col 1 on Deck A: indices 1, 3, 5)
  for (let row = 0; row < 3; row++) {
    const edgeIdx = row * 2 + 1;
    if (p1Powered[edgeIdx] && hasPort(P1_PIPE_KINDS[edgeIdx], p1Rotations[edgeIdx], 1)) {
      bulkheadPowered[row] = true;
    }
  }

  // 2. BFS on Deck B (P2: 3 rows x 2 cols), inputs enter col 0 from West (3) via energized Bulkhead Ports
  const q2: number[] = [];
  for (let row = 0; row < 3; row++) {
    const entryIdx = row * 2;
    if (bulkheadPowered[row] && hasPort(P2_PIPE_KINDS[entryIdx], p2Rotations[entryIdx], 3)) {
      p2Powered[entryIdx] = true;
      q2.push(entryIdx);
    }
  }

  while (q2.length > 0) {
    const idx = q2.shift()!;
    const r = Math.floor(idx / 2);
    const c = idx % 2;
    const ports = getPipePorts(P2_PIPE_KINDS[idx], p2Rotations[idx]);

    for (const { d, opp, dr, dc } of dirs) {
      if (!ports.includes(d)) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr > 2 || nc < 0 || nc > 1) continue;
      const nIdx = nr * 2 + nc;
      if (!p2Powered[nIdx] && hasPort(P2_PIPE_KINDS[nIdx], p2Rotations[nIdx], opp)) {
        p2Powered[nIdx] = true;
        q2.push(nIdx);
      }
    }
  }

  const lifeSupportPowered = p2Powered[1] && hasPort(P2_PIPE_KINDS[1], p2Rotations[1], 1);
  const commsPowered = p2Powered[5] && hasPort(P2_PIPE_KINDS[5], p2Rotations[5], 1);
  const solved =
    bulkheadPowered[0] && bulkheadPowered[2] && lifeSupportPowered && commsPowered;

  return {
    p1Powered,
    p2Powered,
    bulkheadPowered,
    lifeSupportPowered,
    commsPowered,
    solved,
  };
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

export function getBinaryValue(bits: readonly boolean[]): number {
  return bits.reduce((acc, b, idx) => acc + (b ? BINARY_WEIGHTS[idx] : 0), 0);
}

export function getHighBitsValue(bits: readonly boolean[]): number {
  return (bits[0] ? 32 : 0) + (bits[1] ? 16 : 0) + (bits[2] ? 8 : 0);
}

export function getLowBitsValue(bits: readonly boolean[]): number {
  return (bits[3] ? 4 : 0) + (bits[4] ? 2 : 0) + (bits[5] ? 1 : 0);
}

export function allFiveOrbitalSolved(s: OrbitalState): boolean {
  return s.sys1Solved && s.sys2Solved && s.sys3Solved && s.sys4Solved && s.sys5Solved;
}

export function isOrbitalFinaleUnlocked(s: OrbitalState): boolean {
  return allFiveOrbitalSolved(s) && s.p1OverrideSolved && s.p2OverrideSolved;
}

export function countOrbitalSolved(s: OrbitalState): number {
  return [
    s.sys1Solved,
    s.sys2Solved,
    s.sys3Solved,
    s.sys4Solved,
    s.sys5Solved,
    s.p1OverrideSolved && s.p2OverrideSolved,
  ].filter(Boolean).length;
}

export function createOrbitalInitialState(): OrbitalState {
  return {
    scenario: 'orbital',
    phase: 1,

    // System 1: Oscilloscope
    oscAmp: 2,
    oscShape: 'square',
    oscFreq: 1,
    oscPhase: 0,
    sys1Solved: false,
    sys1ErrorAt: null,
    sys1TimerStartedAt: null,
    sys1TimedOutAt: null,

    // System 2: 6x6 Docking
    shuttlePos: { x: DOCK_START.x, y: DOCK_START.y },
    dockCollisionAt: null,
    lastCollisionKind: null,
    sys2Solved: false,
    sys2TimerStartedAt: null,
    sys2TimedOutAt: null,

    // System 3: Bulkhead Pipes
    p1Pipes: [...INITIAL_P1_PIPES] as OrbitalState['p1Pipes'],
    p2Pipes: [...INITIAL_P2_PIPES] as OrbitalState['p2Pipes'],
    sys3Solved: false,

    // System 4: Oxygen Cascade
    chambers: [...INITIAL_CHAMBERS] as [number, number, number, number],
    sys4Solved: false,
    sys4TimerStartedAt: null,
    sys4TimedOutAt: null,

    // System 5: Split 6-Bit Binary
    binaryBits: [false, false, false, false, false, false],
    sys5Solved: false,
    sys5ErrorAt: null,

    // System 6: Override Keys & Finale
    p1OverrideInput: '',
    p1OverrideSolved: false,
    p1OverrideErrorAt: null,
    p2OverrideInput: '',
    p2OverrideSolved: false,
    p2OverrideErrorAt: null,
    finalPressedAt: { p1: null, p2: null },

    // Meta
    startedAt: Date.now(),
    escapedAt: null,
    hintsUsed: 0,
    unlockedHintTier: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
    lastPartnerActionAt: null,
    lastPartnerRole: null,
  };
}

// ============================================================================
// REDUCER
// ============================================================================

export function applyOrbitalAction(state: OrbitalState, action: OrbitalAction): OrbitalState {
  const now = Date.now();

  if (action.type === 'SYNC_FULL_STATE') return action.state;
  if (action.type === 'RESET_GAME') return createOrbitalInitialState();

  const withActivity = (next: OrbitalState, by: PlayerRole): OrbitalState => {
    const solved = countOrbitalSolved(next);
    const derivedPhase: OrbitalState['phase'] =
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
    // -------------------- SYSTEM 1: OSCILLOSCOPE --------------------
    case 'STEP_OSC_AMP': {
      if (state.sys1Solved || action.by !== 'p1') return state;
      const nextAmp = Math.max(1, Math.min(5, state.oscAmp + action.delta));
      return withActivity(
        {
          ...state,
          oscAmp: nextAmp,
          sys1ErrorAt: null,
          sys1TimerStartedAt: state.sys1TimerStartedAt ?? now,
        },
        action.by
      );
    }

    case 'TOGGLE_OSC_SHAPE': {
      if (state.sys1Solved || action.by !== 'p1') return state;
      const nextShape: WaveShape = state.oscShape === 'sine' ? 'square' : 'sine';
      return withActivity(
        {
          ...state,
          oscShape: nextShape,
          sys1ErrorAt: null,
          sys1TimerStartedAt: state.sys1TimerStartedAt ?? now,
        },
        action.by
      );
    }

    case 'STEP_OSC_FREQ': {
      if (state.sys1Solved || action.by !== 'p2') return state;
      const nextFreq = Math.max(1, Math.min(5, state.oscFreq + action.delta));
      return withActivity(
        {
          ...state,
          oscFreq: nextFreq,
          sys1ErrorAt: null,
          sys1TimerStartedAt: state.sys1TimerStartedAt ?? now,
        },
        action.by
      );
    }

    case 'STEP_OSC_PHASE': {
      if (state.sys1Solved || action.by !== 'p2') return state;
      const nextPhase = (((state.oscPhase + action.delta) % 4) + 4) % 4 as 0 | 1 | 2 | 3;
      return withActivity(
        {
          ...state,
          oscPhase: nextPhase,
          sys1ErrorAt: null,
          sys1TimerStartedAt: state.sys1TimerStartedAt ?? now,
        },
        action.by
      );
    }

    case 'LOCK_OSC_SIGNAL': {
      if (state.sys1Solved) return state;
      const ok =
        state.oscAmp === OSC_TARGET.amp &&
        state.oscShape === OSC_TARGET.shape &&
        state.oscFreq === OSC_TARGET.freq &&
        state.oscPhase === OSC_TARGET.phase;
      if (ok) {
        return withActivity(
          { ...state, sys1Solved: true, sys1ErrorAt: null, sys1TimerStartedAt: null },
          action.by
        );
      }
      return withActivity({ ...state, sys1ErrorAt: now }, action.by);
    }

    // -------------------- SYSTEM 2: 6x6 SPLIT-AXIS DOCKING --------------------
    case 'MOVE_SHUTTLE': {
      if (state.sys2Solved) return state;
      // Strict split-axis enforcement: P1 horizontal only, P2 vertical only
      if (action.by === 'p1' && (action.dy !== 0 || action.dx === 0)) return state;
      if (action.by === 'p2' && (action.dx !== 0 || action.dy === 0)) return state;

      const nx = state.shuttlePos.x + action.dx;
      const ny = state.shuttlePos.y + action.dy;
      if (nx < 0 || nx > 5 || ny < 0 || ny > 5) return state;

      const hitMine = RED_MINES.some((m) => m.x === nx && m.y === ny);
      const hitMeteor = AMBER_METEORS.some((m) => m.x === nx && m.y === ny);
      if (hitMine || hitMeteor) {
        return withActivity(
          {
            ...state,
            shuttlePos: { x: DOCK_START.x, y: DOCK_START.y },
            dockCollisionAt: now,
            lastCollisionKind: hitMine ? 'mine' : 'meteor',
            sys2TimerStartedAt: null,
          },
          action.by
        );
      }

      const docked = nx === DOCK_GOAL.x && ny === DOCK_GOAL.y;
      return withActivity(
        {
          ...state,
          shuttlePos: { x: nx, y: ny },
          dockCollisionAt: null,
          lastCollisionKind: null,
          sys2Solved: docked,
          sys2TimerStartedAt: docked ? null : (state.sys2TimerStartedAt ?? now),
        },
        action.by
      );
    }

    case 'RESET_SHUTTLE': {
      if (state.sys2Solved) return state;
      return withActivity(
        {
          ...state,
          shuttlePos: { x: DOCK_START.x, y: DOCK_START.y },
          dockCollisionAt: null,
          lastCollisionKind: null,
          sys2TimerStartedAt: null,
        },
        action.by
      );
    }

    // -------------------- SYSTEM 3: BULKHEAD POWER PIPES --------------------
    case 'ROTATE_PIPE': {
      if (state.sys3Solved) return state;
      if (action.index < 0 || action.index > 5) return state;
      if (action.deck !== action.by) return state;

      const nextP1 = [...state.p1Pipes] as OrbitalState['p1Pipes'];
      const nextP2 = [...state.p2Pipes] as OrbitalState['p2Pipes'];

      if (action.deck === 'p1') {
        nextP1[action.index] = ((nextP1[action.index] + 90) % 360) as PipeRotation;
      } else {
        nextP2[action.index] = ((nextP2[action.index] + 90) % 360) as PipeRotation;
      }

      const evalRes = evalPowerGrid(nextP1, nextP2);
      return withActivity(
        {
          ...state,
          p1Pipes: nextP1,
          p2Pipes: nextP2,
          sys3Solved: evalRes.solved,
        },
        action.by
      );
    }

    // -------------------- SYSTEM 4: OXYGEN PRESSURE CASCADE --------------------
    case 'OXY_EQUALIZE': {
      if (state.sys4Solved) return state;
      if (action.by === 'p1' && action.pair !== '12' && action.pair !== '34') return state;
      if (action.by === 'p2' && action.pair !== '23') return state;

      const next = [...state.chambers] as [number, number, number, number];
      const [a, b] = action.pair === '12' ? [0, 1] : action.pair === '23' ? [1, 2] : [2, 3];
      const avg = Math.round((next[a] + next[b]) / 2);
      next[a] = avg;
      next[b] = avg;

      const solved = next.every((v) => v === TARGET_CHAMBER_KPA);
      return withActivity(
        {
          ...state,
          chambers: next,
          sys4Solved: solved,
          sys4TimerStartedAt: solved ? null : (state.sys4TimerStartedAt ?? now),
        },
        action.by
      );
    }

    case 'OXY_PUMP': {
      if (state.sys4Solved) return state;
      if (action.by === 'p1' && action.chamber !== 0) return state;
      if (action.by === 'p2' && action.chamber !== 3) return state;

      const next = [...state.chambers] as [number, number, number, number];
      next[action.chamber] = Math.min(100, next[action.chamber] + 20);
      const solved = next.every((v) => v === TARGET_CHAMBER_KPA);
      return withActivity(
        {
          ...state,
          chambers: next,
          sys4Solved: solved,
          sys4TimerStartedAt: solved ? null : (state.sys4TimerStartedAt ?? now),
        },
        action.by
      );
    }

    case 'OXY_RESET': {
      if (state.sys4Solved) return state;
      return withActivity(
        {
          ...state,
          chambers: [...INITIAL_CHAMBERS] as [number, number, number, number],
          sys4TimerStartedAt: null,
        },
        action.by
      );
    }

    // -------------------- SYSTEM 5: SPLIT 6-BIT BINARY HANDSHAKE --------------------
    case 'TOGGLE_BINARY_BIT': {
      if (state.sys5Solved) return state;
      if (action.by === 'p1' && action.index > 2) return state;
      if (action.by === 'p2' && action.index < 3) return state;

      const next = [...state.binaryBits] as OrbitalState['binaryBits'];
      next[action.index] = !next[action.index];
      return withActivity({ ...state, binaryBits: next, sys5ErrorAt: null }, action.by);
    }

    case 'SUBMIT_BINARY': {
      if (state.sys5Solved) return state;
      const val = getBinaryValue(state.binaryBits);
      if (val === TARGET_BINARY_VALUE) {
        return withActivity({ ...state, sys5Solved: true, sys5ErrorAt: null }, action.by);
      }
      return withActivity({ ...state, sys5ErrorAt: now }, action.by);
    }

    // -------------------- SYSTEM 6: OVERRIDE KEYS & DUAL LAUNCH --------------------
    case 'PRESS_OVERRIDE_CHAR': {
      if (!allFiveOrbitalSolved(state)) return state;
      const ch = action.char.toUpperCase().slice(0, 1);
      if (!/^[A-Z]$/.test(ch)) return state;

      if (action.role === 'p1') {
        if (state.p1OverrideSolved || state.p1OverrideInput.length >= 3) return state;
        return withActivity(
          { ...state, p1OverrideInput: state.p1OverrideInput + ch, p1OverrideErrorAt: null },
          'p1'
        );
      }
      if (state.p2OverrideSolved || state.p2OverrideInput.length >= 3) return state;
      return withActivity(
        { ...state, p2OverrideInput: state.p2OverrideInput + ch, p2OverrideErrorAt: null },
        'p2'
      );
    }

    case 'BACKSPACE_OVERRIDE': {
      if (action.role === 'p1') {
        if (state.p1OverrideSolved || state.p1OverrideInput.length === 0) return state;
        return withActivity(
          { ...state, p1OverrideInput: state.p1OverrideInput.slice(0, -1), p1OverrideErrorAt: null },
          'p1'
        );
      }
      if (state.p2OverrideSolved || state.p2OverrideInput.length === 0) return state;
      return withActivity(
        { ...state, p2OverrideInput: state.p2OverrideInput.slice(0, -1), p2OverrideErrorAt: null },
        'p2'
      );
    }

    case 'CLEAR_OVERRIDE': {
      if (action.role === 'p1') {
        if (state.p1OverrideSolved) return state;
        return withActivity({ ...state, p1OverrideInput: '', p1OverrideErrorAt: null }, 'p1');
      }
      if (state.p2OverrideSolved) return state;
      return withActivity({ ...state, p2OverrideInput: '', p2OverrideErrorAt: null }, 'p2');
    }

    case 'SUBMIT_OVERRIDE': {
      if (!allFiveOrbitalSolved(state)) return state;
      if (action.role === 'p1') {
        if (state.p1OverrideSolved) return state;
        if (state.p1OverrideInput === P1_OVERRIDE_TARGET) {
          return withActivity({ ...state, p1OverrideSolved: true, p1OverrideErrorAt: null }, 'p1');
        }
        return withActivity({ ...state, p1OverrideInput: '', p1OverrideErrorAt: now }, 'p1');
      }
      if (state.p2OverrideSolved) return state;
      if (state.p2OverrideInput === P2_OVERRIDE_TARGET) {
        return withActivity({ ...state, p2OverrideSolved: true, p2OverrideErrorAt: null }, 'p2');
      }
      return withActivity({ ...state, p2OverrideInput: '', p2OverrideErrorAt: now }, 'p2');
    }

    case 'PRESS_ORBITAL_FINALE': {
      if (!isOrbitalFinaleUnlocked(state) || state.phase === 'escaped') return state;
      const windowMs = action.isSolo ? ORBITAL_SYNC_SOLO_MS : ORBITAL_SYNC_ONLINE_MS;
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

    // -------------------- TIMED CHALLENGE RESETS --------------------
    case 'TIMEOUT_ORBITAL_SYS': {
      if (action.sys === 1) {
        if (state.sys1Solved || state.sys1TimerStartedAt === null) return state;
        return {
          ...state,
          oscAmp: 2,
          oscShape: 'square',
          oscFreq: 1,
          oscPhase: 0,
          sys1TimerStartedAt: null,
          sys1TimedOutAt: now,
          sys1ErrorAt: now,
        };
      }
      if (action.sys === 2) {
        if (state.sys2Solved || state.sys2TimerStartedAt === null) return state;
        return {
          ...state,
          shuttlePos: { x: DOCK_START.x, y: DOCK_START.y },
          sys2TimerStartedAt: null,
          sys2TimedOutAt: now,
          dockCollisionAt: now,
          lastCollisionKind: null,
        };
      }
      if (action.sys === 4) {
        if (state.sys4Solved || state.sys4TimerStartedAt === null) return state;
        return {
          ...state,
          chambers: [...INITIAL_CHAMBERS] as [number, number, number, number],
          sys4TimerStartedAt: null,
          sys4TimedOutAt: now,
        };
      }
      return state;
    }

    // -------------------- HINTS (IDEMPOTENT) --------------------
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

// ============================================================================
// BILINGUAL HINTS & TOPIC LABELS (DE & EN)
// ============================================================================

export const ORBITAL_TOPICS_DE: string[] = [
  '1. Oszilloskop',
  '2. Andocken',
  '3. Energie-Bus',
  '4. Sauerstoff',
  '5. Binär',
  '6. Kapsel-Start',
];

export const ORBITAL_TOPICS_EN: string[] = [
  '1. Oscilloscope',
  '2. Docking',
  '3. Power Bus',
  '4. Oxygen',
  '5. Binary',
  '6. Pod Launch',
];

export const ORBITAL_HINTS_DE: Record<number, HintSet> = {
  1: {
    title: 'System 1: Frequenz-Oszilloskop (Beide Wand 1)',
    tiers: [
      'Beide Spieler formen dieselbe cyanfarbene Welle live über der grünen gestrichelten Zielwelle: Brücke (S1) regelt Amplitude & Wellenform, Solardeck (S2) regelt Frequenz & Phasenverschiebung.',
      'Die grüne Zielwelle ist eine glatte Sinuswelle mit 3 vollen Schwingungen, Höhe 4 und invertiertem Start (180° Phase = Stufe 2).',
      'Lösung: S1 setzt Wellenform = SINUS und Amplitude = 4 · S2 setzt Frequenz = 3 und Phase = 180° (2) · Danach SIGNAL SPERREN drücken.',
    ],
  },
  2: {
    title: 'System 2: 2-Achsen-Andockmanöver 6×6 (Beide Wand 1)',
    tiers: [
      'Das Shuttle startet auf A6 und muss zur Schleuse F1. S1 kann NUR horizontal (West/Ost) steuern und sieht nur rote Laserminen; S2 kann NUR vertikal (Nord/Süd) steuern und sieht nur gelbe Meteoroiden!',
      'Kündigt jeden einzelnen Schritt an, bevor ihr zündet! Von A6 geht es zuerst nach oben (A5), dann zweimal nach Osten (C5), eins nach Norden (C4), eins nach Westen (B4) und zweimal nach Norden (B2).',
      'Sicherer Pfad von A6 → F1: N (A5) → O,O (C5) → N (C4) → W (B4) → N,N (B2) → O,O (D2) → S (D3) → O,O (F3) → N,N (F1).',
    ],
  },
  3: {
    title: 'System 3: Geteilter Energie-Bus (Beide Wand 2)',
    tiers: [
      'Der Reaktor speist Deck A (S1) links in der mittleren Reihe ein. Dreht die Leitungen so, dass oben (Port 0) und unten (Port 2) Strom durch das Schott zu Deck B (S2) fließt.',
      'Auf Deck A teilt das T-Stück in der Mitte den Strom nach oben und unten in die beiden Ecken und durch gerade Rohre zu Port 0 & Port 2. Auf Deck B läuft Port 0 geradeaus zur Lebenserhaltung, während Port 2 eine S-Kurve durch die Mitte zur Funkanlage nimmt.',
      'Lösung: S1 stellt das T-Stück auf ┤ (W+N+S), oben ┌ ─ (zu Port 0) und unten └ ─ (zu Port 2). S2 stellt oben ─ ─ (Lebenserhaltung) und unten/Mitte ┘ → ┌ → ┐ → └ (Funkanlage).',
    ],
  },
  4: {
    title: 'System 4: Sauerstoff-Schleusen (Beide Wand 3)',
    tiers: [
      'Alle 4 Kammern müssen gleichzeitig exakt 50 kPa erreichen (Start: 80 / 20 / 20 / 0 = 120 kPa gesamt, Ziel: 200 kPa gesamt — ihr müsst also insgesamt +80 kPa nachpumpen!).',
      'Wenn S1 zuerst C1↔C2 ausgleicht, landen beide direkt auf 50 kPa (50 / 50 / 20 / 0). Jetzt fehlen in C3 & C4 noch genau +80 kPa.',
      'Lösung: 1) S1 drückt „Ausgleich C1↔C2“ (→ 50/50/20/0). 2) S2 drückt 4× „Pumpe C4 +20“ (→ 50/50/20/80). 3) S1 drückt „Ausgleich C3↔C4“ (→ 50/50/50/50).',
    ],
  },
  5: {
    title: 'System 5: Binär-Handshake 6-Bit (Beide Wand 2)',
    tiers: [
      'Jeder Spieler sieht die Ziel-Summe für die 3 Bits des Partners! S1 schaltet die oberen 3 Bits (32, 16, 8), S2 die unteren 3 Bits (4, 2, 1).',
      'Die oberen 3 Bits müssen zusammen 40 ergeben (32 + 8), die unteren 3 Bits müssen zusammen 5 ergeben (4 + 1) — Gesamtwert 45.',
      'Lösung: S1 = 1-0-1 (32=EIN, 16=AUS, 8=EIN) · S2 = 1-0-1 (4=EIN, 2=AUS, 1=EIN) → Summe 45 → BESTÄTIGEN drücken.',
    ],
  },
  6: {
    title: 'System 6: Spektral-Override & Rettungskapsel (Beide Wand 2)',
    tiers: [
      'Sobald Systeme 1–5 grün sind, entsperren sich die beiden 3-Buchstaben-Startcodes. Jeder sieht den verschlüsselten Code des anderen (Caesar −3: 3 Buchstaben im Alphabet zurück).',
      'S2 liest R-U-E ab → 3 Buchstaben zurück ergibt O-R-B für S1. S1 liest L-R-Q ab → 3 Buchstaben zurück ergibt I-O-N für S2.',
      'Lösung: S1 gibt O R B ein, S2 gibt I O N ein. Danach drücken beide innerhalb von 2,5 Sekunden synchron „KAPSEL STARTEN“!',
    ],
  },
};

export const ORBITAL_HINTS_EN: Record<number, HintSet> = {
  1: {
    title: 'System 1: Frequency Oscilloscope (Both Wall 1)',
    tiers: [
      'Both players sculpt the same cyan live wave over the dashed green carrier wave: Bridge (P1) controls Amplitude & Wave Shape, while Solar Deck (P2) controls Frequency & Phase Shift.',
      'The green target wave is a smooth Sine wave with 3 full cycles across the display, Amplitude 4, and inverted phase (180° = step 2).',
      'Solution: P1 sets Shape = SINE and Amplitude = 4 · P2 sets Frequency = 3 and Phase = 180° (step 2) · Then press LOCK SIGNAL.',
    ],
  },
  2: {
    title: 'System 2: Split-Axis 6×6 Orbital Docking (Both Wall 1)',
    tiers: [
      'The shuttle starts at A6 and must dock at F1. P1 ONLY has Horizontal thrusters (West/East) and ONLY sees Red Laser Mines; P2 ONLY has Vertical thrusters (North/South) and ONLY sees Amber Meteoroids!',
      'Call out every move before firing thrusters! From A6 move North to A5, East twice to C5, North to C4, West to B4, and North twice to B2.',
      'Safe route A6 → F1: N (A5) → E,E (C5) → N (C4) → W (B4) → N,N (B2) → E,E (D2) → S (D3) → E,E (F3) → N,N (F1).',
    ],
  },
  3: {
    title: 'System 3: Cross-Bulkhead Power Bus (Both Wall 2)',
    tiers: [
      'Reactor power enters Deck A (P1) on the middle-left tile. Rotate conduits so BOTH top (Port 0) and bottom (Port 2) bulkhead ports carry live power over to Deck B (P2).',
      'On Deck A, split power up and down with the T-junction into the top/bottom corners and straight out to Port 0 & Port 2. On Deck B, route Port 0 straight to Life Support, and snake Port 2 up through the center to Comms.',
      'Solution: P1 sets T-junction to ┤ (W+N+S), top row ┌ ─ (Port 0), bottom row └ ─ (Port 2). P2 sets top row ─ ─ (Life Support) and bottom/mid loop ┘ → ┌ → ┐ → └ (Comms).',
    ],
  },
  4: {
    title: 'System 4: 4-Chamber Oxygen Cascade (Both Wall 3)',
    tiers: [
      'All 4 chambers must hit exactly 50 kPa simultaneously (start: 80 / 20 / 20 / 0 = 120 kPa total, target: 200 kPa total — you need +80 kPa of pumping!).',
      'If P1 equalizes C1↔C2 first, both instantly settle at 50 kPa (50 / 50 / 20 / 0). Now C3 and C4 just need +80 kPa total.',
      'Solution: 1) P1 clicks Equalize C1↔C2 (→ 50/50/20/0). 2) P2 clicks Pump C4 +20 four times (→ 50/50/20/80). 3) P1 clicks Equalize C3↔C4 (→ 50/50/50/50).',
    ],
  },
  5: {
    title: 'System 5: Split 6-Bit Binary Handshake (Both Wall 2)',
    tiers: [
      'Each player sees the target sum for their partner’s 3 bits! P1 toggles the High 3 bits (32, 16, 8) and P2 toggles the Low 3 bits (4, 2, 1).',
      'High 3 bits must sum to 40 (32 + 8), and Low 3 bits must sum to 5 (4 + 1) — combined decimal total 45.',
      'Solution: P1 = 1-0-1 (32=ON, 16=OFF, 8=ON) · P2 = 1-0-1 (4=ON, 2=OFF, 1=ON) → Total 45 → Click CONFIRM.',
    ],
  },
  6: {
    title: 'System 6: Spectral Override & Escape Pod Launch (Both Wall 2)',
    tiers: [
      'Once Systems 1–5 are green, both 3-letter launch keypads unlock. Each player sees their partner’s ciphertext encoded with Caesar −3 (shift 3 letters backward in the alphabet).',
      'P2 sees R-U-E → shifting −3 gives O-R-B for P1. P1 sees L-R-Q → shifting −3 gives I-O-N for P2.',
      'Solution: P1 enters O R B, P2 enters I O N. Then both press LAUNCH POD within 2.5 seconds simultaneously!',
    ],
  },
};
