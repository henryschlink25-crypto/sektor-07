export type PlayerRole = 'p1' | 'p2';

export type AbyssView = 0 | 1 | 2; // 0=Left, 1=Center, 2=Right

export type TrimSide = 'port' | 'starboard';

export interface AbyssState {
  scenario: 'abyss';
  phase: 1 | 2 | 3 | 4 | 'escaped'; // Maps cleanly to generic HUD/Victory compatibility

  // Puzzle 1: 4 Coupled Pressure Valves (S2 Left) -> 3 Manometers (10, 12, 15 bar, all distinct 1-5)
  valves: [number, number, number, number]; // 0..5
  p1ValvesSolved: boolean;
  valvesErrorAt: number | null;
  valvesTimerStartedAt: number | null;
  valvesTimedOutAt: number | null;

  // Puzzle 2: 6 Boolean Logic Switches A-F (S2 Center) -> Q1-Q4 (1-0-1-0-1-0)
  logicSwitches: [boolean, boolean, boolean, boolean, boolean, boolean];
  lastGateFeedback: [boolean, boolean, boolean, boolean] | null;
  p2ReactorSolved: boolean;
  reactorErrorAt: number | null;

  // Puzzle 3: Hydrophone Morse (D-B-E-C) + Captain's Logbook (S1 Right) -> Safe 9743
  logSafeInput: string;
  p3LogSafeSolved: boolean;
  logSafeErrorAt: number | null;

  // Puzzle 4: Pneumatic Tube Cardan Grille (S2 Right -> S1 Right -> 180° KIEL -> S2 Right A-Z Lock)
  cardanLocation: 'locked' | 'p2' | 'p1';
  cardanRotation: 0 | 90 | 180 | 270;
  kielInput: string;
  p4CardanSolved: boolean;
  kielErrorAt: number | null;

  // Puzzle 5: 5 Pigpen Symbols (S1 Left) + Key (S2 Right) -> Bridge Center A-Z Lock (ORKAN)
  pigpenInput: string;
  p5PigpenSolved: boolean;
  pigpenErrorAt: number | null;

  // Puzzle 6: 5x5 Sonar Reef Navigation (S1 Left sees reefs, S2 Left steers rudder & knows buoys)
  subPos: { x: number; y: number }; // starts (0, 4) = A5
  buoysCollected: number; // 0..3 (B2 -> E3 -> C5 -> Goal E1)
  sonarHitAt: number | null;
  p6SonarSolved: boolean;
  sonarTimerStartedAt: number | null;
  sonarTimedOutAt: number | null;

  // Puzzle 7: 7-Module Weight Trim Balance (S2 Right, 19t Port / 25t Starboard, 11 & 9 separated)
  trimSides: TrimSide[]; // length 7
  p7TrimSolved: boolean;
  trimErrorAt: number | null;

  // Puzzle 8 (Meta Finale): 6-digit Surface Code (724236) + Sync Ballast Blow
  metaCodeInput: string;
  p8MetaCodeSolved: boolean;
  metaCodeErrorAt: number | null;
  finalSurfacePressedAt: {
    p1: number | null;
    p2: number | null;
  };

  // Meta
  startedAt: number;
  escapedAt: number | null;
  hintsUsed: number;
  unlockedHintTier: Record<number, number>; // puzzle 1..8 -> 0..3
  lastPartnerActionAt: number | null;
  lastPartnerRole: PlayerRole | null;
}

export type AbyssAction =
  | { type: 'STEP_VALVE'; index: 0 | 1 | 2 | 3; delta: 1 | -1; by: PlayerRole }
  | { type: 'SUBMIT_VALVES'; by: PlayerRole }
  | { type: 'TIMEOUT_VALVES' }
  | { type: 'TOGGLE_LOGIC_SW'; index: 0 | 1 | 2 | 3 | 4 | 5; by: PlayerRole }
  | { type: 'SUBMIT_REACTOR'; by: PlayerRole }
  | { type: 'PRESS_LOG_DIGIT'; digit: string; by: PlayerRole }
  | { type: 'BACKSPACE_LOG'; by: PlayerRole }
  | { type: 'CLEAR_LOG'; by: PlayerRole }
  | { type: 'SUBMIT_LOG_SAFE'; by: PlayerRole }
  | { type: 'SEND_CARDAN'; from: PlayerRole }
  | { type: 'ROTATE_CARDAN'; by: PlayerRole }
  | { type: 'PRESS_KIEL_CHAR'; char: string; by: PlayerRole }
  | { type: 'BACKSPACE_KIEL'; by: PlayerRole }
  | { type: 'CLEAR_KIEL'; by: PlayerRole }
  | { type: 'SUBMIT_KIEL'; by: PlayerRole }
  | { type: 'PRESS_PIGPEN_CHAR'; char: string; by: PlayerRole }
  | { type: 'BACKSPACE_PIGPEN'; by: PlayerRole }
  | { type: 'CLEAR_PIGPEN'; by: PlayerRole }
  | { type: 'SUBMIT_PIGPEN'; by: PlayerRole }
  | { type: 'STEER_SUB'; dx: number; dy: number; by: PlayerRole }
  | { type: 'RESET_SUB'; by: PlayerRole }
  | { type: 'TIMEOUT_SONAR' }
  | { type: 'TOGGLE_TRIM_MODULE'; index: number; by: PlayerRole }
  | { type: 'SUBMIT_TRIM'; by: PlayerRole }
  | { type: 'PRESS_META_DIGIT'; digit: string; by: PlayerRole }
  | { type: 'BACKSPACE_META'; by: PlayerRole }
  | { type: 'CLEAR_META'; by: PlayerRole }
  | { type: 'SUBMIT_META'; by: PlayerRole }
  | { type: 'PRESS_FINAL_SURFACE'; role: PlayerRole; isSolo: boolean; authoritativelyEvaluated?: boolean }
  | { type: 'UNLOCK_HINT'; phase: number; targetTier?: number; by: PlayerRole }
  | { type: 'RESET_GAME' }
  | { type: 'SYNC_FULL_STATE'; state: AbyssState };
