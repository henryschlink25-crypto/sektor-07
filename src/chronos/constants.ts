import { HintSet } from '../game/types';

// Phase 1: Vintage Playing Cards (S1) + Torn Postcard (S1 & S2)
export interface PlayingCardConfig {
  id: string;
  rank: string;
  suit: '♥' | '♦' | '♠' | '♣';
  suitColor: 'red' | 'black';
  name: string;
  brassDigit: number;
}

export const PLAYING_CARDS: PlayingCardConfig[] = [
  { id: 'heart-ace', rank: 'A', suit: '♥', suitColor: 'red', name: 'Herz-Ass', brassDigit: 6 },
  { id: 'diamond-king', rank: 'K', suit: '♦', suitColor: 'red', name: 'Karo-König', brassDigit: 2 },
  { id: 'spade-queen', rank: 'D', suit: '♠', suitColor: 'black', name: 'Pik-Dame', brassDigit: 8 },
  { id: 'club-jack', rank: 'B', suit: '♣', suitColor: 'black', name: 'Kreuz-Bube', brassDigit: 5 },
];

// Solution for Phase 1:
// 1. Herz (A♥) = 6
// 2. Höchste schwarze Karte (Pik-Dame > Kreuz-Bube) = 8
// 3. Adel mit rotem Stein (Karo-König) = 2
// 4. Rest (Kreuz-Bube = 5) + 3 = 8
export const TARGET_COMBO: [number, number, number, number] = [6, 8, 2, 8];

// Phase 2: Astronomical Clock (S2) -> 3 Locked Bells & Coupled Gears (S1)
export const MINUTE_VALUES = ['00', '15', '30', '45'] as const;

export interface BellConfig {
  id: number;
  label: string;
  targetHour: number; // 1..12
  targetMinIdx: number; // 0..3
  sealId: 'sun' | 'moon' | 'star';
  sealName: string;
  orderText: string;
}

export const CLOCK_BELLS: BellConfig[] = [
  { id: 0, label: 'GLOCKE I', targetHour: 4, targetMinIdx: 2, sealId: 'sun', sealName: 'SONNE', orderText: '1. Zuerst' },
  { id: 1, label: 'GLOCKE II', targetHour: 9, targetMinIdx: 1, sealId: 'moon', sealName: 'MOND', orderText: '2. Danach' },
  { id: 2, label: 'GLOCKE III', targetHour: 2, targetMinIdx: 3, sealId: 'star', sealName: 'STERN', orderText: '3. Zuletzt' },
];

// Phase 3: 4x4 Clockwork Labyrinth
// Columns A..D (x=0..3), Rows 1..4 (y=0..3)
export const MAZE_COLS = ['A', 'B', 'C', 'D'] as const;
export const MAZE_ROWS = ['1', '2', '3', '4'] as const;

export type MazeCellKind = 'start' | 'empty' | 'trap' | 'sun' | 'moon' | 'star' | 'goal';

export const MAZE_LAYOUT: MazeCellKind[][] = [
  ['start', 'empty', 'trap', 'moon'],   // Row 1: A1=Start, B1=., C1=X, D1=Mond
  ['trap', 'sun', 'empty', 'empty'],    // Row 2: A2=X, B2=Sonne, C2=., D2=.
  ['star', 'trap', 'trap', 'empty'],    // Row 3: A3=Stern, B3=X, C3=X, D3=.
  ['empty', 'empty', 'empty', 'goal'],  // Row 4: A4=., B4=., C4=., D4=Ziel
];

// Phase 4: 6 Brass Plaques + Roman Numeral Cipher + 5 Rules -> GLOCKE
export interface BrassPlaqueConfig {
  id: string;
  symbolId: 'crown' | 'feather' | 'hourglass' | 'hammer' | 'compass' | 'lantern';
  name: string;
  roman: string;
  hiddenUnderReceipt?: boolean;
}

export const BRASS_PLAQUES: BrassPlaqueConfig[] = [
  { id: 'p-hammer', symbolId: 'hammer', name: 'HAMMER', roman: 'XIV' },
  { id: 'p-feather', symbolId: 'feather', name: 'FEDER', roman: 'XXII' },
  { id: 'p-hourglass', symbolId: 'hourglass', name: 'SANDUHR', roman: 'IX' },
  { id: 'p-compass', symbolId: 'compass', name: 'KOMPASS', roman: 'XXXI' },
  { id: 'p-lantern', symbolId: 'lantern', name: 'LATERNE', roman: 'VII' },
  { id: 'p-crown', symbolId: 'crown', name: 'KRONE', roman: 'XVIII', hiddenUnderReceipt: true },
];

// Unsorted Roman Cipher on S2
export const ROMAN_CIPHER = [
  { roman: 'IX', letter: 'O' },
  { roman: 'XIV', letter: 'C' },
  { roman: 'XVIII', letter: 'G' },
  { roman: 'XXII', letter: 'L' },
  { roman: 'XXXI', letter: 'K' },
  { roman: 'VII', letter: 'E' },
] as const;

// 10 keys incl. 4 decoys (B, D, N, R) to prevent instant anagramming of GLOCKE
export const CHRONOS_CODE_KEYS = ['B', 'C', 'D', 'E', 'G', 'K', 'L', 'N', 'O', 'R'] as const;
export const CHRONOS_TARGET_CODE = 'GLOCKE';

export const CHRONOS_SYNC_ONLINE_MS = 2500;
export const CHRONOS_SYNC_SOLO_MS = 8000;

export const CHRONOS_HINTS: Record<number, HintSet> = {
  1: {
    title: 'Phase 1: Zerrissene Postkarte & Spielkarten',
    tiers: [
      'Lest eure beiden Postkarten-Hälften Satz für Satz zusammen. Schaut genau auf Farben, Werte und Messing-Ziffern der 4 Spielkarten auf Werkbank A – und prüft bei Fehlversuchen die Kontroll-Anzeige auf Werkbank B!',
      '1. Herz-Ass = 6 · 2. Höchste schwarze Karte ist Pik-Dame (Dame > Bube) = 8 · 3. Adel mit rotem Stein ist Karo-König = 2 · 4. Übrig bleibt Kreuz-Bube (5), dazu 3 addieren = 8.',
      'Lösung für das 4-stellige Messingschloss auf Werkbank A: 6 - 8 - 2 - 8.',
    ],
  },
  2: {
    title: 'Phase 2: Astro-Uhr & gekoppeltes Getriebe',
    tiers: [
      'Spieler 2 stellt Stunden- und Minutenzeiger auf der Astro-Uhr ein. Spieler 1 sieht live zwei Zahnräder mit roten Kerben: beide Kerben müssen exakt oben auf der goldenen Pfeil-Markierung stehen, dann „ARRETIEREN“ ziehen.',
      'Nach jeder gesperrten Glocke ändern sich die Offsets für die nächste Stufe. Es gibt 3 Glocken zu finden – jede offenbart auf Werkbank B ein wichtiges Symbol für das Labyrinth!',
      'Lösung der 3 Ziel-Uhrzeiten: Glocke I = 04:30, Glocke II = 09:15, Glocke III = 02:45.',
    ],
  },
  3: {
    title: 'Phase 3: 4×4-Uhrwerk-Labyrinth',
    tiers: [
      'Spieler 1 sieht seinen grünen Marker auf dem 4×4-Feld (A1–D4), aber keine Fallen. Spieler 2 sieht alle Fallen (X) und Symbole auf der Blaupause. Sammelt die 3 Siegel in der Reihenfolge der Glocken (1. Sonne → 2. Mond → 3. Stern) und geht dann auf D4 (Ziel)!',
      'Fallen sind auf C1, A2, B3 und C3. Geht von A1 über B1 zur Sonne (B2), dann C2→D2→D1 (Mond), dann rechts runter nach D4 und ganz unten entlang nach A4→A3 (Stern), schließlich zurück nach D4.',
      'Kompletter Pfad: A1 → B1 → B2 (Sonne) → C2 → D2 → D1 (Mond) → D2 → D3 → D4 → C4 → B4 → A4 → A3 (Stern) → A4 → B4 → C4 → D4 (Ziel).',
    ],
  },
  4: {
    title: 'Phase 4: Messing-Plättchen, Codewort & Tresorschlüssel',
    tiers: [
      'Es gibt 6 Messing-Plättchen – schaut auf Werkbank A unter die verschiebbare „Quittung 1894“ links unten (eine kleine Ecke schaut vor!) und auf Werkbank B unter die lockere Messing-Plakette „MEISTER-SIGNATUR“!',
      'Reihenfolge aus den 5 Regeln: 1. Krone (XVIII), 2. Feder (XXII), 3. Sanduhr (IX), 4. Hammer (XIV), 5. Kompass (XXXI), 6. Laterne (VII). Mit der römischen Chiffre-Tafel auf Werkbank B übersetzen.',
      'Lösung: Codewort „GLOCKE“ auf Werkbank B eingeben, Hebel ziehen – und dann beide gleichzeitig „TRESOR DREHEN“ auslösen!',
    ],
  },
};
