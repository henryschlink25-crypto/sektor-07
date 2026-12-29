export type PlayerRole = 'p1' | 'p2';

export type Lab13Phase = 1 | 2 | 3 | 4 | 'escaped';

export type LabItemId = 'badge' | 'polaroid' | 'keycard' | 'dossier';

export type LabItemLocation = 'locked' | 'p1' | 'p2' | 'inserted';

export type SeqSymbolId = 'dna' | 'biohazard' | 'molecule' | 'shield' | 'atom' | 'pipette';

export interface Lab13State {
  scenario: 'lab13';
  phase: Lab13Phase;

  // Physical transferable items (Airlock transfer between p1 & p2!)
  items: Record<LabItemId, LabItemLocation>;
  lastTransfer: { item: LabItemId; from: PlayerRole; to: PlayerRole; at: number } | null;

  // Phase 1: 4-digit PIN Terminal on Kammer A (code 7394 via UV front+back of badge on B)
  pinInput: string;
  pinSolved: boolean;
  pinErrorAt: number | null;

  // Phase 2: Antidote Synthesis (S1 reagents 40/70/20 ml + S2 live temperature 60°C)
  reagents: [number, number, number]; // 10..90 step 10
  temperature: number; // 10..90 step 10
  antidoteSolved: boolean;
  antidoteErrorAt: number | null;

  // Phase 3: Keycard inserted on S1 + 4-symbol UV wall sequence (dna -> biohazard -> molecule -> shield)
  seqInput: SeqSymbolId[];
  sequenceSolved: boolean;
  sequenceErrorAt: number | null;

  // Phase 4: 5-letter Quarantine Code Terminal on Kammer B (SERUM) + Dual Decon Finale
  codeInput: string;
  codeSolved: boolean;
  codeErrorAt: number | null;
  finalDeconPressedAt: {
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

export type Lab13Action =
  | { type: 'SEND_ITEM'; item: LabItemId; from: PlayerRole }
  | { type: 'INSERT_KEYCARD'; by: PlayerRole }
  | { type: 'PRESS_PIN_DIGIT'; digit: string; by: PlayerRole }
  | { type: 'BACKSPACE_PIN'; by: PlayerRole }
  | { type: 'CLEAR_PIN'; by: PlayerRole }
  | { type: 'SUBMIT_PIN'; by: PlayerRole }
  | { type: 'ADJUST_REAGENT'; index: 0 | 1 | 2; delta: 10 | -10; by: PlayerRole }
  | { type: 'ADJUST_TEMP'; delta: 10 | -10; by: PlayerRole }
  | { type: 'SUBMIT_ANTIDOTE'; by: PlayerRole }
  | { type: 'PRESS_SEQ_SYMBOL'; symbol: SeqSymbolId; by: PlayerRole }
  | { type: 'CLEAR_SEQ'; by: PlayerRole }
  | { type: 'SUBMIT_SEQ'; by: PlayerRole }
  | { type: 'PRESS_CODE_KEY'; char: string; by: PlayerRole }
  | { type: 'BACKSPACE_CODE'; by: PlayerRole }
  | { type: 'CLEAR_CODE'; by: PlayerRole }
  | { type: 'SUBMIT_CODE'; by: PlayerRole }
  | { type: 'PRESS_FINAL_DECON'; role: PlayerRole; isSolo: boolean; authoritativelyEvaluated?: boolean }
  | { type: 'UNLOCK_HINT'; phase: number; targetTier?: number; by: PlayerRole }
  | { type: 'RESET_GAME' }
  | { type: 'SYNC_FULL_STATE'; state: Lab13State };
