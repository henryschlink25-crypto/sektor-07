export type PlayerRole = 'p1' | 'p2';

export type GlyphId =
  | 'sun'
  | 'moon'
  | 'eye'
  | 'snake'
  | 'chalice'
  | 'dagger'
  | 'scales'
  | 'raven';

export interface NocturneState {
  scenario: 'nocturne';
  phase: 1 | 2 | 3 | 4 | 'escaped'; // Represents solved seal count + 1 (purely for hint selector default)

  // Seal 1 (📯): 5-digit safe on Table West (98142)
  safeInput: string;
  seal1Solved: boolean;
  safeErrorAt: number | null;

  // Seal 2 (🦉): 4-glyph ring lock on Table East (eye, raven, moon, scales)
  glyphSlots: [GlyphId, GlyphId, GlyphId, GlyphId];
  seal2Solved: boolean;
  glyphErrorAt: number | null;

  // Seal 3 (❖): 3x3 XNOR light pattern on Table West (indices 0,4,6,7 ON)
  matrixCells: boolean[]; // length 9
  seal3Solved: boolean;
  matrixErrorAt: number | null;

  // Seal 4 (✒): Full A-Z typewriter on Table East (SCHWUR via Caesar -4 on WGLAYV)
  cipherWheelShift: number; // 0..25 interactive wheel on Table West
  wordInput: string;
  seal4Solved: boolean;
  wordErrorAt: number | null;

  // Final dual door bolt (unlocked when all 4 seals are open in ANY order!)
  finalDoorPressedAt: {
    p1: number | null;
    p2: number | null;
  };

  // Meta
  startedAt: number;
  escapedAt: number | null;
  hintsUsed: number;
  unlockedHintTier: Record<number, number>; // seal 1..4 -> 0..3
  lastPartnerActionAt: number | null;
  lastPartnerRole: PlayerRole | null;
}

export type NocturneAction =
  | { type: 'PRESS_SAFE_DIGIT'; digit: string; by: PlayerRole }
  | { type: 'BACKSPACE_SAFE'; by: PlayerRole }
  | { type: 'CLEAR_SAFE'; by: PlayerRole }
  | { type: 'SUBMIT_SAFE'; by: PlayerRole }
  | { type: 'CYCLE_GLYPH'; slot: 0 | 1 | 2 | 3; delta: 1 | -1; by: PlayerRole }
  | { type: 'SUBMIT_GLYPHS'; by: PlayerRole }
  | { type: 'TOGGLE_MATRIX_CELL'; index: number; by: PlayerRole }
  | { type: 'SUBMIT_MATRIX'; by: PlayerRole }
  | { type: 'STEP_CAESAR_WHEEL'; delta: 1 | -1; by: PlayerRole }
  | { type: 'PRESS_WORD_CHAR'; char: string; by: PlayerRole }
  | { type: 'BACKSPACE_WORD'; by: PlayerRole }
  | { type: 'CLEAR_WORD'; by: PlayerRole }
  | { type: 'SUBMIT_WORD'; by: PlayerRole }
  | { type: 'PRESS_FINAL_DOOR'; role: PlayerRole; isSolo: boolean; authoritativelyEvaluated?: boolean }
  | { type: 'UNLOCK_HINT'; phase: number; targetTier?: number; by: PlayerRole }
  | { type: 'RESET_GAME' }
  | { type: 'SYNC_FULL_STATE'; state: NocturneState };
