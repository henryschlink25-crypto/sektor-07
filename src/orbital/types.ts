import { PlayerRole } from '../game/types';

export type { PlayerRole };

export type OrbitalView = 0 | 1 | 2;

export type WaveShape = 'sine' | 'square';

export type PipeKind = 'straight' | 'corner' | 'tee';

export type PipeRotation = 0 | 90 | 180 | 270;

export interface PowerGridEval {
  p1Powered: boolean[]; // length 6 (3 rows x 2 cols)
  p2Powered: boolean[]; // length 6 (3 rows x 2 cols)
  bulkheadPowered: [boolean, boolean, boolean]; // Row 0, Row 1, Row 2
  lifeSupportPowered: boolean; // Deck B [0][1] East
  commsPowered: boolean; // Deck B [2][1] East
  solved: boolean;
}

export interface OrbitalState {
  scenario: 'orbital';
  phase: 1 | 2 | 3 | 4 | 'escaped';

  // System 1: Two-Hands Live Sine-Wave Oscilloscope
  // P1 controls oscAmp (1..5, start 2) & oscShape ('sine'|'square', start 'square')
  // P2 controls oscFreq (1..5, start 1) & oscPhase (0..3, start 0, each = 90°)
  oscAmp: number;
  oscShape: WaveShape;
  oscFreq: number;
  oscPhase: 0 | 1 | 2 | 3;
  sys1Solved: boolean;
  sys1ErrorAt: number | null;
  sys1TimerStartedAt: number | null;
  sys1TimedOutAt: number | null;

  // System 2: True Split-Axis 6x6 Orbital Docking
  // Start (0,5) = A6 -> Goal (5,0) = F1
  // P1: Horizontal Thrusters (W/E) + sees Red Laser Mines
  // P2: Vertical Thrusters (N/S) + sees Amber Meteoroids
  shuttlePos: { x: number; y: number };
  dockCollisionAt: number | null;
  lastCollisionKind: 'mine' | 'meteor' | null;
  sys2Solved: boolean;
  sys2TimerStartedAt: number | null;
  sys2TimedOutAt: number | null;

  // System 3: Cross-Bulkhead Power-Pipe Routing (3x2 on Deck A + 3x2 on Deck B)
  p1Pipes: [PipeRotation, PipeRotation, PipeRotation, PipeRotation, PipeRotation, PipeRotation];
  p2Pipes: [PipeRotation, PipeRotation, PipeRotation, PipeRotation, PipeRotation, PipeRotation];
  sys3Solved: boolean;

  // System 4: 4-Chamber Oxygen Pressure Cascade ([80, 20, 20, 0] -> [50, 50, 50, 50])
  chambers: [number, number, number, number];
  sys4Solved: boolean;
  sys4TimerStartedAt: number | null;
  sys4TimedOutAt: number | null;

  // System 5: Split 6-Bit Binary Handshake (Target 45 = 1-0-1 | 1-0-1)
  binaryBits: [boolean, boolean, boolean, boolean, boolean, boolean];
  sys5Solved: boolean;
  sys5ErrorAt: number | null;

  // System 6: Split Spectral Override (P1: ORB from P2's RUE, P2: ION from P1's LRQ) & Dual Pod Launch
  p1OverrideInput: string;
  p1OverrideSolved: boolean;
  p1OverrideErrorAt: number | null;
  p2OverrideInput: string;
  p2OverrideSolved: boolean;
  p2OverrideErrorAt: number | null;
  finalPressedAt: {
    p1: number | null;
    p2: number | null;
  };

  // Meta & telemetry
  startedAt: number;
  escapedAt: number | null;
  hintsUsed: number;
  unlockedHintTier: Record<number, number>; // system 1..6 -> 0..3
  lastPartnerActionAt: number | null;
  lastPartnerRole: PlayerRole | null;
}

export type OrbitalAction =
  // System 1: Oscilloscope
  | { type: 'STEP_OSC_AMP'; delta: 1 | -1; by: PlayerRole }
  | { type: 'TOGGLE_OSC_SHAPE'; by: PlayerRole }
  | { type: 'STEP_OSC_FREQ'; delta: 1 | -1; by: PlayerRole }
  | { type: 'STEP_OSC_PHASE'; delta: 1 | -1; by: PlayerRole }
  | { type: 'LOCK_OSC_SIGNAL'; by: PlayerRole }
  // System 2: Split-Axis 6x6 Docking
  | { type: 'MOVE_SHUTTLE'; dx: -1 | 0 | 1; dy: -1 | 0 | 1; by: PlayerRole }
  | { type: 'RESET_SHUTTLE'; by: PlayerRole }
  // System 3: Bulkhead Power Pipes
  | { type: 'ROTATE_PIPE'; deck: 'p1' | 'p2'; index: number; by: PlayerRole }
  // System 4: Oxygen Pressure Cascade
  | { type: 'OXY_EQUALIZE'; pair: '12' | '23' | '34'; by: PlayerRole }
  | { type: 'OXY_PUMP'; chamber: 0 | 3; by: PlayerRole }
  | { type: 'OXY_RESET'; by: PlayerRole }
  // System 5: Split 6-Bit Binary Handshake
  | { type: 'TOGGLE_BINARY_BIT'; index: 0 | 1 | 2 | 3 | 4 | 5; by: PlayerRole }
  | { type: 'SUBMIT_BINARY'; by: PlayerRole }
  // System 6: Split Override Keys & Dual Escape Pod Launch
  | { type: 'PRESS_OVERRIDE_CHAR'; role: PlayerRole; char: string }
  | { type: 'BACKSPACE_OVERRIDE'; role: PlayerRole }
  | { type: 'CLEAR_OVERRIDE'; role: PlayerRole }
  | { type: 'SUBMIT_OVERRIDE'; role: PlayerRole }
  | { type: 'PRESS_ORBITAL_FINALE'; role: PlayerRole; isSolo: boolean; authoritativelyEvaluated?: boolean }
  // Meta
  | { type: 'TIMEOUT_ORBITAL_SYS'; sys: 1 | 2 | 4 }
  | { type: 'UNLOCK_HINT'; phase: number; targetTier?: number; by: PlayerRole }
  | { type: 'RESET_GAME' }
  | { type: 'SYNC_FULL_STATE'; state: OrbitalState };
