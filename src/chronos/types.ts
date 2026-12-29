export type PlayerRole = 'p1' | 'p2';

export type ChronosPhase = 1 | 2 | 3 | 4 | 'escaped';

export interface ChronosState {
  scenario: 'chronos';
  phase: ChronosPhase;

  // Phase 1: 4-digit brass combination lock (S1) + Live correctness indicator (S2)
  comboDigits: [number, number, number, number];
  lastCheckedCorrectCount: number | null; // Live feedback shown on S2 when S1 pulls test lever
  comboSolved: boolean;
  comboErrorAt: number | null;

  // Phase 2: Astronomical clock (S2) -> 2 coupled gears & Lock lever (S1)
  clockHour: number; // 1..12
  clockMinIdx: number; // 0=00, 1=15, 2=30, 3=45
  lockedBells: [boolean, boolean, boolean];
  bellErrorAt: number | null;

  // Phase 3: 4x4 blind button labyrinth (S1) guided by blueprint (S2)
  mazePos: { x: number; y: number }; // 0..3, 0..3
  collectedSeals: number; // 0..3 (1=Sun, 2=Moon, 3=Star)
  mazeTrapAt: number | null;
  mazeSolved: boolean;

  // Phase 4: 6-letter brass typewriter code lock (S2) -> GLOCKE & Sync Vault Keys
  codeInput: string;
  codeSolved: boolean;
  codeErrorAt: number | null;
  finalKeyTurnedAt: {
    p1: number | null;
    p2: number | null;
  };

  // Meta
  startedAt: number;
  escapedAt: number | null;
  hintsUsed: number;
  unlockedHintTier: Record<number, number>;
  lastPartnerActionAt: number | null;
  lastPartnerRole: PlayerRole | null;
}

export type ChronosAction =
  | { type: 'STEP_COMBO_DIGIT'; index: number; delta: 1 | -1; by: PlayerRole }
  | { type: 'SUBMIT_COMBO'; by: PlayerRole }
  | { type: 'ADJUST_CLOCK_HOUR'; delta: 1 | -1; by: PlayerRole }
  | { type: 'ADJUST_CLOCK_MIN'; delta: 1 | -1; by: PlayerRole }
  | { type: 'LOCK_BELL'; by: PlayerRole }
  | { type: 'MOVE_MAZE'; x: number; y: number; by: PlayerRole }
  | { type: 'PRESS_CODE_KEY'; char: string; by: PlayerRole }
  | { type: 'BACKSPACE_CODE'; by: PlayerRole }
  | { type: 'CLEAR_CODE'; by: PlayerRole }
  | { type: 'SUBMIT_CODE'; by: PlayerRole }
  | { type: 'TURN_FINAL_KEY'; role: PlayerRole; isSolo: boolean; authoritativelyEvaluated?: boolean }
  | { type: 'UNLOCK_HINT'; phase: number; targetTier?: number; by: PlayerRole }
  | { type: 'RESET_GAME' }
  | { type: 'SYNC_FULL_STATE'; state: ChronosState };
