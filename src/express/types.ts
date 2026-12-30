import { PlayerRole } from '../game/types';

export type { PlayerRole };

export type ExpressView = 0 | 1 | 2;

export type CarId = 'LOK' | 'POST' | 'SPEISE' | 'SCHLAF' | 'TRESOR';

export type PassengerId = 'Diplomat' | 'Spion' | 'Arzt' | 'Gräfin' | 'Bankier';

export type BoilerControl = 'coal' | 'vent' | 'waterPump' | 'steamValve';

export interface ExpressState {
  scenario: 'express';
  phase: 1 | 2 | 3 | 4 | 'escaped';

  // System 1: Split Waggon Shunting (P1 swaps 0↔1, 2↔3; P2 swaps 1↔2, 3↔4)
  cars: CarId[];
  sys1Solved: boolean;
  sys1TimerStartedAt: number | null;
  sys1TimedOutAt: number | null;

  // System 2: Dual-Valve Live Steam Boiler (P1: coal/vent, P2: waterPump/steamValve)
  coal: number;       // 1..6 (start 2)
  vent: number;       // 0..4 (start 0)
  waterPump: number;  // 1..6 (start 2)
  steamValve: number; // 1..5 (start 1)
  sys2Solved: boolean;
  sys2ErrorAt: number | null;
  sys2TimerStartedAt: number | null;
  sys2TimedOutAt: number | null;

  // System 3: Shared-Corridor 5-Passenger Swap (P1 swaps 0↔1, 1↔2; P2 swaps 2↔3, 3↔4)
  passengers: PassengerId[];
  sys3Solved: boolean;
  sys3ErrorAt: number | null;

  // System 4: Split Timetable Brass Clock (P1: hour 0..23, P2: minute 0..55 step 5; target 21:35)
  clockHour: number;
  clockMinute: number;
  sys4Solved: boolean;
  sys4ErrorAt: number | null;

  // System 5: Live Telegraph Ticker Tape (P1 Morse keyer -> P2 live tape + A-Z keypad -> BERN)
  telegraphTape: string;
  telegraphLastPulseAt: number | null;
  telegraphInput: string;
  sys5Solved: boolean;
  sys5ErrorAt: number | null;
  sys5TimerStartedAt: number | null;
  sys5TimedOutAt: number | null;

  // System 6: Split 6-Digit Emergency Brake Lock (P1: 332, P2: 812) + Sync Finale Lever
  metaLeftInput: string;
  metaLeftSolved: boolean;
  metaLeftErrorAt: number | null;
  metaRightInput: string;
  metaRightSolved: boolean;
  metaRightErrorAt: number | null;
  sys6Solved: boolean;
  finalPressedAt: {
    p1: number | null;
    p2: number | null;
  };

  // Meta & telemetry
  startedAt: number;
  escapedAt: number | null;
  hintsUsed: number;
  unlockedHintTier: Record<number, number>; // topics 1..6 -> 0..3
  lastPartnerActionAt: number | null;
  lastPartnerRole: PlayerRole | null;
}

export type ExpressAction =
  | { type: 'SWAP_CARS'; pairIndex: 0 | 1 | 2 | 3; by: PlayerRole }
  | { type: 'STEP_BOILER'; control: BoilerControl; delta: 1 | -1; by: PlayerRole }
  | { type: 'SUBMIT_BOILER'; by: PlayerRole }
  | { type: 'SWAP_PASSENGERS'; pairIndex: 0 | 1 | 2 | 3; by: PlayerRole }
  | { type: 'SUBMIT_PASSENGERS'; by: PlayerRole }
  | { type: 'STEP_CLOCK_HOUR'; delta: 1 | -1; by: PlayerRole }
  | { type: 'STEP_CLOCK_MINUTE'; delta: 5 | -5; by: PlayerRole }
  | { type: 'SUBMIT_CLOCK'; by: PlayerRole }
  | { type: 'APPEND_TELEGRAPH'; symbol: string; by: PlayerRole }
  | { type: 'CLEAR_TELEGRAPH_TAPE'; by: PlayerRole }
  | { type: 'PRESS_TELEGRAPH_CHAR'; char: string; by: PlayerRole }
  | { type: 'BACKSPACE_TELEGRAPH'; by: PlayerRole }
  | { type: 'CLEAR_TELEGRAPH_INPUT'; by: PlayerRole }
  | { type: 'SUBMIT_TELEGRAPH'; by: PlayerRole }
  | { type: 'PRESS_META_DIGIT'; side: 'left' | 'right'; digit: string; by: PlayerRole }
  | { type: 'BACKSPACE_META'; side: 'left' | 'right'; by: PlayerRole }
  | { type: 'CLEAR_META'; side: 'left' | 'right'; by: PlayerRole }
  | { type: 'SUBMIT_META_HALF'; side: 'left' | 'right'; by: PlayerRole }
  | { type: 'PRESS_EXPRESS_FINALE'; role: PlayerRole; isSolo: boolean; authoritativelyEvaluated?: boolean }
  | { type: 'UNLOCK_HINT'; phase: number; targetTier?: number; by: PlayerRole }
  | { type: 'TIMEOUT_EXPRESS_SYS'; sys: 1 | 2 | 5 }
  | { type: 'RESET_GAME' }
  | { type: 'SYNC_FULL_STATE'; state: ExpressState };
