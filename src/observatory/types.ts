export type PlayerRole = 'p1' | 'p2';

export type ObservatoryView = 0 | 1 | 2; // 0 = Left Wall, 1 = Center Wall, 2 = Right Wall

export type MirrorSlash = '/' | '\\' | 'off';

export interface PrismChamberState {
  r: boolean;
  g: boolean;
  b: boolean;
  high: boolean;
}

export interface LaserPoint {
  x: number;
  y: number;
}

export interface LaserTraceResult {
  points: LaserPoint[];
  hitSensors: number[]; // indices 0..3 of LASER_SENSORS
  goalHit: boolean;
  solved: boolean;
}

export interface ObservatoryState {
  scenario: 'sternwarte';
  phase: 1 | 2 | 3 | 4 | 'escaped';

  // System 1: Live Shared 5x5 Laser & Mirror Labyrinth (6 mirrors: 3 P1 Amber, 3 P2 Cyan)
  mirrors: [MirrorSlash, MirrorSlash, MirrorSlash, MirrorSlash, MirrorSlash, MirrorSlash];
  sys1LaserSolved: boolean;
  sys1TimerStartedAt: number | null;
  sys1TimedOutAt: number | null;

  // System 2: Live RGB Spectral Prism Mixer (3 chambers: P1 R+B, P2 G+Intensity)
  prisms: [PrismChamberState, PrismChamberState, PrismChamberState];
  sys2PrismSolved: boolean;
  sys2TimerStartedAt: number | null;
  sys2TimedOutAt: number | null;

  // System 3: Interactive Shared Constellation Canvas (10 candidate paths: 5 P1 Amber, 5 P2 Cyan)
  constellationEdges: boolean[];
  sys3ConstellationSolved: boolean;

  // System 4: Coupled 4-Planet Orrery (Mercury, Venus, Mars, Jupiter in 0..3 => 0°, 90°, 180°, 270°)
  orrery: [number, number, number, number];
  sys4OrrerySolved: boolean;
  sys4TimerStartedAt: number | null;
  sys4TimedOutAt: number | null;

  // System 5: Foucault Pendulum Echo (3-1-4-2) -> Star Catalog Safe (6285 -> PLNVG) -> Atbash Mirror (KOMET)
  catalogSafeInput: string;
  sys5SafeSolved: boolean;
  catalogSafeErrorAt: number | null;
  mirrorWordInput: string;
  sys5MirrorSolved: boolean;
  mirrorWordErrorAt: number | null;

  // System 6: Dual Dome Alignment (P1 Azimuth 135°, P2 Elevation 45°) + Sync Dome Release
  domeAzimuth: number; // 0..315 in 45° steps
  domeElevation: number; // 0..90 in 15° steps
  finalPressedAt: {
    p1: number | null;
    p2: number | null;
  };

  // Meta
  startedAt: number;
  escapedAt: number | null;
  hintsUsed: number;
  unlockedHintTier: Record<number, number>; // systems 1..6 -> 0..3
  lastPartnerActionAt: number | null;
  lastPartnerRole: PlayerRole | null;
}

export type ObservatoryAction =
  | { type: 'TOGGLE_MIRROR'; index: 0 | 1 | 2 | 3 | 4 | 5; by: PlayerRole }
  | { type: 'TOGGLE_PRISM_CHANNEL'; chamber: 0 | 1 | 2; channel: 'r' | 'g' | 'b' | 'high'; by: PlayerRole }
  | { type: 'TOGGLE_CONSTELLATION_EDGE'; index: number; by: PlayerRole }
  | { type: 'PULL_ORRERY_LEVER'; lever: 'A' | 'B' | 'C' | 'D'; by: PlayerRole }
  | { type: 'PRESS_CATALOG_DIGIT'; digit: string; by: PlayerRole }
  | { type: 'BACKSPACE_CATALOG'; by: PlayerRole }
  | { type: 'CLEAR_CATALOG'; by: PlayerRole }
  | { type: 'SUBMIT_CATALOG_SAFE'; by: PlayerRole }
  | { type: 'PRESS_MIRROR_CHAR'; char: string; by: PlayerRole }
  | { type: 'BACKSPACE_MIRROR'; by: PlayerRole }
  | { type: 'CLEAR_MIRROR'; by: PlayerRole }
  | { type: 'SUBMIT_MIRROR_WORD'; by: PlayerRole }
  | { type: 'STEP_DOME_AZIMUTH'; delta: 45 | -45; by: PlayerRole }
  | { type: 'STEP_DOME_ELEVATION'; delta: 15 | -15; by: PlayerRole }
  | { type: 'PRESS_OBS_FINALE'; role: PlayerRole; isSolo: boolean; authoritativelyEvaluated?: boolean }
  | { type: 'UNLOCK_HINT'; phase: number; targetTier?: number; by: PlayerRole }
  | { type: 'TIMEOUT_OBS_SYS'; sys: 1 | 2 | 4 }
  | { type: 'RESET_GAME' }
  | { type: 'SYNC_FULL_STATE'; state: ObservatoryState };
