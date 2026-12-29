import { HintSet } from '../game/types';

export type ChapterScenarioId = 'express' | 'sternwarte' | 'orbital';
export type PlayerRole = 'p1' | 'p2';
export type ChapterView = 0 | 1 | 2;
export type BalanceSide = 'left' | 'right';
export type NavCellKind = 'empty' | 'obstacle' | 'start' | 'w1' | 'w2' | 'w3' | 'goal';

export interface ChapterConfig {
  id: ChapterScenarioId;
  title: string;
  subtitle: string;
  badge: string;
  p1Name: string;
  p2Name: string;
  p1Walls: [string, string, string];
  p2Walls: [string, string, string];
  themeClass: string;

  // System 1: Either 4-digit Timetable Safe (express) OR 4-Variable Coupled Equation (sternwarte/orbital)
  sys1:
    | {
        kind: 'timetable';
        titleP1: string;
        titleP2: string;
        schedule: { route: string; detail: string }[];
        ruleTextP2: string;
        targetCode: string;
        rewardText: string;
      }
    | {
        kind: 'equation';
        titleP1: string;
        titleP2: string;
        unit: string;
        gauges: [
          { label: string; formula: string; target: number },
          { label: string; formula: string; target: number },
          { label: string; formula: string; target: number },
        ];
        controlLabel: string;
        ruleTextP1: string;
        rewardText: string;
      };

  // System 2: Either 5-Switch L/R Track (express), 6-Switch Logic Gates (sternwarte), or 6-Bit Binary Bus (orbital)
  sys2:
    | {
        kind: 'switches-lr';
        titleP1: string;
        titleP2: string;
        labels: [string, string, string, string, string];
        rulesP1: string[];
        target: [boolean, boolean, boolean, boolean, boolean]; // false=L, true=R
        rewardText: string;
      }
    | {
        kind: 'logic-gates';
        titleP1: string;
        titleP2: string;
        labels: [string, string, string, string, string, string];
        gates: [string, string, string, string];
        conditionText: string;
        target: [boolean, boolean, boolean, boolean, boolean, boolean];
        rewardText: string;
      }
    | {
        kind: 'binary-6';
        titleP1: string;
        titleP2: string;
        targetDecimal: number;
        ruleTextP1: string;
        ruleTextP2: string;
        rewardText: string;
      };

  // System 3: Either 5-Passenger Einstein Logic (express) OR 4-Group Audio/Blink Pulse + Logbook Safe (sternwarte/orbital)
  sys3:
    | {
        kind: 'einstein-5';
        titleP1: string;
        titleP2: string;
        options: string[];
        rulesP1: string[];
        rulesP2: string[];
        target: [string, string, string, string, string];
        rewardText: string;
      }
    | {
        kind: 'pulse-safe';
        titleP1: string;
        titleP2: string;
        safeTitle: string;
        pulses: [number, number, number, number];
        logEntries: { num: number; text: string }[];
        targetCode: string;
        rewardText: string;
      };

  // System 4: Physical Transfer + Stencil (Punch Ticket 3x5 OR Cardan 4x4) -> Full A-Z Lock
  sys4:
    | {
        kind: 'punch-ticket';
        titleP1: string;
        titleP2: string;
        transferName: string;
        // 3 rows x 5 cols letter table on P1 (unlocked by Sys3)
        letterGrid: string[][];
        // Punch row index (0..2) for each column 0..4
        punches: [number, number, number, number, number];
        lockOn: PlayerRole;
        targetWord: string;
        rewardText: string;
      }
    | {
        kind: 'cardan-4x4';
        titleP1: string;
        titleP2: string;
        transferName: string;
        grid: string[][];
        baseHoles: [number, number][];
        lockOn: PlayerRole;
        targetWord: string;
        rewardText: string;
      };

  // System 5: Cipher (Polybius / Atbash / Caesar-3) -> Full A-Z Lock
  sys5: {
    kind: 'polybius' | 'atbash' | 'caesar-minus-3';
    titleClue: string;
    titleKey: string;
    titleLock: string;
    clueOn: PlayerRole;
    keyOn: PlayerRole;
    lockOn: PlayerRole;
    clueDisplay: string;
    clueSub: string;
    targetWord: string;
    rewardText: string;
  };

  // System 6: 5x5 Asymmetric Navigation (P1 sees obstacles + live pos, P2 steers + sees waypoints)
  sys6: {
    titleMap: string;
    titleSteer: string;
    obstacleLabel: string;
    vehicleEmoji: string;
    startPos: { x: number; y: number };
    startCoord: string;
    waypointLabels: [string, string, string, string];
    map: NavCellKind[][];
  };

  // System 7: Either 4-Slider Boiler Equation (express) OR 7-Module Weight Balance (sternwarte/orbital)
  sys7:
    | {
        kind: 'boiler-eq';
        titleP1: string;
        titleP2: string;
        unit: string;
        gauges: [
          { label: string; formula: string; target: number },
          { label: string; formula: string; target: number },
          { label: string; formula: string; target: number },
        ];
        controlLabel: string;
        ruleTextP1: string;
      }
    | {
        kind: 'balance-7';
        titleP1: string;
        titleP2: string;
        unit: string;
        leftLabel: string;
        rightLabel: string;
        weights: [number, number, number, number, number, number, number];
        targetLeft: number;
        targetRight: number;
        // Indices in weights array that must be on opposite sides
        separatedIndices: [number, number];
        ruleTextP1: string;
      };

  // System 8: Meta Finale (3 Collected Fragments -> 6-digit code -> Dual Sync Button)
  sys8: {
    fragments: [
      { label: string; value: string; unlockedBy: 'sys1' | 'sys3' | 'sys4' | 'sys5' },
      { label: string; value: string; unlockedBy: 'sys1' | 'sys3' | 'sys4' | 'sys5' },
      { label: string; value: string; unlockedBy: 'sys1' | 'sys3' | 'sys4' | 'sys5' },
    ];
    formulaRows: [
      { digits: string; expr: string },
      { digits: string; expr: string },
      { digits: string; expr: string },
    ];
    targetMetaCode: string;
    finaleTitle: string;
    finaleBtnLine1: string;
    finaleBtnLine2: string;
    victoryTag: string;
    victoryTitle: string;
    victorySub: string;
  };

  topicLabels: string[];
  hints: Record<number, HintSet>;
}

export interface ChapterState {
  scenario: ChapterScenarioId;
  phase: 1 | 2 | 3 | 4 | 'escaped';

  // Sys 1
  sys1Digits: string;
  sys1Vals: [number, number, number, number];
  sys1Solved: boolean;
  sys1ErrorAt: number | null;

  // Sys 2
  sys2Bools: boolean[]; // length 5 or 6
  sys2Solved: boolean;
  sys2ErrorAt: number | null;

  // Sys 3
  sys3Selects: [string, string, string, string, string];
  sys3Digits: string;
  sys3Solved: boolean;
  sys3ErrorAt: number | null;

  // Sys 4
  sys4ItemLoc: 'locked' | 'p1' | 'p2';
  sys4Rotation: 0 | 90 | 180 | 270;
  sys4Word: string;
  sys4Solved: boolean;
  sys4ErrorAt: number | null;

  // Sys 5
  sys5Word: string;
  sys5Solved: boolean;
  sys5ErrorAt: number | null;

  // Sys 6
  navPos: { x: number; y: number };
  waypointsCollected: number; // 0..3
  navHitAt: number | null;
  sys6Solved: boolean;

  // Sys 7
  sys7Vals: [number, number, number, number];
  sys7Sides: BalanceSide[]; // length 7
  sys7Solved: boolean;
  sys7ErrorAt: number | null;

  // Sys 8 Meta Finale
  metaInput: string;
  sys8Solved: boolean;
  metaErrorAt: number | null;
  finalPressedAt: { p1: number | null; p2: number | null };

  // Meta
  startedAt: number;
  escapedAt: number | null;
  hintsUsed: number;
  unlockedHintTier: Record<number, number>;
  lastPartnerActionAt: number | null;
  lastPartnerRole: PlayerRole | null;
}

export type ChapterAction =
  | { type: 'SYS1_DIGIT'; digit: string; by: PlayerRole }
  | { type: 'SYS1_BS'; by: PlayerRole }
  | { type: 'SYS1_STEP'; index: 0 | 1 | 2 | 3; delta: 1 | -1; by: PlayerRole }
  | { type: 'SYS1_SUBMIT'; by: PlayerRole }
  | { type: 'SYS2_TOGGLE'; index: number; by: PlayerRole }
  | { type: 'SYS2_SUBMIT'; by: PlayerRole }
  | { type: 'SYS3_CYCLE'; slot: 0 | 1 | 2 | 3 | 4; delta: 1 | -1; by: PlayerRole }
  | { type: 'SYS3_DIGIT'; digit: string; by: PlayerRole }
  | { type: 'SYS3_BS'; by: PlayerRole }
  | { type: 'SYS3_SUBMIT'; by: PlayerRole }
  | { type: 'SYS4_SEND'; from: PlayerRole }
  | { type: 'SYS4_ROTATE'; by: PlayerRole }
  | { type: 'SYS4_CHAR'; char: string; by: PlayerRole }
  | { type: 'SYS4_BS'; by: PlayerRole }
  | { type: 'SYS4_SUBMIT'; by: PlayerRole }
  | { type: 'SYS5_CHAR'; char: string; by: PlayerRole }
  | { type: 'SYS5_BS'; by: PlayerRole }
  | { type: 'SYS5_SUBMIT'; by: PlayerRole }
  | { type: 'SYS6_STEER'; dx: number; dy: number; by: PlayerRole }
  | { type: 'SYS6_RESET'; by: PlayerRole }
  | { type: 'SYS7_STEP'; index: 0 | 1 | 2 | 3; delta: 1 | -1; by: PlayerRole }
  | { type: 'SYS7_TOGGLE'; index: number; by: PlayerRole }
  | { type: 'SYS7_SUBMIT'; by: PlayerRole }
  | { type: 'META_DIGIT'; digit: string; by: PlayerRole }
  | { type: 'META_BS'; by: PlayerRole }
  | { type: 'META_SUBMIT'; by: PlayerRole }
  | { type: 'PRESS_CHAPTER_FINALE'; role: PlayerRole; isSolo: boolean; authoritativelyEvaluated?: boolean }
  | { type: 'UNLOCK_HINT'; phase: number; targetTier?: number; by: PlayerRole }
  | { type: 'RESET_GAME' }
  | { type: 'SYNC_FULL_STATE'; state: ChapterState };
