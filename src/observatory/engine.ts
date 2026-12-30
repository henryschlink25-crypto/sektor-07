import { HintSet } from '../game/types';
import {
  LaserPoint,
  LaserTraceResult,
  MirrorSlash,
  ObservatoryAction,
  ObservatoryState,
  PlayerRole,
  PrismChamberState,
} from './types';

// =============================================================================
// SYSTEM 1: LIVE SHARED 5x5 LASER & MIRROR LABYRINTH
// Verified unique collision-free 6-mirror path:
//   (0,0) E -> (1,0)[S1:P1] -> (2,0)[M1:P1 '\'] -> S -> (2,1)[S2:P2]
//   -> (2,2)[M2:P2 '/'] -> W -> (1,2) -> (0,2)[M3:P1 '/'] -> S
//   -> (0,3)[S3:P1] -> (0,4)[M4:P2 '\'] -> E -> (1,4)[S4:P2] -> (2,4)
//   -> (3,4)[M5:P1 '/'] -> N -> (3,3) -> (3,2) -> (3,1)[M6:P2 '/'] -> E
//   -> (4,1)[GOAL]
// =============================================================================

export interface LaserMirrorDef {
  index: 0 | 1 | 2 | 3 | 4 | 5;
  id: string;
  x: number;
  y: number;
  owner: PlayerRole;
  target: MirrorSlash;
  initial: MirrorSlash;
}

export interface LaserSensorDef {
  index: number;
  id: string;
  x: number;
  y: number;
  visibleTo: PlayerRole;
}

export const LASER_START = { x: 0, y: 0, dx: 1, dy: 0 } as const;
export const LASER_GOAL = { x: 4, y: 1 } as const;

export const LASER_MIRRORS: readonly LaserMirrorDef[] = [
  { index: 0, id: 'M1', x: 2, y: 0, owner: 'p1', target: '\\', initial: 'off' },
  { index: 1, id: 'M2', x: 2, y: 2, owner: 'p2', target: '/', initial: '\\' },
  { index: 2, id: 'M3', x: 0, y: 2, owner: 'p1', target: '/', initial: '\\' },
  { index: 3, id: 'M4', x: 0, y: 4, owner: 'p2', target: '\\', initial: '/' },
  { index: 4, id: 'M5', x: 3, y: 4, owner: 'p1', target: '/', initial: '\\' },
  { index: 5, id: 'M6', x: 3, y: 1, owner: 'p2', target: '/', initial: 'off' },
];

export function nextMirrorSlash(current: MirrorSlash): MirrorSlash {
  if (current === '/') return '\\';
  if (current === '\\') return 'off';
  return '/';
}

function getInitialMirrors(): ObservatoryState['mirrors'] {
  return [
    LASER_MIRRORS[0].initial,
    LASER_MIRRORS[1].initial,
    LASER_MIRRORS[2].initial,
    LASER_MIRRORS[3].initial,
    LASER_MIRRORS[4].initial,
    LASER_MIRRORS[5].initial,
  ];
}

function getInitialPrisms(): ObservatoryState['prisms'] {
  return [
    { r: false, g: false, b: false, high: false },
    { r: true, g: false, b: false, high: false },
    { r: false, g: false, b: true, high: true },
  ];
}

export const LASER_SENSORS: readonly LaserSensorDef[] = [
  { index: 0, id: 'S1', x: 1, y: 0, visibleTo: 'p1' },
  { index: 1, id: 'S2', x: 2, y: 1, visibleTo: 'p2' },
  { index: 2, id: 'S3', x: 0, y: 3, visibleTo: 'p1' },
  { index: 3, id: 'S4', x: 1, y: 4, visibleTo: 'p2' },
];

export function traceLaser(
  mirrors: readonly [MirrorSlash, MirrorSlash, MirrorSlash, MirrorSlash, MirrorSlash, MirrorSlash]
): LaserTraceResult {
  const mirrorMap = new Map<string, MirrorSlash>();
  LASER_MIRRORS.forEach((m, idx) => {
    mirrorMap.set(`${m.x},${m.y}`, mirrors[idx]);
  });

  const sensorMap = new Map<string, number>();
  LASER_SENSORS.forEach((s) => {
    sensorMap.set(`${s.x},${s.y}`, s.index);
  });

  // Start outside left edge of (0,0) heading East
  const points: LaserPoint[] = [{ x: -0.48, y: 0 }];
  const hitSensorSet = new Set<number>();
  const visited = new Set<string>();

  let x: number = LASER_START.x;
  let y: number = LASER_START.y;
  let dx: number = LASER_START.dx;
  let dy: number = LASER_START.dy;
  let goalHit = false;

  for (let step = 0; step < 64; step++) {
    const stateKey = `${x},${y},${dx},${dy}`;
    if (visited.has(stateKey)) break;
    visited.add(stateKey);

    points.push({ x, y });

    const sensorIdx = sensorMap.get(`${x},${y}`);
    if (sensorIdx !== undefined) {
      hitSensorSet.add(sensorIdx);
    }

    if (x === LASER_GOAL.x && y === LASER_GOAL.y) {
      goalHit = true;
      break;
    }

    const slash = mirrorMap.get(`${x},${y}`);
    if (slash === 'off') {
      // Neutral blocker stops the laser beam at this mirror
      break;
    } else if (slash === '\\') {
      // (1,0)->(0,1), (0,1)->(1,0), (-1,0)->(0,-1), (0,-1)->(-1,0)
      const ndx = dy;
      const ndy = dx;
      dx = ndx;
      dy = ndy;
    } else if (slash === '/') {
      // (1,0)->(0,-1), (0,1)->(-1,0), (-1,0)->(0,1), (0,-1)->(1,0)
      const ndx = -dy;
      const ndy = -dx;
      dx = ndx;
      dy = ndy;
    }

    const nx = x + dx;
    const ny = y + dy;
    if (nx < 0 || nx > 4 || ny < 0 || ny > 4) {
      // Add exit stub at border of chamber
      points.push({ x: x + dx * 0.48, y: y + dy * 0.48 });
      break;
    }
    x = nx;
    y = ny;
  }

  const hitSensors = Array.from(hitSensorSet).sort((a, b) => a - b);
  const solved = goalHit && hitSensors.length === LASER_SENSORS.length;
  return { points, hitSensors, goalHit, solved };
}

// =============================================================================
// SYSTEM 2: LIVE RGB SPECTRAL PRISM MIXER
// =============================================================================

export interface PrismTargetDef {
  id: number;
  nameDe: string;
  nameEn: string;
  r: boolean;
  g: boolean;
  b: boolean;
  high: boolean;
  hex: string;
}

export const PRISM_TARGETS: readonly PrismTargetDef[] = [
  { id: 1, nameDe: 'MAGENTA', nameEn: 'MAGENTA', r: true, g: false, b: true, high: true, hex: '#e879f9' },
  { id: 2, nameDe: 'CYAN', nameEn: 'CYAN', r: false, g: true, b: true, high: true, hex: '#22d3ee' },
  { id: 3, nameDe: 'GOLDGELB', nameEn: 'GOLD / YELLOW', r: true, g: true, b: false, high: false, hex: '#facc15' },
];

export function getPrismColorInfo(ch: PrismChamberState): {
  hex: string;
  glow: string;
  labelDe: string;
  labelEn: string;
} {
  const key = `${ch.r ? 1 : 0}${ch.g ? 1 : 0}${ch.b ? 1 : 0}`;
  switch (key) {
    case '100':
      return { hex: '#ef4444', glow: 'rgba(239,68,68,0.65)', labelDe: 'ROT', labelEn: 'RED' };
    case '010':
      return { hex: '#22c55e', glow: 'rgba(34,197,94,0.65)', labelDe: 'GRÜN', labelEn: 'GREEN' };
    case '001':
      return { hex: '#3b82f6', glow: 'rgba(59,130,246,0.65)', labelDe: 'BLAU', labelEn: 'BLUE' };
    case '101':
      return { hex: '#e879f9', glow: 'rgba(232,121,249,0.75)', labelDe: 'MAGENTA', labelEn: 'MAGENTA' };
    case '011':
      return { hex: '#22d3ee', glow: 'rgba(34,211,238,0.75)', labelDe: 'CYAN', labelEn: 'CYAN' };
    case '110':
      return { hex: '#facc15', glow: 'rgba(250,204,21,0.75)', labelDe: 'GOLDGELB', labelEn: 'YELLOW' };
    case '111':
      return { hex: '#f8fafc', glow: 'rgba(248,250,252,0.8)', labelDe: 'WEISS', labelEn: 'WHITE' };
    default:
      return { hex: '#1e293b', glow: 'rgba(15,23,42,0.35)', labelDe: 'DUNKEL', labelEn: 'DARK' };
  }
}

export function isPrismSolved(prisms: readonly [PrismChamberState, PrismChamberState, PrismChamberState]): boolean {
  return PRISM_TARGETS.every(
    (t, idx) =>
      prisms[idx].r === t.r &&
      prisms[idx].g === t.g &&
      prisms[idx].b === t.b &&
      prisms[idx].high === t.high
  );
}

// =============================================================================
// SYSTEM 3: INTERACTIVE SHARED CONSTELLATION CANVAS (520x260)
// 8 stars S1..S8, 10 clickable dotted paths (5 P1 Amber, 5 P2 Cyan).
// Target constellation DRACO: S1-S2-S3-S4-S5-S6-S7 (6 edges: 3 Amber + 3 Cyan)
// =============================================================================

export interface StarNodeDef {
  id: string; // 'S1'..'S8'
  index: number; // 0..7
  name: string;
  x: number;
  y: number;
  namedOn: PlayerRole; // Odd stars named on P1, even stars named on P2
}

export interface ConstellationEdgeDef {
  index: number;
  from: number; // star index 0..7
  to: number; // star index 0..7
  owner: PlayerRole;
  required: boolean;
}

export const CONSTELLATION_STARS: readonly StarNodeDef[] = [
  { id: 'S1', index: 0, name: 'ALCOR', x: 66, y: 178, namedOn: 'p1' },
  { id: 'S2', index: 1, name: 'VEGA', x: 138, y: 98, namedOn: 'p2' },
  { id: 'S3', index: 2, name: 'ALTAIR', x: 214, y: 58, namedOn: 'p1' },
  { id: 'S4', index: 3, name: 'DENEB', x: 262, y: 150, namedOn: 'p2' },
  { id: 'S5', index: 4, name: 'POLARIS', x: 340, y: 92, namedOn: 'p1' },
  { id: 'S6', index: 5, name: 'RIGEL', x: 406, y: 178, namedOn: 'p2' },
  { id: 'S7', index: 6, name: 'SIRIUS', x: 466, y: 88, namedOn: 'p1' },
  { id: 'S8', index: 7, name: 'CAPELLA', x: 170, y: 218, namedOn: 'p2' },
];

export const CONSTELLATION_EDGES: readonly ConstellationEdgeDef[] = [
  // 5 P1 Amber edges
  { index: 0, from: 0, to: 1, owner: 'p1', required: true }, // S1-S2 (ALCOR-VEGA)
  { index: 1, from: 1, to: 3, owner: 'p1', required: false }, // S2-S4 decoy
  { index: 2, from: 2, to: 3, owner: 'p1', required: true }, // S3-S4 (ALTAIR-DENEB)
  { index: 3, from: 4, to: 5, owner: 'p1', required: true }, // S5-S6 (POLARIS-RIGEL)
  { index: 4, from: 0, to: 7, owner: 'p1', required: false }, // S1-S8 decoy
  // 5 P2 Cyan edges
  { index: 5, from: 1, to: 2, owner: 'p2', required: true }, // S2-S3 (VEGA-ALTAIR)
  { index: 6, from: 3, to: 4, owner: 'p2', required: true }, // S4-S5 (DENEB-POLARIS)
  { index: 7, from: 5, to: 6, owner: 'p2', required: true }, // S6-S7 (RIGEL-SIRIUS)
  { index: 8, from: 3, to: 7, owner: 'p2', required: false }, // S4-S8 decoy
  { index: 9, from: 2, to: 4, owner: 'p2', required: false }, // S3-S5 decoy
];

export function isConstellationSolved(edges: readonly boolean[]): boolean {
  return CONSTELLATION_EDGES.every((e, idx) => Boolean(edges[idx]) === e.required);
}

// =============================================================================
// SYSTEM 4: COUPLED 4-PLANET ORRERY
// Angles: 0 -> 0°, 1 -> 90°, 2 -> 180°, 3 -> 270°
// Target: Mercury=90°(1), Venus=180°(2), Mars=270°(3), Jupiter=0°(0)
// Start:  [0, 0, 0, 2]
// =============================================================================

export interface OrreryPlanetDef {
  index: 0 | 1 | 2 | 3;
  nameDe: string;
  nameEn: string;
  color: string;
  orbitR: number;
  planetR: number;
  targetStep: number; // 0..3
  controlledBy: PlayerRole;
  targetVisibleTo: PlayerRole;
}

export const ORRERY_PLANETS: readonly OrreryPlanetDef[] = [
  { index: 0, nameDe: 'Merkur', nameEn: 'Mercury', color: '#fbbf24', orbitR: 46, planetR: 7, targetStep: 1, controlledBy: 'p1', targetVisibleTo: 'p2' },
  { index: 1, nameDe: 'Venus', nameEn: 'Venus', color: '#fb923c', orbitR: 74, planetR: 9, targetStep: 2, controlledBy: 'p1', targetVisibleTo: 'p2' },
  { index: 2, nameDe: 'Mars', nameEn: 'Mars', color: '#f87171', orbitR: 102, planetR: 8.5, targetStep: 3, controlledBy: 'p2', targetVisibleTo: 'p1' },
  { index: 3, nameDe: 'Jupiter', nameEn: 'Jupiter', color: '#38bdf8', orbitR: 130, planetR: 12, targetStep: 0, controlledBy: 'p2', targetVisibleTo: 'p1' },
];

export const ORRERY_TARGETS: readonly [number, number, number, number] = [1, 2, 3, 0];

export function isOrrerySolved(orrery: readonly [number, number, number, number]): boolean {
  return (
    orrery[0] === ORRERY_TARGETS[0] &&
    orrery[1] === ORRERY_TARGETS[1] &&
    orrery[2] === ORRERY_TARGETS[2] &&
    orrery[3] === ORRERY_TARGETS[3]
  );
}

// =============================================================================
// SYSTEM 5: FOUCAULT PENDULUM ECHO & ATBASH MIRROR
// Pulses: [3, 1, 4, 2] -> Catalog Safe 6285 -> Engraved "PLNVG" -> Atbash "KOMET"
// =============================================================================

export const PENDULUM_PULSES: readonly { numeral: string; count: number }[] = [
  { numeral: 'I', count: 3 },
  { numeral: 'II', count: 1 },
  { numeral: 'III', count: 4 },
  { numeral: 'IV', count: 2 },
];

export const CATALOG_ENTRIES: readonly {
  pulses: number;
  codeDigit: string;
  objectDe: string;
  objectEn: string;
  sector: string;
}[] = [
  { pulses: 1, codeDigit: '2', objectDe: 'Lyra-Nebel M-2', objectEn: 'Lyra Nebula M-2', sector: 'α-19' },
  { pulses: 2, codeDigit: '5', objectDe: 'Cygnus-Pulsar X-5', objectEn: 'Cygnus Pulsar X-5', sector: 'β-44' },
  { pulses: 3, codeDigit: '6', objectDe: 'Cassiopeia-Nova C-6', objectEn: 'Cassiopeia Nova C-6', sector: 'γ-07' },
  { pulses: 4, codeDigit: '8', objectDe: 'Perseus-Quasar Q-8', objectEn: 'Perseus Quasar Q-8', sector: 'δ-81' },
];

export const TARGET_CATALOG_CODE = '6285';
export const ENGRAVED_MIRROR_CIPHER = 'PLNVG';
export const TARGET_MIRROR_WORD = 'KOMET';

export const ATBASH_PAIRS: readonly [string, string][] = [
  ['A', 'Z'], ['B', 'Y'], ['C', 'X'], ['D', 'W'], ['E', 'V'], ['F', 'U'],
  ['G', 'T'], ['H', 'S'], ['I', 'R'], ['J', 'Q'], ['K', 'P'], ['L', 'O'], ['M', 'N'],
];

// =============================================================================
// SYSTEM 6: DUAL DOME ALIGNMENT & SYNC RELEASE
// =============================================================================

export const TARGET_AZIMUTH = 135; // 0..315 step 45
export const TARGET_ELEVATION = 45; // 0..90 step 15
export const OBS_SYNC_ONLINE_MS = 2500;
export const OBS_SYNC_SOLO_MS = 8000;

export function allFiveObsSolved(s: ObservatoryState): boolean {
  return (
    s.sys1LaserSolved &&
    s.sys2PrismSolved &&
    s.sys3ConstellationSolved &&
    s.sys4OrrerySolved &&
    s.sys5MirrorSolved
  );
}

export function isDomeAligned(s: ObservatoryState): boolean {
  return allFiveObsSolved(s) && s.domeAzimuth === TARGET_AZIMUTH && s.domeElevation === TARGET_ELEVATION;
}

export function countObservatorySolved(s: ObservatoryState): number {
  return [
    s.sys1LaserSolved,
    s.sys2PrismSolved,
    s.sys3ConstellationSolved,
    s.sys4OrrerySolved,
    s.sys5MirrorSolved,
    isDomeAligned(s),
  ].filter(Boolean).length;
}

// =============================================================================
// INITIAL STATE & REDUCER
// =============================================================================

export function createObservatoryInitialState(): ObservatoryState {
  return {
    scenario: 'sternwarte',
    phase: 1,

    mirrors: getInitialMirrors(),
    sys1LaserSolved: false,
    sys1TimerStartedAt: null,
    sys1TimedOutAt: null,

    prisms: getInitialPrisms(),
    sys2PrismSolved: false,
    sys2TimerStartedAt: null,
    sys2TimedOutAt: null,

    constellationEdges: new Array(CONSTELLATION_EDGES.length).fill(false),
    sys3ConstellationSolved: false,

    orrery: [0, 0, 0, 2],
    sys4OrrerySolved: false,
    sys4TimerStartedAt: null,
    sys4TimedOutAt: null,

    catalogSafeInput: '',
    sys5SafeSolved: false,
    catalogSafeErrorAt: null,
    mirrorWordInput: '',
    sys5MirrorSolved: false,
    mirrorWordErrorAt: null,

    domeAzimuth: 0,
    domeElevation: 0,
    finalPressedAt: { p1: null, p2: null },

    startedAt: Date.now(),
    escapedAt: null,
    hintsUsed: 0,
    unlockedHintTier: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
    lastPartnerActionAt: null,
    lastPartnerRole: null,
  };
}

export function applyObservatoryAction(
  state: ObservatoryState,
  action: ObservatoryAction
): ObservatoryState {
  const now = Date.now();

  if (action.type === 'SYNC_FULL_STATE') return action.state;
  if (action.type === 'RESET_GAME') return createObservatoryInitialState();

  const withActivity = (next: ObservatoryState, by: PlayerRole): ObservatoryState => {
    const solved = countObservatorySolved(next);
    const derivedPhase: ObservatoryState['phase'] =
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
    case 'TOGGLE_MIRROR': {
      if (state.sys1LaserSolved) return state;
      const def = LASER_MIRRORS[action.index];
      if (!def || def.owner !== action.by) return state;
      const nextMirrors = [...state.mirrors] as ObservatoryState['mirrors'];
      nextMirrors[action.index] = nextMirrorSlash(nextMirrors[action.index]);
      const trace = traceLaser(nextMirrors);
      return withActivity(
        {
          ...state,
          mirrors: nextMirrors,
          sys1LaserSolved: trace.solved,
          sys1TimerStartedAt: trace.solved ? null : state.sys1TimerStartedAt ?? now,
        },
        action.by
      );
    }

    case 'TOGGLE_PRISM_CHANNEL': {
      if (state.sys2PrismSolved) return state;
      // Enforce strict 50/50 co-op ownership: P1 controls R & B, P2 controls G & Intensity
      if (action.by === 'p1' && (action.channel === 'g' || action.channel === 'high')) return state;
      if (action.by === 'p2' && (action.channel === 'r' || action.channel === 'b')) return state;
      const nextPrisms = state.prisms.map((ch, idx) =>
        idx === action.chamber ? { ...ch, [action.channel]: !ch[action.channel] } : ch
      ) as ObservatoryState['prisms'];
      const solved = isPrismSolved(nextPrisms);
      return withActivity(
        {
          ...state,
          prisms: nextPrisms,
          sys2PrismSolved: solved,
          sys2TimerStartedAt: solved ? null : state.sys2TimerStartedAt ?? now,
        },
        action.by
      );
    }

    case 'TOGGLE_CONSTELLATION_EDGE': {
      if (state.sys3ConstellationSolved) return state;
      const edgeDef = CONSTELLATION_EDGES[action.index];
      if (!edgeDef || edgeDef.owner !== action.by) return state;
      const nextEdges = [...state.constellationEdges];
      nextEdges[action.index] = !nextEdges[action.index];
      return withActivity(
        {
          ...state,
          constellationEdges: nextEdges,
          sys3ConstellationSolved: isConstellationSolved(nextEdges),
        },
        action.by
      );
    }

    case 'PULL_ORRERY_LEVER': {
      if (state.sys4OrrerySolved) return state;
      if (action.by === 'p1' && (action.lever === 'C' || action.lever === 'D')) return state;
      if (action.by === 'p2' && (action.lever === 'A' || action.lever === 'B')) return state;
      const nextOrrery = [...state.orrery] as [number, number, number, number];
      if (action.lever === 'A') {
        nextOrrery[0] = (nextOrrery[0] + 1) % 4;
        nextOrrery[1] = (nextOrrery[1] + 1) % 4;
      } else if (action.lever === 'B') {
        nextOrrery[1] = (nextOrrery[1] + 1) % 4;
      } else if (action.lever === 'C') {
        nextOrrery[2] = (nextOrrery[2] + 1) % 4;
        nextOrrery[3] = (nextOrrery[3] + 1) % 4;
      } else if (action.lever === 'D') {
        nextOrrery[3] = (nextOrrery[3] + 1) % 4;
      }
      const solved = isOrrerySolved(nextOrrery);
      return withActivity(
        {
          ...state,
          orrery: nextOrrery,
          sys4OrrerySolved: solved,
          sys4TimerStartedAt: solved ? null : state.sys4TimerStartedAt ?? now,
        },
        action.by
      );
    }

    case 'TIMEOUT_OBS_SYS': {
      if (action.sys === 1) {
        if (state.sys1LaserSolved || state.sys1TimerStartedAt === null) return state;
        return {
          ...state,
          mirrors: getInitialMirrors(),
          sys1TimerStartedAt: null,
          sys1TimedOutAt: now,
        };
      }
      if (action.sys === 2) {
        if (state.sys2PrismSolved || state.sys2TimerStartedAt === null) return state;
        return {
          ...state,
          prisms: getInitialPrisms(),
          sys2TimerStartedAt: null,
          sys2TimedOutAt: now,
        };
      }
      if (action.sys === 4) {
        if (state.sys4OrrerySolved || state.sys4TimerStartedAt === null) return state;
        return {
          ...state,
          orrery: [0, 0, 0, 2],
          sys4TimerStartedAt: null,
          sys4TimedOutAt: now,
        };
      }
      return state;
    }

    case 'PRESS_CATALOG_DIGIT': {
      if (state.sys5SafeSolved || state.catalogSafeInput.length >= 4) return state;
      return withActivity(
        { ...state, catalogSafeInput: state.catalogSafeInput + action.digit, catalogSafeErrorAt: null },
        action.by
      );
    }

    case 'BACKSPACE_CATALOG': {
      if (state.sys5SafeSolved || state.catalogSafeInput.length === 0) return state;
      return withActivity(
        { ...state, catalogSafeInput: state.catalogSafeInput.slice(0, -1), catalogSafeErrorAt: null },
        action.by
      );
    }

    case 'CLEAR_CATALOG': {
      if (state.sys5SafeSolved) return state;
      return withActivity({ ...state, catalogSafeInput: '', catalogSafeErrorAt: null }, action.by);
    }

    case 'SUBMIT_CATALOG_SAFE': {
      if (state.sys5SafeSolved) return state;
      if (state.catalogSafeInput === TARGET_CATALOG_CODE) {
        return withActivity({ ...state, sys5SafeSolved: true, catalogSafeErrorAt: null }, action.by);
      }
      return withActivity({ ...state, catalogSafeInput: '', catalogSafeErrorAt: now }, action.by);
    }

    case 'PRESS_MIRROR_CHAR': {
      if (state.sys5MirrorSolved || state.mirrorWordInput.length >= 5) return state;
      return withActivity(
        { ...state, mirrorWordInput: state.mirrorWordInput + action.char, mirrorWordErrorAt: null },
        action.by
      );
    }

    case 'BACKSPACE_MIRROR': {
      if (state.sys5MirrorSolved || state.mirrorWordInput.length === 0) return state;
      return withActivity(
        { ...state, mirrorWordInput: state.mirrorWordInput.slice(0, -1), mirrorWordErrorAt: null },
        action.by
      );
    }

    case 'CLEAR_MIRROR': {
      if (state.sys5MirrorSolved) return state;
      return withActivity({ ...state, mirrorWordInput: '', mirrorWordErrorAt: null }, action.by);
    }

    case 'SUBMIT_MIRROR_WORD': {
      if (state.sys5MirrorSolved) return state;
      if (state.mirrorWordInput === TARGET_MIRROR_WORD) {
        return withActivity(
          { ...state, sys5MirrorSolved: true, sys5SafeSolved: true, mirrorWordErrorAt: null },
          action.by
        );
      }
      return withActivity({ ...state, mirrorWordInput: '', mirrorWordErrorAt: now }, action.by);
    }

    case 'STEP_DOME_AZIMUTH': {
      if (!allFiveObsSolved(state) || state.phase === 'escaped') return state;
      if (action.by !== 'p1') return state;
      const nextAz = (state.domeAzimuth + action.delta + 360) % 360;
      return withActivity({ ...state, domeAzimuth: nextAz }, action.by);
    }

    case 'STEP_DOME_ELEVATION': {
      if (!allFiveObsSolved(state) || state.phase === 'escaped') return state;
      if (action.by !== 'p2') return state;
      const nextEl = Math.max(0, Math.min(90, state.domeElevation + action.delta));
      return withActivity({ ...state, domeElevation: nextEl }, action.by);
    }

    case 'PRESS_OBS_FINALE': {
      if (!isDomeAligned(state) || state.phase === 'escaped') return state;
      const windowMs = action.isSolo ? OBS_SYNC_SOLO_MS : OBS_SYNC_ONLINE_MS;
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

// =============================================================================
// BILINGUAL PROGRESSIVE HINTS (DE & EN) — SYSTEMS 1..6
// =============================================================================

export const OBSERVATORY_TOPICS_DE = [
  '1. Laser-Labyrinth',
  '2. RGB-Prisma',
  '3. Sternbild-Netz',
  '4. Planeten-Orrery',
  '5. Pendel & Atbash',
  '6. Kuppel-Finale',
];

export const OBSERVATORY_TOPICS_EN = [
  '1. Laser Labyrinth',
  '2. RGB Prism',
  '3. Star Network',
  '4. Planet Orrery',
  '5. Pendulum & Atbash',
  '6. Dome Finale',
];

export const OBSERVATORY_HINTS_DE: Record<number, HintSet> = {
  1: {
    title: 'SYSTEM 1 · LICHTSTRAHL-SPIEGEL-LABYRINTH (WAND 1)',
    tiers: [
      'Der goldene Strahl tritt oben links bei (A1) nach Osten ein. Spieler 1 dreht nur die 3 Bernstein-Spiegel (M1, M3, M5), Spieler 2 nur die 3 Cyan-Spiegel (M2, M4, M6). Jeder Klick wechselt / → \\ → · (Blocker stoppt den Strahl).',
      'Folgt dem Strahl Schritt für Schritt: Alle 4 Sensoren (2 bei S1, 2 bei S2) müssen getroffen werden, bevor der Strahl den Haupt-Empfänger bei E2 erreicht.',
      'Lösung aller 6 Spiegel: M1 (C1) = \\, M2 (C3) = /, M3 (A3) = /, M4 (A5) = \\, M5 (D5) = /, M6 (D2) = /.',
    ],
  },
  2: {
    title: 'SYSTEM 2 · RGB-SPEKTRAL-PRISMA (WAND 2)',
    tiers: [
      'Additives Farblicht: Rot+Blau = Magenta, Grün+Blau = Cyan, Rot+Grün = Goldgelb. S1 schaltet R & B, S2 schaltet G & Intensität.',
      'S2 nennt S1 die Zielfarben (1: Magenta, 2: Cyan, 3: Goldgelb). S1 nennt S2 die Ziel-Intensitäten aus dem Diagramm (1: HOCH, 2: HOCH, 3: NIEDRIG).',
      'Lösung: Kammer 1 = R+B + HOCH (Magenta) · Kammer 2 = G+B + HOCH (Cyan) · Kammer 3 = R+G + NIEDRIG (Goldgelb).',
    ],
  },
  3: {
    title: 'SYSTEM 3 · STERNBILD-NETZ (WAND 1)',
    tiers: [
      'Auf S1 stehen die Namen der ungeraden Sterne (S1, S3, S5, S7), auf S2 die Namen der geraden Sterne (S2, S4, S6, S8). Jeder sieht die Stern-Paare für den Partner!',
      'Das Ziel-Sternbild DRACO bildet eine durchgehende Kette von S1 über S2–S3–S4–S5–S6 bis S7. Alle Nebenpfade (besonders zu S8 Capella) müssen aus bleiben.',
      'Lösung: S1 aktiviert die 3 Bernstein-Linien S1–S2, S3–S4, S5–S6. S2 aktiviert die 3 Cyan-Linien S2–S3, S4–S5, S6–S7.',
    ],
  },
  4: {
    title: 'SYSTEM 4 · PLANETEN-ORRERY (WAND 3)',
    tiers: [
      'S1 steuert Merkur & Venus (Hebel A dreht beide, Hebel B nur Venus), sieht aber die Zielwinkel für S2. S2 steuert Mars & Jupiter (Hebel C dreht beide, Hebel D nur Jupiter).',
      'Stellt zuerst den gekoppelten inneren Planeten (Merkur per Hebel A, Mars per Hebel C) auf sein Ziel, dann justiert den zweiten Planeten allein mit Hebel B bzw. Hebel D!',
      'Zielwinkel: Merkur = 90°, Venus = 180°, Mars = 270°, Jupiter = 0°. Vom Start: S1 drückt 1× Hebel A & 1× Hebel B; S2 drückt 3× Hebel C & 3× Hebel D.',
    ],
  },
  5: {
    title: 'SYSTEM 5 · FOUCAULT-PENDEL & ATBASH-SPIEGEL (WAND 3)',
    tiers: [
      'S2 schlägt die 4 Glockenschläge I–IV am Foucault-Pendel an und zählt die Schläge pro Gruppe. S1 sucht jede Pulszahl im Sternenkatalog für den 4-stelligen Safe-Code.',
      'Die Pendel-Pulse sind 3 – 1 – 4 – 2. Im Katalog ergibt das 6–2–8–5 → Safe-Code 6285. Der geöffnete Safe zeigt das Spiegelwort PLNVG.',
      'Mit der Atbash-Spiegeltabelle (A↔Z) wird PLNVG zu KOMET (P→K, L→O, N→M, V→E, G→T). S2 gibt KOMET am Spiegelschloss ein.',
    ],
  },
  6: {
    title: 'SYSTEM 6 · KUPPEL-AUSRICHTUNG & SYNC-NOTÖFFNUNG (WAND 2)',
    tiers: [
      'Sobald alle 5 Systeme gelöst sind, leuchten die Kuppel-Ziele auf Wand 2 auf: S2 liest das Azimut-Ziel für S1 ab, S1 liest das Elevations-Ziel für S2 ab.',
      'Stellt Azimut (S1) auf 135° und Elevation (S2) auf 45°. Dadurch wird auf beiden Konsolen der rote Knopf „KUPPEL ÖFFNEN“ entsperrt.',
      'Zählt gemeinsam „3 – 2 – 1 – JETZT!“ und drückt beide innerhalb von 2,5 Sekunden (Solo: 8 Sek.) auf KUPPEL ÖFFNEN!',
    ],
  },
};

export const OBSERVATORY_HINTS_EN: Record<number, HintSet> = {
  1: {
    title: 'SYSTEM 1 · LASER & MIRROR LABYRINTH (WALL 1)',
    tiers: [
      'The golden beam enters top-left at (A1) heading East. Player 1 only rotates the 3 Amber mirrors (M1, M3, M5); Player 2 only rotates the 3 Cyan mirrors (M2, M4, M6). Each click cycles / → \\ → · (neutral blocker stops the beam).',
      'Trace the beam step by step: all 4 optical sensors (2 visible on P1, 2 on P2) must be lit before the beam strikes the Main Prism Receiver at E2.',
      'All 6 mirror angles: M1 (C1) = \\, M2 (C3) = /, M3 (A3) = /, M4 (A5) = \\, M5 (D5) = /, M6 (D2) = /.',
    ],
  },
  2: {
    title: 'SYSTEM 2 · RGB SPECTRAL PRISM MIXER (WALL 2)',
    tiers: [
      'Additive light mixing: Red+Blue = Magenta, Green+Blue = Cyan, Red+Green = Gold/Yellow. P1 controls R & B; P2 controls G & Intensity.',
      'P2 gives P1 the target colors (1: Magenta, 2: Cyan, 3: Yellow). P1 gives P2 the target intensities from the chart (1: HIGH, 2: HIGH, 3: LOW).',
      'Solution: Chamber 1 = R+B + HIGH (Magenta) · Chamber 2 = G+B + HIGH (Cyan) · Chamber 3 = R+G + LOW (Gold/Yellow).',
    ],
  },
  3: {
    title: 'SYSTEM 3 · SHARED CONSTELLATION CANVAS (WALL 1)',
    tiers: [
      'P1 sees names of odd stars (S1, S3, S5, S7); P2 sees names of even stars (S2, S4, S6, S8). Each player holds the star-lore clues for the other player’s colored links!',
      'The target DRACO constellation forms one unbroken spine from S1→S2→S3→S4→S5→S6→S7. Leave all decoy branches (especially to S8 Capella) off.',
      'Solution: P1 lights the 3 Amber links S1–S2, S3–S4, S5–S6. P2 lights the 3 Cyan links S2–S3, S4–S5, S6–S7.',
    ],
  },
  4: {
    title: 'SYSTEM 4 · COUPLED 4-PLANET ORRERY (WALL 3)',
    tiers: [
      'P1 drives Mercury & Venus (Lever A moves both, Lever B moves Venus alone) and sees Mars & Jupiter targets. P2 drives Mars & Jupiter (Lever C moves both, Lever D moves Jupiter alone).',
      'Align the coupled inner planet first (Mercury via Lever A, Mars via Lever C), then fine-tune the companion planet alone with Lever B or Lever D!',
      'Target angles: Mercury = 90°, Venus = 180°, Mars = 270°, Jupiter = 0°. From start: P1 pulls Lever A 1× & Lever B 1×; P2 pulls Lever C 3× & Lever D 3×.',
    ],
  },
  5: {
    title: 'SYSTEM 5 · FOUCAULT PENDULUM & ATBASH MIRROR (WALL 3)',
    tiers: [
      'P2 rings chimes I–IV on the Foucault Pendulum and counts each chime group. P1 looks up each pulse count in the Star Catalog to get the 4-digit Safe code.',
      'The pendulum pulses are 3 – 1 – 4 – 2. Matching in the Star Catalog gives 6–2–8–5 → Safe code 6285. The opened safe reveals the engraved mirror word PLNVG.',
      'Using the Atbash mirror table (A↔Z), PLNVG decodes to KOMET (P→K, L→O, N→M, V→E, G→T). P2 enters KOMET on the mirror lock.',
    ],
  },
  6: {
    title: 'SYSTEM 6 · DOME ALIGNMENT & SYNC RELEASE (WALL 2)',
    tiers: [
      'Once all 5 systems are solved, the Dome alignment targets light up on Wall 2: P2 reads the Azimuth target for P1, and P1 reads the Elevation target for P2.',
      'Dial Azimuth (P1) to 135° and Elevation (P2) to 45°. This unlocks the OPEN DOME button on both consoles.',
      'Count down "3 – 2 – 1 – GO!" and both press OPEN DOME within 2.5 seconds (Solo: 8 sec)!',
    ],
  },
};
