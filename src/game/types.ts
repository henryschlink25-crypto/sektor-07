export type PlayerRole = 'p1' | 'p2';

export type SessionMode = 'solo' | 'online';

export type GamePhase = 1 | 2 | 3 | 4 | 'escaped';

export type CableColor = 'red' | 'blue' | 'yellow' | 'green';

export interface CableConnection {
  from: string; // 'A1' | 'A2' | 'A3' | 'A4'
  to: string;   // 'B1' | 'B2' | 'B3' | 'B4' | 'B5'
}

export interface GameState {
  phase: GamePhase;
  // Phase 1: Power switches (S1) -> Lamps (S2)
  switches: [boolean, boolean, boolean, boolean, boolean];
  powerRestored: boolean;
  powerErrorAt: number | null;

  // Phase 2: Shortwave radio (S2) -> Signal meter & Lock lever (S1)
  radioFreq: number; // 100.0 - 150.0
  lockedChannels: [boolean, boolean, boolean];
  lockErrorAt: number | null;

  // Phase 3: Patch cables (S1) -> 3x3 Grid (S2)
  cables: Record<CableColor, CableConnection | null>;
  patchSolved: boolean;

  // Phase 4: Copper typewriter code lock (S2) & Sync blast door finale
  codeInput: string;
  codeSolved: boolean;
  codeErrorAt: number | null;
  finalButtonPressedAt: {
    p1: number | null;
    p2: number | null;
  };

  // Meta & telemetry
  startedAt: number;
  escapedAt: number | null;
  hintsUsed: number;
  unlockedHintTier: Record<number, number>; // phase -> 0..3
  lastPartnerActionAt: number | null;
  lastPartnerRole: PlayerRole | null;
}

export type GameAction =
  | { type: 'TOGGLE_SWITCH'; index: number; by: PlayerRole }
  | { type: 'SUBMIT_POWER'; by: PlayerRole }
  | { type: 'SET_RADIO_FREQ'; freq: number; by: PlayerRole }
  | { type: 'LOCK_CHANNEL'; by: PlayerRole }
  | { type: 'CONNECT_CABLE'; color: CableColor; from: string; to: string; by: PlayerRole }
  | { type: 'DISCONNECT_CABLE'; color: CableColor; by: PlayerRole }
  | { type: 'PRESS_CODE_KEY'; char: string; by: PlayerRole }
  | { type: 'BACKSPACE_CODE'; by: PlayerRole }
  | { type: 'CLEAR_CODE'; by: PlayerRole }
  | { type: 'SUBMIT_CODE'; by: PlayerRole }
  | { type: 'PRESS_FINAL_BUTTON'; role: PlayerRole; isSolo: boolean; authoritativelyEvaluated?: boolean }
  | { type: 'UNLOCK_HINT'; phase: number; targetTier?: number; by: PlayerRole }
  | { type: 'RESET_GAME' }
  | { type: 'SYNC_FULL_STATE'; state: GameState };

export interface HintSet {
  title: string;
  tiers: [string, string, string];
}
